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

const CACHE_KEY = 'yamaha_sudirman_firestore_cache_v1';
const BASE_DOCS_URL = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents`;

type FirestoreValue = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  nullValue?: null;
  timestampValue?: string;
  arrayValue?: { values?: FirestoreValue[] };
  mapValue?: { fields?: Record<string, FirestoreValue> };
};

interface FirestoreRestDoc {
  name?: string;
  fields?: Record<string, FirestoreValue>;
}

function decodeValue(val: FirestoreValue | undefined): unknown {
  if (!val) return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('nullValue' in val) return null;
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) {
    return (val.arrayValue?.values || []).map(decodeValue);
  }
  if ('mapValue' in val) {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val.mapValue?.fields || {})) {
      obj[k] = decodeValue(v);
    }
    return obj;
  }
  return undefined;
}

function decodeDoc(doc: FirestoreRestDoc): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(doc.fields || {})) {
    if (k === 'updatedAt') continue;
    const decoded = decodeValue(v);
    if (decoded !== undefined && decoded !== null) {
      out[k] = decoded;
    }
  }
  return out;
}

async function runCollectionQuery(
  collectionId: string,
  limitCount = 300
): Promise<Array<Record<string, unknown>>> {
  const res = await fetch(`${BASE_DOCS_URL}:runQuery?key=${encodeURIComponent(firebaseConfig.apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId }],
        limit: limitCount,
      },
    }),
  });
  if (!res.ok) return [];
  const rows = (await res.json()) as Array<{ document?: FirestoreRestDoc }>;
  return rows
    .filter((r) => Boolean(r.document?.fields))
    .map((r) => decodeDoc(r.document!));
}

function sortDocs<T>(raw: Array<Record<string, unknown>>, keepSortOrder = false): T[] {
  const sorted = [...raw].sort(
    (a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0)
  );
  return sorted.map((item) => {
    if (!keepSortOrder) {
      const copy = { ...item };
      delete copy.sortOrder;
      return copy as unknown as T;
    }
    return item as unknown as T;
  });
}

function readCache(version: number): DealerData | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { version?: number; data?: DealerData };
    if (parsed.version === version && parsed.data?.settings && Array.isArray(parsed.data.motorcycles)) {
      return parsed.data;
    }
    return null;
  } catch {
    return null;
  }
}

function writeCache(version: number, data: DealerData): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ version, data }));
  } catch {
    // ignore storage quota errors
  }
}

export function clearPublicCatalogCache(): void {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {
    // ignore
  }
}

/**
 * Zero-SDK public reader using Firestore Enterprise REST runQuery.
 * Avoids loading the 747 KB Firebase SDK or opening WebChannel listeners on public visits.
 */
export async function loadPublicCatalogOverlay(
  fallback: DealerData
): Promise<{ data: DealerData; source: 'firestore' | 'static'; version: number }> {
  // Probe motorcycles with limit=1 first (returns HTTP 200 empty array before first publish — zero 404/403 console noise)
  const probe = await runCollectionQuery('motorcycles', 1);
  if (probe.length === 0) {
    return { data: fallback, source: 'static', version: 0 };
  }

  const settingsRes = await fetch(
    `${BASE_DOCS_URL}/site_settings/main?key=${encodeURIComponent(firebaseConfig.apiKey)}`
  );
  if (!settingsRes.ok) {
    return { data: fallback, source: 'static', version: 0 };
  }
  const settingsDoc = decodeDoc((await settingsRes.json()) as FirestoreRestDoc);
  const remoteVersion = Number(settingsDoc.contentVersion ?? 0);

  const cached = readCache(remoteVersion);
  if (cached) {
    return { data: cached, source: 'firestore', version: remoteVersion };
  }

  const [
    rawMotos,
    rawPromos,
    rawBranches,
    rawReviews,
    rawTeam,
    rawGallery,
    rawHeritage,
    rawParts,
    rawServiceOpts,
    rawStats,
    rawLeasing,
    rawCerts,
  ] = await Promise.all([
    runCollectionQuery('motorcycles', 200),
    runCollectionQuery('promotions', 100),
    runCollectionQuery('branches', 50),
    runCollectionQuery('reviews', 200),
    runCollectionQuery('team', 80),
    runCollectionQuery('gallery', 120),
    runCollectionQuery('heritage', 60),
    runCollectionQuery('spare_parts', 200),
    runCollectionQuery('service_options', 60),
    runCollectionQuery('dealer_stats', 50),
    runCollectionQuery('leasing_partners', 30),
    runCollectionQuery('certifications', 50),
  ]);

  const motorcycles = sortDocs<Motorcycle>(rawMotos, true);
  const promotions = sortDocs<Promotion>(rawPromos);
  const branches = sortDocs<Branch>(rawBranches);
  const reviews = sortDocs<Review>(rawReviews);
  const team = sortDocs<TeamMember>(rawTeam);
  const gallery = sortDocs<GalleryItem>(rawGallery);
  const heritage = sortDocs<HeritageItem>(rawHeritage);
  const spareParts = sortDocs<SparePartItem>(rawParts);

  const sortedOpts = sortDocs<{ kind: string; label: string }>(rawServiceOpts);
  const serviceTypes = sortedOpts.filter((o) => o.kind === 'type').map((o) => o.label);
  const timeSlots = sortedOpts.filter((o) => o.kind === 'slot').map((o) => o.label);

  const sortedStats = sortDocs<{ kind: string; value: string; label: string; source?: string }>(rawStats);
  const stats: DealerStat[] = sortedStats
    .filter((s) => s.kind === 'stats')
    .map(({ value, label, source }) => (source ? { value, label, source } : { value, label }));
  const verifiedStats: DealerStat[] = sortedStats
    .filter((s) => s.kind === 'verifiedStats')
    .map(({ value, label, source }) => (source ? { value, label, source } : { value, label }));

  const leasingPartners: LeasingPartner[] = sortDocs<LeasingPartner>(rawLeasing);
  const certifications: CertificationItem[] = sortDocs<CertificationItem>(rawCerts);

  const cleanSettings = { ...settingsDoc };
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

  writeCache(remoteVersion, merged);
  return { data: merged, source: 'firestore', version: remoteVersion };
}
