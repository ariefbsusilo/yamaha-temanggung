import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  DEFAULT_SERVICE_CONFIG,
  DEFAULT_SPARE_PARTS,
  type Branch,
  type CertificationItem,
  type DealerData,
  type DealerStat,
  type GalleryItem,
  type HeritageItem,
  type LeasingPartner,
  type Motorcycle,
  type Promotion,
  type Review,
  type SparePartItem,
  type TeamMember,
} from '../types';

export const ADMIN_EMAIL = 'ariefbees@gmail.com';
const CACHE_KEY = 'yamaha_sudirman_firestore_cache_v1';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: { providerId?: string | null; email?: string | null }[];
  };
}

export interface AdminAuditRecord {
  id: string;
  sectionId: string;
  summary: string;
  updatedAtLabel: string;
  updatedByEmail: string;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const u = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u?.uid,
      email: u?.email,
      emailVerified: u?.emailVerified,
      isAnonymous: u?.isAnonymous,
      tenantId: u?.tenantId,
      providerInfo:
        u?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function isAuthorizedAdmin(user: User | null): boolean {
  return Boolean(
    user &&
      user.email &&
      user.email.toLowerCase() === ADMIN_EMAIL &&
      user.emailVerified
  );
}

export function subscribeAuthState(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export async function signInAdminWithGoogle(): Promise<User> {
  const standaloneUrl = new URL(window.location.href);
  if (standaloneUrl.hostname === '127.0.0.1') {
    standaloneUrl.hostname = 'localhost';
    window.location.replace(standaloneUrl.toString());
    throw new Error('Mengarahkan ulang ke localhost untuk login Google...');
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

function sanitizeAssetUrl(raw: string | undefined, fallback = ''): string {
  const v = (raw || '').trim();
  if (!v) return fallback;
  if (/^(https:\/\/|http:\/\/|\.\/images\/)/i.test(v)) {
    return v.slice(0, 2048);
  }
  return fallback;
}

function sanitizeHttpsUrl(raw: string | undefined): string {
  const v = (raw || '').trim();
  if (v && /^https:\/\/\S+/i.test(v)) return v.slice(0, 2048);
  return '';
}

function safeId(raw: string | undefined, fallbackPrefix: string, idx: number): string {
  const clean = (raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 72);
  return clean || `${fallbackPrefix}-${idx + 1}`;
}

function stripEmptyDocMeta<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'updatedAt') continue;
    if (v === undefined || v === null) continue;
    out[k] = v;
  }
  return out;
}

function sortByOrder<T extends { sortOrder?: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

function readCachedCatalog(expectedVersion: number): DealerData | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { version?: number; data?: DealerData };
    if (parsed.version === expectedVersion && parsed.data?.settings && Array.isArray(parsed.data.motorcycles)) {
      return parsed.data;
    }
    return null;
  } catch {
    return null;
  }
}

function writeCachedCatalog(version: number, data: DealerData): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ version, data }));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearCatalogCache(): void {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {
    // ignore
  }
}

/**
 * Loads live dealership data from Firestore with a 1-read version check.
 * Falls back cleanly to static dealer-data.json if Firestore is not yet seeded.
 */
export async function loadLiveCatalogFromFirestore(
  fallback: DealerData
): Promise<{ data: DealerData; source: 'firestore' | 'static'; version: number }> {
  let settingsSnap;
  try {
    settingsSnap = await getDoc(doc(db, 'site_settings', 'main'));
  } catch (err) {
    console.warn('Firestore settings read skipped, using static JSON:', err);
    return { data: fallback, source: 'static', version: 0 };
  }

  if (!settingsSnap.exists()) {
    return { data: fallback, source: 'static', version: 0 };
  }

  const remoteSettingsRaw = settingsSnap.data() as Record<string, unknown>;
  const remoteVersion = Number(remoteSettingsRaw.contentVersion ?? 0);

  const cached = readCachedCatalog(remoteVersion);
  if (cached) {
    return { data: cached, source: 'firestore', version: remoteVersion };
  }

  try {
    const [
      motosSnap,
      promosSnap,
      branchesSnap,
      reviewsSnap,
      teamSnap,
      gallerySnap,
      heritageSnap,
      partsSnap,
      serviceOptsSnap,
      statsSnap,
      leasingSnap,
      certsSnap,
    ] = await Promise.all([
      getDocs(collection(db, 'motorcycles')),
      getDocs(collection(db, 'promotions')),
      getDocs(collection(db, 'branches')),
      getDocs(collection(db, 'reviews')),
      getDocs(collection(db, 'team')),
      getDocs(collection(db, 'gallery')),
      getDocs(collection(db, 'heritage')),
      getDocs(collection(db, 'spare_parts')),
      getDocs(collection(db, 'service_options')),
      getDocs(collection(db, 'dealer_stats')),
      getDocs(collection(db, 'leasing_partners')),
      getDocs(collection(db, 'certifications')),
    ]);

    const readOrderedDocs = <T,>(
      docs: Array<{ data: () => Record<string, unknown> }>,
      keepSortOrder = false
    ): T[] => {
      const sorted = [...docs]
        .map((d) => stripEmptyDocMeta(d.data()))
        .sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0));
      return sorted.map((item) => {
        if (!keepSortOrder) delete item.sortOrder;
        return item as unknown as T;
      });
    };

    const motorcycles = readOrderedDocs<Motorcycle>(motosSnap.docs, true);
    const promotions = readOrderedDocs<Promotion>(promosSnap.docs);
    const branches = readOrderedDocs<Branch>(branchesSnap.docs);
    const reviews = readOrderedDocs<Review>(reviewsSnap.docs);
    const team = readOrderedDocs<TeamMember>(teamSnap.docs);
    const gallery = readOrderedDocs<GalleryItem>(gallerySnap.docs);
    const heritage = readOrderedDocs<HeritageItem>(heritageSnap.docs);
    const spareParts = readOrderedDocs<SparePartItem>(partsSnap.docs);

    const rawOpts = sortByOrder(
      serviceOptsSnap.docs.map((d) => d.data() as { kind: string; label: string; sortOrder?: number })
    );
    const serviceTypes = rawOpts.filter((o) => o.kind === 'type').map((o) => o.label);
    const timeSlots = rawOpts.filter((o) => o.kind === 'slot').map((o) => o.label);

    const rawStats = sortByOrder(
      statsSnap.docs.map((d) => d.data() as { kind: string; value: string; label: string; source?: string; sortOrder?: number })
    );
    const stats: DealerStat[] = rawStats
      .filter((s) => s.kind === 'stats')
      .map(({ value, label, source }) => (source ? { value, label, source } : { value, label }));
    const verifiedStats: DealerStat[] = rawStats
      .filter((s) => s.kind === 'verifiedStats')
      .map(({ value, label, source }) => (source ? { value, label, source } : { value, label }));

    const leasingPartners: LeasingPartner[] = sortByOrder(
      leasingSnap.docs.map((d) => {
        const raw = d.data() as { id: string; name: string; flatRateMonthly: number; sortOrder?: number };
        return { id: raw.id, name: raw.name, flatRateMonthly: Number(raw.flatRateMonthly), sortOrder: raw.sortOrder };
      })
    ).map(({ id, name, flatRateMonthly }) => ({ id, name, flatRateMonthly }));

    const certifications = readOrderedDocs<CertificationItem>(certsSnap.docs);

    const cleanSettings = stripEmptyDocMeta(remoteSettingsRaw);
    delete cleanSettings.contentVersion;

    const merged: DealerData = {
      settings: {
        ...fallback.settings,
        ...(cleanSettings as Partial<DealerData['settings']>),
        stats: stats.length > 0 ? stats : fallback.settings.stats,
        verifiedStats: verifiedStats.length > 0 ? verifiedStats : fallback.settings.verifiedStats,
        leasingPartners:
          leasingPartners.length > 0 ? leasingPartners : fallback.settings.leasingPartners,
        certifications,
      },
      motorcycles: motorcycles.length > 0 ? motorcycles : fallback.motorcycles,
      promotions,
      branches: branches.length > 0 ? branches : fallback.branches,
      reviews,
      team,
      gallery,
      heritage,
      spareParts: spareParts.length > 0 ? spareParts : DEFAULT_SPARE_PARTS,
      serviceConfig: {
        serviceTypes: serviceTypes.length > 0 ? serviceTypes : DEFAULT_SERVICE_CONFIG.serviceTypes,
        timeSlots: timeSlots.length > 0 ? timeSlots : DEFAULT_SERVICE_CONFIG.timeSlots,
      },
    };

    writeCachedCatalog(remoteVersion, merged);
    return { data: merged, source: 'firestore', version: remoteVersion };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'motorcycles');
  }
}

export async function getRemoteContentVersion(): Promise<number | null> {
  try {
    const snap = await getDoc(doc(db, 'site_settings', 'main'));
    if (!snap.exists()) return null;
    return Number(snap.data().contentVersion ?? 0);
  } catch {
    return null;
  }
}

async function commitBatchedOps(
  ops: Array<{ type: 'set'; path: [string, string]; data: Record<string, unknown> } | { type: 'delete'; path: [string, string] }>
) {
  const CHUNK_SIZE = 400;
  for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db);
    for (const op of ops.slice(i, i + CHUNK_SIZE)) {
      const ref = doc(db, op.path[0], op.path[1]);
      if (op.type === 'set') {
        batch.set(ref, op.data);
      } else {
        batch.delete(ref);
      }
    }
    await batch.commit();
  }
}

function buildSyncOpsForCollection(
  colName: string,
  existingIds: Set<string>,
  records: Array<{ id: string; data: Record<string, unknown> }>
) {
  const nextIds = new Set(records.map((r) => r.id));
  const ops: Array<
    | { type: 'set'; path: [string, string]; data: Record<string, unknown> }
    | { type: 'delete'; path: [string, string] }
  > = [];

  for (const rec of records) {
    ops.push({ type: 'set', path: [colName, rec.id], data: rec.data });
  }
  for (const oldId of existingIds) {
    if (!nextIds.has(oldId)) {
      ops.push({ type: 'delete', path: [colName, oldId] });
    }
  }
  return ops;
}

/**
 * Publishes all dealership CMS sections to Firestore atomically in safe batches.
 * Requires verified admin Google Sign-In; rules enforce server-side protection.
 */
export async function saveAllDealerDataToFirestore(
  rawData: DealerData,
  summary = 'Pembaruan konten website Yamaha Sudirman Motor'
): Promise<{ version: number; updatedCount: number }> {
  const user = auth.currentUser;
  if (!isAuthorizedAdmin(user)) {
    throw new Error('Silakan masuk dengan akun Google admin yang terdaftar terlebih dahulu.');
  }

  let nextVersion = 1;
  try {
    const currentSnap = await getDoc(doc(db, 'site_settings', 'main'));
    if (currentSnap.exists()) {
      nextVersion = Number(currentSnap.data().contentVersion ?? 0) + 1;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'site_settings/main');
  }

  const colNames = [
    'motorcycles',
    'promotions',
    'branches',
    'reviews',
    'team',
    'gallery',
    'heritage',
    'spare_parts',
    'service_options',
    'dealer_stats',
    'leasing_partners',
    'certifications',
  ] as const;

  const existingMaps: Record<string, Set<string>> = {};
  try {
    const snaps = await Promise.all(colNames.map((c) => getDocs(collection(db, c))));
    colNames.forEach((c, idx) => {
      existingMaps[c] = new Set(snaps[idx].docs.map((d) => d.id));
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'site_content');
  }

  const nowTs = serverTimestamp();

  // Normalized validated settings singleton (zero admin email/UID, zero undefined keys)
  const s = rawData.settings;
  const settingsDoc: Record<string, unknown> = {
    dealerName: (s.dealerName || 'Yamaha Sudirman Motor').trim().slice(0, 140),
    dealerSubtitle: (s.dealerSubtitle || '').trim().slice(0, 200),
    heroTitle: (s.heroTitle || 'Beli, servis, dan spare part Yamaha di Temanggung.').trim().slice(0, 220),
    heroDescription: (s.heroDescription || '').trim().slice(0, 1200),
    heroImage: sanitizeAssetUrl(s.heroImage, './images/motors/nmax-turbo.webp'),
    heroPortraitImage: sanitizeAssetUrl(s.heroPortraitImage, './images/dealer/showroom-display.webp'),
    workshopImage: sanitizeAssetUrl(s.workshopImage, './images/dealer/bengkel-pit.webp'),
    buildingImage: sanitizeAssetUrl(s.buildingImage, './images/dealer/gedung-sudirman.webp'),
    yacsCode: (s.yacsCode || '').trim().slice(0, 60),
    dealerStoryTitle: (s.dealerStoryTitle || '').trim().slice(0, 220),
    dealerStoryBody: (s.dealerStoryBody || '').trim().slice(0, 5000),
    foundedYear: (s.foundedYear || '').trim().slice(0, 20),
    dealerHistory: (s.dealerHistory || '').trim().slice(0, 8000),
    vision: (s.vision || '').trim().slice(0, 2000),
    mission: (s.mission || '').trim().slice(0, 4000),
    googleReviewsUrl: sanitizeHttpsUrl(s.googleReviewsUrl),
    whatsappSales: (s.whatsappSales || '').trim().slice(0, 30),
    whatsappService: (s.whatsappService || '').trim().slice(0, 30),
    phoneDisplay: (s.phoneDisplay || '').trim().slice(0, 60),
    email: (s.email || '').trim().slice(0, 254),
    operatingHours: (s.operatingHours || '').trim().slice(0, 200),
    headquartersAddress: (s.headquartersAddress || '').trim().slice(0, 400),
    contentVersion: nextVersion,
    updatedAt: nowTs,
  };

  if (s.fleetContact) {
    settingsDoc.fleetContact = {
      title: (s.fleetContact.title || '').trim().slice(0, 160),
      description: (s.fleetContact.description || '').trim().slice(0, 1000),
      contactName: (s.fleetContact.contactName || '').trim().slice(0, 120),
      whatsapp: (s.fleetContact.whatsapp || '').trim().slice(0, 30),
      email: (s.fleetContact.email || '').trim().slice(0, 254),
    };
  }

  if (s.githubRepo && s.githubRepo.owner && s.githubRepo.repo) {
    settingsDoc.githubRepo = {
      owner: s.githubRepo.owner.trim().slice(0, 100),
      repo: s.githubRepo.repo.trim().slice(0, 100),
      branch: (s.githubRepo.branch || 'main').trim().slice(0, 100),
      dataPath: (s.githubRepo.dataPath || 'docs/data/dealer-data.json').trim().slice(0, 200),
      sourcePath: (s.githubRepo.sourcePath || 'public/data/dealer-data.json').trim().slice(0, 200),
    };
  }

  const motoRecords = rawData.motorcycles.slice(0, 150).map((m, idx) => {
    const id = safeId(m.id, 'motor', idx);
    const cleanVariants = (m.variants || [])
      .filter((v) => v && String(v.name || '').trim().length > 0)
      .slice(0, 20)
      .map((v) => ({
        name: String(v.name).trim().slice(0, 120),
        price: Math.max(0, Math.round(Number(v.price) || 0)),
      }));
    const cleanColors = (m.colors || []).slice(0, 25).map((c) => {
      const obj: Record<string, string> = {
        name: String(c.name || 'Standard').trim().slice(0, 80),
        hex: /^#[0-9a-fA-F]{3,8}$/.test(String(c.hex || '')) ? String(c.hex) : '#1F2227',
      };
      const img = sanitizeAssetUrl(c.image);
      if (img) obj.image = img;
      if (c.variantName) obj.variantName = String(c.variantName).trim().slice(0, 100);
      return obj;
    });
    return {
      id,
      data: {
        id,
        slug: (m.slug || id).trim().slice(0, 80),
        name: (m.name || 'Model Yamaha').trim().slice(0, 120),
        category: m.category,
        tagline: (m.tagline || '').trim().slice(0, 600),
        otrPrice: Math.max(0, Math.round(Number(m.otrPrice) || 0)),
        minDp: Math.max(0, Math.round(Number(m.minDp) || 0)),
        featured: Boolean(m.featured),
        badge: (m.badge || '').trim().slice(0, 60),
        priceLabel: (m.priceLabel || '').trim().slice(0, 60),
        image: sanitizeAssetUrl(m.image, './images/motors/nmax-turbo.webp'),
        officialUrl: sanitizeHttpsUrl(m.officialUrl),
        engineCc: (m.engineCc || '').trim().slice(0, 60),
        power: (m.power || '').trim().slice(0, 100),
        torque: (m.torque || '').trim().slice(0, 100),
        transmission: (m.transmission || '').trim().slice(0, 80),
        fuelCapacity: (m.fuelCapacity || '').trim().slice(0, 60),
        weight: (m.weight || '').trim().slice(0, 60),
        highlights: (m.highlights || []).map((h) => String(h).trim().slice(0, 220)).filter(Boolean).slice(0, 20),
        variants: cleanVariants.length > 0 ? cleanVariants : [{ name: 'Standard', price: Math.max(0, Math.round(Number(m.otrPrice) || 0)) }],
        colors: cleanColors,
        sortOrder: Math.max(0, Math.round(Number(m.sortOrder) || idx + 1)),
        updatedAt: nowTs,
      },
    };
  });

  const promoRecords = rawData.promotions.slice(0, 50).map((p, idx) => {
    const id = safeId(p.id, 'promo', idx);
    return {
      id,
      data: {
        id,
        title: (p.title || 'Promo').trim().slice(0, 160),
        subtitle: (p.subtitle || '').trim().slice(0, 500),
        badge: (p.badge || '').trim().slice(0, 60),
        discountLabel: (p.discountLabel || '').trim().slice(0, 80),
        promoCode: (p.promoCode || '').trim().slice(0, 40),
        validUntil: (p.validUntil || '').trim().slice(0, 80),
        validUntilIso: (p.validUntilIso || '').trim().slice(0, 20),
        terms: (p.terms || '').trim().slice(0, 1000),
        linkedSlug: (p.linkedSlug || '').trim().slice(0, 80),
        sortOrder: idx + 1,
        updatedAt: nowTs,
      },
    };
  });

  const branchRecords = rawData.branches.slice(0, 30).map((b, idx) => {
    const id = safeId(b.id, 'branch', idx);
    const data: Record<string, unknown> = {
      id,
      name: (b.name || 'Cabang').trim().slice(0, 140),
      role: (b.role || '').trim().slice(0, 80),
      address: (b.address || '').trim().slice(0, 320),
      district: (b.district || '').trim().slice(0, 80),
      phone: (b.phone || '').trim().slice(0, 40),
      whatsapp: (b.whatsapp || '').trim().slice(0, 30),
      hours: (b.hours || '').trim().slice(0, 160),
      services: (b.services || []).map((sv) => String(sv).trim().slice(0, 60)).filter(Boolean).slice(0, 15),
      mapsQuery: (b.mapsQuery || '').trim().slice(0, 320),
      sortOrder: idx + 1,
      updatedAt: nowTs,
    };
    if (b.mapNode && Number.isFinite(b.mapNode.x) && Number.isFinite(b.mapNode.y)) {
      data.mapNode = {
        x: Math.min(1000, Math.max(0, Number(b.mapNode.x))),
        y: Math.min(1000, Math.max(0, Number(b.mapNode.y))),
      };
    }
    return { id, data };
  });

  const reviewRecords = rawData.reviews.slice(0, 200).map((r, idx) => {
    const id = safeId(r.id, 'rev', idx);
    return {
      id,
      data: {
        id,
        authorName: (r.authorName || 'Pelanggan').trim().slice(0, 100),
        district: (r.district || '').trim().slice(0, 80),
        motorcycleModel: (r.motorcycleModel || '').trim().slice(0, 120),
        rating: Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5))),
        comment: (r.comment || '').trim().slice(0, 1200),
        verified: Boolean(r.verified),
        dateLabel: (r.dateLabel || '').trim().slice(0, 60),
        sortOrder: idx + 1,
        updatedAt: nowTs,
      },
    };
  });

  const teamRecords = (rawData.team || []).slice(0, 50).map((t, idx) => {
    const id = safeId(t.id, 'team', idx);
    return {
      id,
      data: {
        id,
        name: (t.name || '').trim().slice(0, 120),
        role: (t.role || 'Tim Resmi').trim().slice(0, 100),
        bio: (t.bio || '').trim().slice(0, 600),
        image: sanitizeAssetUrl(t.image, './images/dealer/tim-manager.webp'),
        whatsapp: (t.whatsapp || '').trim().slice(0, 30),
        branchNote: (t.branchNote || '').trim().slice(0, 120),
        sortOrder: idx + 1,
        updatedAt: nowTs,
      },
    };
  });

  const galleryRecords = (rawData.gallery || []).slice(0, 100).map((g, idx) => {
    const id = safeId(g.id, 'gal', idx);
    return {
      id,
      data: {
        id,
        title: (g.title || 'Foto Dealer').trim().slice(0, 140),
        caption: (g.caption || '').trim().slice(0, 400),
        category: g.category,
        image: sanitizeAssetUrl(g.image, './images/dealer/showroom-display.webp'),
        sortOrder: idx + 1,
        updatedAt: nowTs,
      },
    };
  });

  const heritageRecords = (rawData.heritage || []).slice(0, 50).map((h, idx) => {
    const id = safeId(h.id, 'her', idx);
    return {
      id,
      data: {
        id,
        year: (h.year || '').trim().slice(0, 20),
        title: (h.title || 'Sejarah Yamaha').trim().slice(0, 160),
        subtitle: (h.subtitle || '').trim().slice(0, 240),
        description: (h.description || '').trim().slice(0, 1200),
        image: sanitizeAssetUrl(h.image, './images/dealer/heritage-xs650.webp'),
        alt: (h.alt || h.title || 'Arsip Yamaha').trim().slice(0, 240),
        sortOrder: idx + 1,
        updatedAt: nowTs,
      },
    };
  });

  const sparePartRecords = (rawData.spareParts || DEFAULT_SPARE_PARTS).slice(0, 200).map((sp, idx) => {
    const id = safeId(sp.id, 'part', idx);
    return {
      id,
      data: {
        id,
        category: sp.category,
        name: (sp.name || 'Suku Cadang YGP').trim().slice(0, 160),
        compatibility: (sp.compatibility || '').trim().slice(0, 240),
        note: (sp.note || '').trim().slice(0, 400),
        sortOrder: idx + 1,
        updatedAt: nowTs,
      },
    };
  });

  const svcCfg = rawData.serviceConfig || DEFAULT_SERVICE_CONFIG;
  const serviceOptionRecords = [
    ...svcCfg.serviceTypes
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 30)
      .map((label, idx) => {
        const id = `type-${idx + 1}`;
        return {
          id,
          data: { id, kind: 'type', label: label.slice(0, 140), sortOrder: idx + 1, updatedAt: nowTs },
        };
      }),
    ...svcCfg.timeSlots
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 20)
      .map((label, idx) => {
        const id = `slot-${idx + 1}`;
        return {
          id,
          data: { id, kind: 'slot', label: label.slice(0, 140), sortOrder: idx + 1, updatedAt: nowTs },
        };
      }),
  ];

  const statRecords = [
    ...(s.stats || [])
      .filter((st) => st.value.trim() && st.label.trim())
      .slice(0, 20)
      .map((st, idx) => {
        const id = `stat-${idx + 1}`;
        return {
          id,
          data: {
            id,
            kind: 'stats',
            value: st.value.trim().slice(0, 60),
            label: st.label.trim().slice(0, 140),
            source: (st.source || '').trim().slice(0, 200),
            sortOrder: idx + 1,
            updatedAt: nowTs,
          },
        };
      }),
    ...(s.verifiedStats || [])
      .filter((st) => st.value.trim() && st.label.trim())
      .slice(0, 20)
      .map((st, idx) => {
        const id = `vstat-${idx + 1}`;
        return {
          id,
          data: {
            id,
            kind: 'verifiedStats',
            value: st.value.trim().slice(0, 60),
            label: st.label.trim().slice(0, 140),
            source: (st.source || '').trim().slice(0, 200),
            sortOrder: idx + 1,
            updatedAt: nowTs,
          },
        };
      }),
  ];

  const leasingRecords = (s.leasingPartners || [])
    .filter((lp) => lp.name.trim())
    .slice(0, 20)
    .map((lp, idx) => {
      const id = safeId(lp.id, 'lp', idx);
      return {
        id,
        data: {
          id,
          name: lp.name.trim().slice(0, 100),
          flatRateMonthly: Math.min(1, Math.max(0, Number(lp.flatRateMonthly) || 0)),
          sortOrder: idx + 1,
          updatedAt: nowTs,
        },
      };
    });

  const certRecords = (s.certifications || [])
    .filter((c) => c.title.trim())
    .slice(0, 30)
    .map((c, idx) => {
      const id = safeId(c.id, 'cert', idx);
      return {
        id,
        data: {
          id,
          title: c.title.trim().slice(0, 160),
          code: (c.code || '').trim().slice(0, 60),
          issuer: (c.issuer || '').trim().slice(0, 140),
          year: (c.year || '').trim().slice(0, 20),
          image: sanitizeAssetUrl(c.image),
          sortOrder: idx + 1,
          updatedAt: nowTs,
        },
      };
    });

  const ops = [
    { type: 'set' as const, path: ['site_settings', 'main'] as [string, string], data: settingsDoc },
    ...buildSyncOpsForCollection('motorcycles', existingMaps.motorcycles, motoRecords),
    ...buildSyncOpsForCollection('promotions', existingMaps.promotions, promoRecords),
    ...buildSyncOpsForCollection('branches', existingMaps.branches, branchRecords),
    ...buildSyncOpsForCollection('reviews', existingMaps.reviews, reviewRecords),
    ...buildSyncOpsForCollection('team', existingMaps.team, teamRecords),
    ...buildSyncOpsForCollection('gallery', existingMaps.gallery, galleryRecords),
    ...buildSyncOpsForCollection('heritage', existingMaps.heritage, heritageRecords),
    ...buildSyncOpsForCollection('spare_parts', existingMaps.spare_parts, sparePartRecords),
    ...buildSyncOpsForCollection('service_options', existingMaps.service_options, serviceOptionRecords),
    ...buildSyncOpsForCollection('dealer_stats', existingMaps.dealer_stats, statRecords),
    ...buildSyncOpsForCollection('leasing_partners', existingMaps.leasing_partners, leasingRecords),
    ...buildSyncOpsForCollection('certifications', existingMaps.certifications, certRecords),
  ];

  try {
    await commitBatchedOps(ops);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'site_settings/main');
  }

  try {
    await addDoc(collection(db, 'admin_audit'), {
      sectionId: 'all',
      summary: (summary || 'Pembaruan konten live').trim().slice(0, 240) || 'Pembaruan konten live',
      updatedAt: serverTimestamp(),
      updatedByUid: user!.uid,
      updatedByEmail: user!.email!,
    });
  } catch (err) {
    console.warn('Audit log write skipped:', err);
  }

  clearCatalogCache();
  return { version: nextVersion, updatedCount: ops.length };
}

export async function fetchAdminAuditLog(): Promise<AdminAuditRecord[]> {
  if (!isAuthorizedAdmin(auth.currentUser)) return [];
  try {
    const q = query(collection(db, 'admin_audit'), orderBy('updatedAt', 'desc'), limit(12));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const raw = d.data() as {
        sectionId: string;
        summary: string;
        updatedAt?: { toDate?: () => Date };
        updatedByEmail: string;
      };
      const dt = raw.updatedAt?.toDate ? raw.updatedAt.toDate() : null;
      return {
        id: d.id,
        sectionId: raw.sectionId,
        summary: raw.summary,
        updatedAtLabel: dt
          ? dt.toLocaleString('id-ID', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })
          : 'Baru saja',
        updatedByEmail: raw.updatedByEmail,
      };
    });
  } catch {
    return [];
  }
}

export { deleteDoc };
