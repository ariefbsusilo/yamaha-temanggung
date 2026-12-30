import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bike,
  Building2,
  CheckCircle2,
  CloudUpload,
  Download,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  MessageSquareQuote,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Tag,
  Trash2,
  Upload,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { BrandEmblem } from './Navbar';
import {
  AdminLoginGate,
  HeritageEditor,
  SparePartsServiceEditor,
  StatsEditor,
} from './AdminExtras';
import {
  exportDealerDataJson,
  formatRupiah,
  loadSavedGhToken,
  publishToGitHub,
  saveGhToken,
  slugify,
} from '../lib/dataStore';
import {
  DEFAULT_SERVICE_CONFIG,
  DEFAULT_SPARE_PARTS,
  CATEGORY_OPTIONS,
  GALLERY_CATEGORIES,
  OFFICIAL_IMAGE_PRESETS,
  type Branch,
  type DealerData,
  type GalleryCategory,
  type Motorcycle,
  type MotorcycleCategory,
  type Promotion,
  type Review,
} from '../types';
import {
  fetchAdminAuditLog,
  isAuthorizedAdmin,
  loadLiveCatalogFromFirestore,
  saveAllDealerDataToFirestore,
  signInAdminWithGoogle,
  signOutAdmin,
  subscribeAuthState,
  type AdminAuditRecord,
} from '../lib/firebaseClient';

type AdminTab =
  | 'overview'
  | 'motorcycles'
  | 'promotions'
  | 'branches'
  | 'team'
  | 'spareparts'
  | 'reviews'
  | 'settings'
  | 'publish';

interface AdminPageProps {
  data: DealerData;
  hasLocalDraft: boolean;
  onSaveDraft: (nextData: DealerData) => void;
  onPublishedLive: (nextData: DealerData) => void;
  onResetToLive: () => Promise<void>;
}

function emptyMotorcycle(sortOrder: number): Motorcycle {
  return {
    id: `yamaha-baru-${Date.now()}`,
    slug: `yamaha-baru-${sortOrder}`,
    name: 'Model Baru',
    category: 'MAXi',
    tagline: 'Deskripsi singkat keunggulan unit ini.',
    otrPrice: 25000000,
    minDp: 2500000,
    featured: false,
    badge: 'Baru',
    image: 'https://www.yamaha-motor.co.id/uploads/products/featured_image/2025111019384188604L75511.png',
    engineCc: '155 cc',
    power: '11,3 kW / 8.000 rpm',
    torque: '14,2 Nm / 6.500 rpm',
    transmission: 'Otomatis',
    fuelCapacity: '5,0 Liter',
    weight: '120 kg',
    highlights: ['Keunggulan utama unit Yamaha'],
    variants: [{ name: 'Standard', price: 25000000 }],
    colors: [{ name: 'Matte Black', hex: '#1F2227' }],
    sortOrder,
  };
}

export default function AdminPage({
  data,
  hasLocalDraft,
  onSaveDraft,
  onPublishedLive,
  onResetToLive,
}: AdminPageProps) {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showOpenInBrowser, setShowOpenInBrowser] = useState(
    () => typeof window !== 'undefined' && window.self !== window.top
  );
  const [auditLog, setAuditLog] = useState<AdminAuditRecord[]>([]);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [draft, setDraft] = useState<DealerData>(() => {
    const cloned = structuredClone(data);
    if (!cloned.spareParts || cloned.spareParts.length === 0) {
      cloned.spareParts = structuredClone(DEFAULT_SPARE_PARTS);
    }
    if (!cloned.serviceConfig) {
      cloned.serviceConfig = structuredClone(DEFAULT_SERVICE_CONFIG);
    }
    return cloned;
  });
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState<{
    kind: 'success' | 'error' | 'info';
    text: string;
    url?: string;
  } | null>(null);

  // Motorcycle modal editor
  const [editingMoto, setEditingMoto] = useState<Motorcycle | null>(null);
  const [isNewMoto, setIsNewMoto] = useState(false);
  const [motoSearch, setMotoSearch] = useState('');

  // Simple CRUD editors
  const [editingPromo, setEditingPromo] = useState<Promotion | null>(null);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [editingReview, setEditingReview] = useState<Review | null>(null);

  // Cloud Firestore & optional GitHub backup publish state
  const [cloudSummary, setCloudSummary] = useState('');
  const [publishingCloud, setPublishingCloud] = useState(false);
  const [ghToken, setGhToken] = useState(() => loadSavedGhToken());
  const [rememberToken, setRememberToken] = useState(() => Boolean(loadSavedGhToken()));
  const [commitMsg, setCommitMsg] = useState('');
  const [publishing, setPublishing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const unsub = subscribeAuthState((user) => {
      setAuthUser(user);
      setAuthLoading(false);
      if (isAuthorizedAdmin(user)) {
        void fetchAdminAuditLog().then(setAuditLog);
        if (!hasLocalDraft) {
          void loadLiveCatalogFromFirestore(data)
            .then((res) => {
              if (res.source === 'firestore') {
                onPublishedLive(res.data);
              }
            })
            .catch(() => {
              // Keep loaded static fallback if Firestore is not yet seeded
            });
        }
      } else {
        setAuditLog([]);
      }
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!dirty) {
      const cloned = structuredClone(data);
      if (!cloned.spareParts || cloned.spareParts.length === 0) {
        cloned.spareParts = structuredClone(DEFAULT_SPARE_PARTS);
      }
      if (!cloned.serviceConfig) {
        cloned.serviceConfig = structuredClone(DEFAULT_SERVICE_CONFIG);
      }
      setDraft(cloned);
    }
  }, [data, dirty]);

  async function handleGoogleSignIn() {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      const code =
        typeof err === 'object' && err && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/unauthorized-domain'
      ) {
        setShowOpenInBrowser(true);
      }
      if (code === 'auth/unauthorized-domain') {
        setAuthError(
          `Domain "${window.location.hostname}" belum diotorisasi di Firebase Auth. Hubungi admin project untuk menambahkan domain ini.`
        );
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          'Popup login diblokir browser. Izinkan popup atau klik tombol "Open in Browser to Sign In" di bawah.'
        );
      } else if (code === 'auth/popup-closed-by-user') {
        setAuthError('Jendela login Google ditutup sebelum selesai.');
      } else {
        setAuthError(
          err instanceof Error ? err.message : 'Gagal masuk dengan Google.'
        );
      }
    } finally {
      setSigningIn(false);
    }
  }

  async function handleSignOut() {
    setAuthError(null);
    await signOutAdmin();
  }

  const filteredMotos = useMemo(() => {
    const q = motoSearch.trim().toLowerCase();
    return [...draft.motorcycles]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .filter(
        (m) =>
          !q ||
          m.name.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q)
      );
  }, [draft.motorcycles, motoSearch]);

  function updateDraft(updater: (prev: DealerData) => DealerData) {
    setDraft((prev) => {
      const next = updater(structuredClone(prev));
      return next;
    });
    setDirty(true);
  }

  function handleSavePreview() {
    onSaveDraft(draft);
    setDirty(false);
    setNotice({
      kind: 'success',
      text: 'Perubahan tersimpan sebagai draft pratinjau lokal di browser ini. Klik "Simpan Live ke Cloud" agar langsung tampil untuk semua pengunjung.',
    });
  }

  async function handlePublishCloud() {
    setNotice(null);
    setPublishingCloud(true);
    try {
      const summary =
        cloudSummary.trim() ||
        `Update konten (${draft.motorcycles.length} motor, ${draft.promotions.length} promo, ${(draft.spareParts || DEFAULT_SPARE_PARTS).length} spare part)`;
      const res = await saveAllDealerDataToFirestore(draft, summary);
      onPublishedLive(structuredClone(draft));
      setDirty(false);
      setCloudSummary('');
      const logs = await fetchAdminAuditLog();
      setAuditLog(logs);
      setNotice({
        kind: 'success',
        text: `Berhasil dipublikasikan LIVE ke Firestore (versi #${res.version}, ${res.updatedCount} operasi). Seluruh pengunjung langsung melihat perubahan tanpa rebuild!`,
      });
    } catch (err) {
      setNotice({
        kind: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Gagal memublikasikan perubahan ke Firestore.',
      });
    } finally {
      setPublishingCloud(false);
    }
  }

  async function handlePublish() {
    if (!draft.settings.githubRepo?.owner || !draft.settings.githubRepo?.repo) {
      setNotice({
        kind: 'error',
        text: 'Konfigurasi repository GitHub belum lengkap. Gunakan tombol Simpan Live ke Firestore di atas.',
      });
      return;
    }
    setNotice(null);
    setPublishing(true);
    try {
      saveGhToken(ghToken, rememberToken);
      const res = await publishToGitHub(
        ghToken,
        draft.settings.githubRepo,
        draft,
        commitMsg
      );
      onSaveDraft(draft);
      setDirty(false);
      setNotice({
        kind: 'success',
        text: `Berhasil dipublikasikan ke GitHub (${res.updatedPaths.join(
          ', '
        )})! Perubahan akan aktif di GitHub Pages dalam 1–2 menit.`,
        url: res.commitUrl,
      });
    } catch (err) {
      setNotice({
        kind: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan saat memublikasikan ke GitHub.',
      });
    } finally {
      setPublishing(false);
    }
  }

  function handleImportJson(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as DealerData;
        if (
          !parsed.settings ||
          !Array.isArray(parsed.motorcycles) ||
          !Array.isArray(parsed.promotions) ||
          !Array.isArray(parsed.branches)
        ) {
          throw new Error('Struktur JSON dealer-data.json tidak valid.');
        }
        setDraft(parsed);
        setDirty(true);
        setNotice({
          kind: 'info',
          text: 'File JSON berhasil dimuat. Klik "Simpan Draft" atau "Publikasikan ke GitHub Pages".',
        });
      } catch (err) {
        setNotice({
          kind: 'error',
          text:
            err instanceof Error
              ? err.message
              : 'Gagal membaca file JSON.',
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  async function handleReset() {
    if (!window.confirm('Reset seluruh draft lokal kembali ke data live dari GitHub Pages?')) {
      return;
    }
    await onResetToLive();
    setDirty(false);
    setNotice({
      kind: 'info',
      text: 'Data berhasil dikembalikan ke versi live terbaru.',
    });
    window.location.reload();
  }

  function saveMotorcycle() {
    if (!editingMoto) return;
    const cleanName = editingMoto.name.trim();
    if (!cleanName) return;
    const normalized: Motorcycle = {
      ...editingMoto,
      name: cleanName,
      slug: editingMoto.slug.trim() || slugify(cleanName),
      otrPrice: Math.max(0, Number(editingMoto.otrPrice) || 0),
      minDp: Math.max(0, Number(editingMoto.minDp) || 0),
      sortOrder: Number(editingMoto.sortOrder) || draft.motorcycles.length + 1,
      variants:
        editingMoto.variants.length > 0
          ? editingMoto.variants
          : [{ name: 'Standard', price: editingMoto.otrPrice }],
      highlights: editingMoto.highlights.filter((h) => h.trim().length > 0),
    };

    updateDraft((next) => {
      if (isNewMoto) {
        next.motorcycles.push(normalized);
      } else {
        const idx = next.motorcycles.findIndex((m) => m.id === normalized.id);
        if (idx >= 0) next.motorcycles[idx] = normalized;
        else next.motorcycles.push(normalized);
      }
      return next;
    });
    setEditingMoto(null);
    setIsNewMoto(false);
    setNotice({
      kind: 'success',
      text: `Unit "${normalized.name}" diperbarui. Jangan lupa klik Simpan Draft atau Publikasikan.`,
    });
  }

  function deleteMotorcycle(id: string, name: string) {
    if (!window.confirm(`Hapus unit "${name}" dari katalog?`)) return;
    updateDraft((next) => {
      next.motorcycles = next.motorcycles.filter((m) => m.id !== id);
      return next;
    });
  }

  function savePromo() {
    if (!editingPromo || !editingPromo.title.trim()) return;
    updateDraft((next) => {
      const idx = next.promotions.findIndex((p) => p.id === editingPromo.id);
      if (idx >= 0) next.promotions[idx] = editingPromo;
      else next.promotions.push(editingPromo);
      return next;
    });
    setEditingPromo(null);
  }

  function saveBranch() {
    if (!editingBranch || !editingBranch.name.trim()) return;
    updateDraft((next) => {
      const idx = next.branches.findIndex((b) => b.id === editingBranch.id);
      if (idx >= 0) next.branches[idx] = editingBranch;
      else next.branches.push(editingBranch);
      return next;
    });
    setEditingBranch(null);
  }

  function saveReview() {
    if (!editingReview || !editingReview.authorName.trim()) return;
    updateDraft((next) => {
      const idx = next.reviews.findIndex((r) => r.id === editingReview.id);
      if (idx >= 0) next.reviews[idx] = editingReview;
      else next.reviews.unshift(editingReview);
      return next;
    });
    setEditingReview(null);
  }

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
    { id: 'motorcycles', label: `Katalog Motor (${draft.motorcycles.length})`, icon: Bike },
    { id: 'promotions', label: `Promo (${draft.promotions.length})`, icon: Tag },
    { id: 'branches', label: `Cabang 3S (${draft.branches.length})`, icon: Building2 },
    { id: 'team', label: `Tim, Galeri & Warisan`, icon: Users },
    { id: 'spareparts', label: `Spare Part & Servis`, icon: Wrench },
    { id: 'reviews', label: `Ulasan (${draft.reviews.length})`, icon: MessageSquareQuote },
    { id: 'settings', label: 'Pengaturan & Kredit', icon: Settings },
    { id: 'publish', label: 'Publikasi Live', icon: CloudUpload },
  ];

  const liveSiteUrl = `https://${draft.settings.githubRepo?.owner || 'ariefbsusilo'}.github.io/${draft.settings.githubRepo?.repo || 'yamaha-temanggung'}/`;

  if (authLoading || !isAuthorizedAdmin(authUser)) {
    return (
      <AdminLoginGate
        authLoading={authLoading}
        authError={authError}
        signingIn={signingIn}
        wrongAccountEmail={authUser && !isAuthorizedAdmin(authUser) ? authUser.email || 'Akun tidak dikenal' : null}
        showOpenInBrowser={showOpenInBrowser}
        dealerName={draft.settings.dealerName}
        onSignIn={() => void handleGoogleSignIn()}
        onSignOut={() => void handleSignOut()}
      />
    );
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a href="#/" className="brand-link">
          <BrandEmblem />
          <span className="brand-text">
            <span className="brand-name">{draft.settings.dealerName}</span>
            <span className="brand-sub">Admin Panel</span>
          </span>
        </a>

        <nav className="admin-nav" aria-label="Menu Admin">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                id={`admin-tab-${item.id}`}
                className={`admin-nav-btn ${tab === item.id ? 'active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {authUser?.email && (
            <div className="admin-auth-chip">
              <span>Login sebagai</span>
              <strong>{authUser.email}</strong>
            </div>
          )}
          <button
            type="button"
            id="admin-logout-btn"
            className="btn btn-outline-light btn-sm"
            style={{ width: '100%' }}
            onClick={() => void handleSignOut()}
          >
            <LogOut size={15} />
            Keluar
          </button>
          <a href="#/" className="btn btn-outline-light btn-sm" style={{ width: '100%' }}>
            <ArrowLeft size={15} />
            Lihat Website Utama
          </a>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1 style={{ fontSize: 21, fontWeight: 700 }}>
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
            <p style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
              {dirty
                ? 'Ada perubahan belum dipublikasikan ke cloud.'
                : hasLocalDraft
                ? 'Menampilkan draft pratinjau lokal (belum dipublikasikan live).'
                : 'Terhubung aman dengan Google Sign-In & Firestore.'}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              id="admin-save-draft-btn"
              className="btn btn-outline btn-sm"
              onClick={handleSavePreview}
            >
              <Save size={15} />
              Simpan Draft
            </button>
            <button
              type="button"
              id="admin-go-publish-btn"
              className="btn btn-primary btn-sm"
              onClick={() => setTab('publish')}
            >
              <CloudUpload size={15} />
              Publikasikan
            </button>
          </div>
        </header>

        <main className="admin-content">
          {notice && (
            <div className={`status-box ${notice.kind}`}>
              {notice.kind === 'error' ? (
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              ) : (
                <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              )}
              <div>
                <span>{notice.text}</span>
                {notice.url && (
                  <>
                    {' '}
                    <a
                      href={notice.url}
                      target="_blank"
                      rel="noreferrer"
                      style={{ textDecoration: 'underline', fontWeight: 700 }}
                    >
                      Lihat commit di GitHub
                    </a>
                  </>
                )}
              </div>
            </div>
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <>
              <div className="admin-stat-grid">
                <div className="admin-stat-card">
                  <small>Total Unit Motor</small>
                  <strong className="tabular">{draft.motorcycles.length}</strong>
                </div>
                <div className="admin-stat-card">
                  <small>Promo &amp; Cabang</small>
                  <strong className="tabular">{draft.promotions.length} / {draft.branches.length}</strong>
                </div>
                <div className="admin-stat-card">
                  <small>Spare Part &amp; Galeri</small>
                  <strong className="tabular">{(draft.spareParts || DEFAULT_SPARE_PARTS).length} / {(draft.gallery || []).length}</strong>
                </div>
                <div className="admin-stat-card">
                  <small>Tim &amp; Ulasan</small>
                  <strong className="tabular">{(draft.team || []).length} / {draft.reviews.length}</strong>
                </div>
              </div>

              <div className="admin-card">
                <h2 style={{ fontSize: 19, marginBottom: 8 }}>
                  Panel Kontrol Live (Google Login + Firestore)
                </h2>
                <p style={{ color: 'var(--ink-secondary)', fontSize: 14, marginBottom: 18 }}>
                  Setelah mengedit motor, harga OTR, promo, cabang, tim, galeri, warisan, spare part,
                  jadwal servis, ulasan, atau pengaturan, klik <strong>Publikasikan Live</strong> agar
                  perubahan langsung tayang untuk pengunjung tanpa rebuild GitHub Pages maupun Netlify.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setTab('publish')}
                  >
                    Publikasikan Live Sekarang
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setTab('motorcycles')}
                  >
                    Kelola Harga &amp; Motor
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setTab('spareparts')}
                  >
                    Kelola Spare Part &amp; Servis
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => exportDealerDataJson(draft)}
                  >
                    <Download size={14} />
                    Unduh Backup JSON
                  </button>
                  <a
                    href={liveSiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-ghost btn-sm"
                  >
                    Buka Website Live
                    <ExternalLink size={14} />
                  </a>
                </div>
              </div>

              {auditLog.length > 0 && (
                <div className="admin-card">
                  <h2 style={{ fontSize: 17, marginBottom: 12 }}>Riwayat Publikasi Cloud</h2>
                  <div className="admin-inline-list" style={{ gap: 8 }}>
                    {auditLog.slice(0, 5).map((entry) => (
                      <div key={entry.id} style={{ fontSize: 13.5, color: 'var(--ink-secondary)', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', paddingBottom: 8, borderBottom: '1px solid var(--border-light)' }}>
                        <span>{entry.summary}</span>
                        <span className="tabular" style={{ color: 'var(--ink-muted)', fontSize: 12.5 }}>{entry.updatedAtLabel}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* MOTORCYCLES CRUD */}
          {tab === 'motorcycles' && (
            <div className="admin-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                  marginBottom: 18,
                }}
              >
                <input
                  type="search"
                  className="input"
                  style={{ maxWidth: 280 }}
                  placeholder="Cari nama atau kategori motor..."
                  value={motoSearch}
                  onChange={(e) => setMotoSearch(e.target.value)}
                />
                <button
                  type="button"
                  id="admin-add-moto-btn"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setIsNewMoto(true);
                    setEditingMoto(emptyMotorcycle(draft.motorcycles.length + 1));
                  }}
                >
                  <Plus size={15} />
                  Tambah Motor Baru
                </button>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Unit</th>
                      <th>Kategori</th>
                      <th>Harga OTR</th>
                      <th>Min DP</th>
                      <th>Varian</th>
                      <th>Warna</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMotos.map((m) => (
                      <tr key={m.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <img src={m.image} alt={m.name} className="admin-thumb" />
                            <div>
                              <strong>{m.name}</strong>
                              <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                                {m.engineCc} · {m.badge || 'Reguler'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>{m.category}</td>
                        <td className="tabular" style={{ fontWeight: 600 }}>
                          {formatRupiah(m.otrPrice)}
                        </td>
                        <td className="tabular">{formatRupiah(m.minDp)}</td>
                        <td>{m.variants.length} tipe</td>
                        <td>
                          <div style={{ display: 'flex', gap: 4 }}>
                            {m.colors.slice(0, 5).map((c) => (
                              <span
                                key={c.name}
                                title={c.name}
                                style={{
                                  width: 14,
                                  height: 14,
                                  borderRadius: '50%',
                                  background: c.hex,
                                  border: '1px solid rgba(0,0,0,0.2)',
                                }}
                              />
                            ))}
                          </div>
                        </td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="btn-icon"
                              title="Edit motor"
                              onClick={() => {
                                setIsNewMoto(false);
                                setEditingMoto(structuredClone(m));
                              }}
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon"
                              title="Hapus motor"
                              onClick={() => deleteMotorcycle(m.id, m.name)}
                            >
                              <Trash2 size={15} color="var(--crimson)" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PROMOTIONS CRUD */}
          {tab === 'promotions' && (
            <div className="admin-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 18,
                }}
              >
                <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>
                  Kelola banner promo bulanan dan kode promo yang terhubung ke simulasi kredit.
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    setEditingPromo({
                      id: `promo-${Date.now()}`,
                      title: 'Promo Spesial Baru',
                      subtitle: 'Deskripsi promo dealer Yamaha Sudirman Motor.',
                      badge: 'Promo Baru',
                      discountLabel: 'Hemat s/d Rp 1 Juta',
                      promoCode: 'TMG-PROMO',
                      validUntil: '31 Desember 2026',
                      terms: 'Syarat dan ketentuan berlaku.',
                      linkedSlug: draft.motorcycles[0]?.slug || '',
                    })
                  }
                >
                  <Plus size={15} />
                  Tambah Promo
                </button>
              </div>

              <div className="admin-inline-list">
                {draft.promotions.map((p) => (
                  <div
                    key={p.id}
                    className="inquiry-card"
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 16,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--brand)', fontWeight: 700 }}>
                        {p.badge} · <span className="mono">{p.promoCode}</span> · {p.discountLabel}
                      </div>
                      <strong style={{ fontSize: 15 }}>{p.title}</strong>
                      <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                        Berlaku s/d {p.validUntil}
                      </div>
                    </div>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => setEditingPromo(structuredClone(p))}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() =>
                          updateDraft((next) => {
                            next.promotions = next.promotions.filter((x) => x.id !== p.id);
                            return next;
                          })
                        }
                      >
                        <Trash2 size={15} color="var(--crimson)" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BRANCHES CRUD */}
          {tab === 'branches' && (
            <div className="admin-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 18,
                }}
              >
                <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>
                  Daftar cabang resmi Yamaha di wilayah Kabupaten Temanggung.
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    setEditingBranch({
                      id: `cabang-${Date.now()}`,
                      name: 'Yamaha Sudirman Motor (Cabang)',
                      role: 'Cabang 3S',
                      address: 'Jl. Raya Temanggung',
                      district: 'Temanggung',
                      phone: '(0293) 490000',
                      hours: 'Senin – Sabtu, 08.00 – 16.30 WIB',
                      services: ['Sales', 'Service Resmi', 'Spare Part'],
                      mapsQuery: 'Yamaha Sudirman Motor Temanggung',
                    })
                  }
                >
                  <Plus size={15} />
                  Tambah Cabang
                </button>
              </div>

              <div className="admin-inline-list">
                {draft.branches.map((b) => (
                  <div
                    key={b.id}
                    className="inquiry-card"
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 16,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 11.5, color: 'var(--brand)', fontWeight: 700 }}>
                        {b.role} · {b.district}
                      </div>
                      <strong style={{ fontSize: 15 }}>{b.name}</strong>
                      <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                        {b.address} · {b.phone}
                      </div>
                    </div>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => setEditingBranch(structuredClone(b))}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() =>
                          updateDraft((next) => {
                            next.branches = next.branches.filter((x) => x.id !== b.id);
                            return next;
                          })
                        }
                      >
                        <Trash2 size={15} color="var(--crimson)" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* REVIEWS CRUD */}
          {tab === 'reviews' && (
            <div className="admin-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 18,
                }}
              >
                <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>
                  Testimoni pembeli yang tampil di halaman depan.
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() =>
                    setEditingReview({
                      id: `rev-${Date.now()}`,
                      authorName: '',
                      district: 'Temanggung',
                      motorcycleModel: draft.motorcycles[0]?.name || 'NMAX "TURBO"',
                      rating: 5,
                      comment: '',
                      verified: true,
                      dateLabel: 'Desember 2026',
                    })
                  }
                >
                  <Plus size={15} />
                  Tambah Ulasan
                </button>
              </div>

              <div className="admin-inline-list">
                {draft.reviews.map((r) => (
                  <div
                    key={r.id}
                    className="inquiry-card"
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 16,
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: 14.5 }}>
                        {r.authorName} ({r.district}) — {r.motorcycleModel}
                      </strong>
                      <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                        “{r.comment}”
                      </div>
                    </div>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => setEditingReview(structuredClone(r))}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() =>
                          updateDraft((next) => {
                            next.reviews = next.reviews.filter((x) => x.id !== r.id);
                            return next;
                          })
                        }
                      >
                        <Trash2 size={15} color="var(--crimson)" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TEAM, GALLERY & HERITAGE EDITOR */}
          {tab === 'team' && (
            <>
              <div className="admin-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
                  <div>
                    <h2 style={{ fontSize: 18, marginBottom: 4 }}>
                      Tim Resmi Dealer ({(draft.team || []).length})
                    </h2>
                    <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>
                      Isi nama asli dan nomor WhatsApp bisnis/resmi (bukan nomor pribadi). Kosongkan nomor WhatsApp untuk memakai nomor default dealer.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() =>
                      updateDraft((n) => {
                        n.team = [
                          ...(n.team || []),
                          {
                            id: `tim-${Date.now()}`,
                            name: '',
                            role: 'Staf Dealer',
                            bio: '',
                            image: './images/dealer/tim-sales-counter.webp',
                            whatsapp: '',
                            branchNote: '',
                          },
                        ];
                        return n;
                      })
                    }
                  >
                    <Plus size={14} /> Tambah Anggota
                  </button>
                </div>
                <div className="admin-inline-list" style={{ gap: 16 }}>
                  {(draft.team || []).map((member, idx) => (
                    <div key={member.id} className="inquiry-card" style={{ gap: 12 }}>
                      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                        <img
                          src={member.image}
                          alt={member.role}
                          style={{
                            width: 66,
                            height: 88,
                            objectFit: 'cover',
                            objectPosition: 'top center',
                            borderRadius: 8,
                            flexShrink: 0,
                          }}
                        />
                        <div className="field-grid" style={{ flex: 1, minWidth: 220 }}>
                          <div className="field">
                            <label className="field-label">Jabatan</label>
                            <input
                              className="input"
                              value={member.role}
                              onChange={(e) =>
                                updateDraft((n) => {
                                  if (n.team) n.team[idx].role = e.target.value;
                                  return n;
                                })
                              }
                            />
                          </div>
                          <div className="field">
                            <label className="field-label">Nama Lengkap (Opsional)</label>
                            <input
                              className="input"
                              placeholder={`Contoh: Budi (${member.role})`}
                              value={member.name}
                              onChange={(e) =>
                                updateDraft((n) => {
                                  if (n.team) n.team[idx].name = e.target.value;
                                  return n;
                                })
                              }
                            />
                          </div>
                          <div className="field">
                            <label className="field-label">WhatsApp Kerja / Publik (Opsional)</label>
                            <input
                              className="input mono"
                              placeholder="62812xxxxxxxx"
                              value={member.whatsapp || ''}
                              onChange={(e) =>
                                updateDraft((n) => {
                                  if (n.team) n.team[idx].whatsapp = e.target.value;
                                  return n;
                                })
                              }
                            />
                          </div>
                          <div className="field">
                            <label className="field-label">Cabang / Area (Opsional)</label>
                            <input
                              className="input"
                              placeholder="Pusat Temanggung Kota"
                              value={member.branchNote || ''}
                              onChange={(e) =>
                                updateDraft((n) => {
                                  if (n.team) n.team[idx].branchNote = e.target.value;
                                  return n;
                                })
                              }
                            />
                          </div>
                          <div className="field field-full">
                            <label className="field-label">URL / Path Foto</label>
                            <input
                              className="input mono"
                              value={member.image}
                              onChange={(e) =>
                                updateDraft((n) => {
                                  if (n.team) n.team[idx].image = e.target.value;
                                  return n;
                                })
                              }
                            />
                          </div>
                          <div className="field field-full">
                            <label className="field-label">Deskripsi Singkat</label>
                            <input
                              className="input"
                              value={member.bio}
                              onChange={(e) =>
                                updateDraft((n) => {
                                  if (n.team) n.team[idx].bio = e.target.value;
                                  return n;
                                })
                              }
                            />
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() =>
                            updateDraft((n) => {
                              n.team = (n.team || []).filter((_, i) => i !== idx);
                              return n;
                            })
                          }
                        >
                          <Trash2 size={14} /> Hapus Anggota
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
                  <div>
                    <h2 style={{ fontSize: 18, marginBottom: 4 }}>
                      Galeri Fasilitas &amp; Showroom ({(draft.gallery || []).length} Foto)
                    </h2>
                    <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>
                      Tambah, hapus, atau ubah judul, kategori, keterangan, dan foto showroom/bengkel.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() =>
                      updateDraft((n) => {
                        n.gallery = [
                          ...(n.gallery || []),
                          {
                            id: `gal-${Date.now()}`,
                            title: 'Foto Fasilitas Baru',
                            caption: '',
                            category: 'Showroom',
                            image: './images/dealer/showroom-display.webp',
                          },
                        ];
                        return n;
                      })
                    }
                  >
                    <Plus size={14} /> Tambah Foto
                  </button>
                </div>
                <div className="admin-inline-list" style={{ gap: 12 }}>
                  {(draft.gallery || []).map((item, idx) => (
                    <div key={item.id} className="inquiry-card" style={{ gap: 10 }}>
                      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                        <img
                          src={item.image}
                          alt={item.title}
                          style={{
                            width: 56,
                            height: 70,
                            objectFit: 'cover',
                            borderRadius: 6,
                            flexShrink: 0,
                          }}
                        />
                        <div className="field-grid" style={{ flex: 1, minWidth: 220 }}>
                          <div className="field">
                            <label className="field-label">Judul</label>
                            <input
                              className="input"
                              value={item.title}
                              onChange={(e) =>
                                updateDraft((n) => {
                                  if (n.gallery) n.gallery[idx].title = e.target.value;
                                  return n;
                                })
                              }
                            />
                          </div>
                          <div className="field">
                            <label className="field-label">Kategori</label>
                            <select
                              className="select"
                              value={item.category}
                              onChange={(e) =>
                                updateDraft((n) => {
                                  if (n.gallery) n.gallery[idx].category = e.target.value as GalleryCategory;
                                  return n;
                                })
                              }
                            >
                              {GALLERY_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="field">
                            <label className="field-label">Keterangan</label>
                            <input
                              className="input"
                              value={item.caption}
                              onChange={(e) =>
                                updateDraft((n) => {
                                  if (n.gallery) n.gallery[idx].caption = e.target.value;
                                  return n;
                                })
                              }
                            />
                          </div>
                          <div className="field">
                            <label className="field-label">URL / Path Foto</label>
                            <input
                              className="input mono"
                              value={item.image}
                              onChange={(e) =>
                                updateDraft((n) => {
                                  if (n.gallery) n.gallery[idx].image = e.target.value;
                                  return n;
                                })
                              }
                            />
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() =>
                            updateDraft((n) => {
                              n.gallery = (n.gallery || []).filter((_, i) => i !== idx);
                              return n;
                            })
                          }
                        >
                          <Trash2 size={14} /> Hapus Foto
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <HeritageEditor draft={draft} updateDraft={updateDraft} />
            </>
          )}

          {/* SPARE PART & SERVIS */}
          {tab === 'spareparts' && (
            <SparePartsServiceEditor draft={draft} updateDraft={updateDraft} />
          )}

          {/* SETTINGS */}
          {tab === 'settings' && (
            <>
              <div className="admin-card">
                <h2 style={{ fontSize: 18, marginBottom: 16 }}>
                  Identitas Dealer &amp; Kontak WhatsApp
                </h2>
                <div className="field-grid">
                  <div className="field">
                    <label className="field-label">Nama Dealer</label>
                    <input
                      className="input"
                      value={draft.settings.dealerName}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.dealerName = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Subjudul / Status</label>
                    <input
                      className="input"
                      value={draft.settings.dealerSubtitle}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.dealerSubtitle = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">WhatsApp Sales (awali 62)</label>
                    <input
                      className="input mono"
                      value={draft.settings.whatsappSales}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.whatsappSales = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">WhatsApp Bengkel / SKY (awali 62)</label>
                    <input
                      className="input mono"
                      value={draft.settings.whatsappService}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.whatsappService = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Nomor Telepon Tampil</label>
                    <input
                      className="input"
                      value={draft.settings.phoneDisplay}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.phoneDisplay = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Email Dealer</label>
                    <input
                      className="input"
                      value={draft.settings.email}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.email = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Jam Operasional</label>
                    <input
                      className="input"
                      value={draft.settings.operatingHours}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.operatingHours = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Alamat Kantor Pusat</label>
                    <input
                      className="input"
                      value={draft.settings.headquartersAddress}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.headquartersAddress = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Kode Bengkel Garansi (YACS)</label>
                    <input
                      className="input mono"
                      placeholder="YACS 09059"
                      value={draft.settings.yacsCode || ''}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.yacsCode = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Judul Profil Tentang Kami</label>
                    <input
                      className="input"
                      value={draft.settings.dealerStoryTitle || ''}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.dealerStoryTitle = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field field-full">
                    <label className="field-label">Deskripsi Profil Dealer</label>
                    <textarea
                      className="textarea"
                      value={draft.settings.dealerStoryBody || ''}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.dealerStoryBody = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field field-full">
                    <label className="field-label">Judul Besar Hero</label>
                    <input
                      className="input"
                      value={draft.settings.heroTitle}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.heroTitle = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field field-full">
                    <label className="field-label">Deskripsi Hero</label>
                    <textarea
                      className="textarea"
                      value={draft.settings.heroDescription}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.heroDescription = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Foto Utama Motor Hero</label>
                    <input
                      className="input"
                      placeholder="./images/motors/nmax-turbo.webp"
                      value={draft.settings.heroImage || ''}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.heroImage = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Foto Potret Hero (Opsional)</label>
                    <input
                      className="input"
                      placeholder="./images/dealer/showroom-display.webp"
                      value={draft.settings.heroPortraitImage || ''}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.heroPortraitImage = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Foto Bengkel Utama</label>
                    <input
                      className="input"
                      placeholder="./images/dealer/bengkel-pit.webp"
                      value={draft.settings.workshopImage || ''}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.workshopImage = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Foto Gedung Dealer (Opsional)</label>
                    <input
                      className="input"
                      placeholder="./images/dealer/gedung-sudirman.webp"
                      value={draft.settings.buildingImage || ''}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.buildingImage = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="admin-card">
                <h2 style={{ fontSize: 18, marginBottom: 6 }}>
                  Company Profile Opsional (#/profil)
                </h2>
                <p style={{ fontSize: 13, color: 'var(--ink-secondary)', marginBottom: 16 }}>
                  Bagian di bawah otomatis disembunyikan di halaman Profil selama masih kosong.
                  Isi hanya data resmi yang dapat diverifikasi.
                </p>
                <div className="field-grid">
                  <div className="field">
                    <label className="field-label">Tahun Berdiri Dealer (Opsional)</label>
                    <input
                      className="input"
                      placeholder="Kosongkan jika belum dipublikasikan"
                      value={draft.settings.foundedYear || ''}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.foundedYear = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Link Google Reviews Resmi (Opsional)</label>
                    <input
                      className="input"
                      placeholder="https://maps.app.goo.gl/..."
                      value={draft.settings.googleReviewsUrl || ''}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.googleReviewsUrl = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field field-full">
                    <label className="field-label">Sejarah Singkat Dealer (Opsional)</label>
                    <textarea
                      className="textarea"
                      placeholder="Kosongkan selama belum ada teks resmi."
                      value={draft.settings.dealerHistory || ''}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.dealerHistory = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Visi (Opsional)</label>
                    <textarea
                      className="textarea"
                      value={draft.settings.vision || ''}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.vision = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Misi (Opsional)</label>
                    <textarea
                      className="textarea"
                      value={draft.settings.mission || ''}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.mission = e.target.value;
                          return n;
                        })
                      }
                    />
                  </div>
                </div>

                <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--border-light)' }}>
                  <h3 style={{ fontSize: 15.5, marginBottom: 12 }}>
                    Pembelian Armada / Instansi (Opsional)
                  </h3>
                  <div className="field-grid">
                    <div className="field field-full">
                      <label className="field-label">Judul Bagian Armada</label>
                      <input
                        className="input"
                        placeholder="Pembelian armada & instansi"
                        value={draft.settings.fleetContact?.title || ''}
                        onChange={(e) =>
                          updateDraft((n) => {
                            n.settings.fleetContact = {
                              ...(n.settings.fleetContact || {}),
                              title: e.target.value,
                            };
                            return n;
                          })
                        }
                      />
                    </div>
                    <div className="field">
                      <label className="field-label">Nama PIC Armada / Instansi</label>
                      <input
                        className="input"
                        value={draft.settings.fleetContact?.contactName || ''}
                        onChange={(e) =>
                          updateDraft((n) => {
                            n.settings.fleetContact = {
                              ...(n.settings.fleetContact || {}),
                              contactName: e.target.value,
                            };
                            return n;
                          })
                        }
                      />
                    </div>
                    <div className="field">
                      <label className="field-label">WhatsApp Armada (awali 62)</label>
                      <input
                        className="input"
                        value={draft.settings.fleetContact?.whatsapp || ''}
                        onChange={(e) =>
                          updateDraft((n) => {
                            n.settings.fleetContact = {
                              ...(n.settings.fleetContact || {}),
                              whatsapp: e.target.value,
                            };
                            return n;
                          })
                        }
                      />
                    </div>
                    <div className="field">
                      <label className="field-label">Email Armada / Instansi</label>
                      <input
                        className="input"
                        value={draft.settings.fleetContact?.email || ''}
                        onChange={(e) =>
                          updateDraft((n) => {
                            n.settings.fleetContact = {
                              ...(n.settings.fleetContact || {}),
                              email: e.target.value,
                            };
                            return n;
                          })
                        }
                      />
                    </div>
                    <div className="field field-full">
                      <label className="field-label">Keterangan Layanan Armada</label>
                      <textarea
                        className="textarea"
                        value={draft.settings.fleetContact?.description || ''}
                        onChange={(e) =>
                          updateDraft((n) => {
                            n.settings.fleetContact = {
                              ...(n.settings.fleetContact || {}),
                              description: e.target.value,
                            };
                            return n;
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="admin-card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                >
                  <h2 style={{ fontSize: 18 }}>Sertifikasi Resmi Tambahan</h2>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() =>
                      updateDraft((n) => {
                        n.settings.certifications = [
                          ...(n.settings.certifications || []),
                          {
                            id: `cert-${Date.now()}`,
                            code: '',
                            title: '',
                            issuer: '',
                            year: '',
                          },
                        ];
                        return n;
                      })
                    }
                  >
                    + Tambah Sertifikasi
                  </button>
                </div>
                {(draft.settings.certifications || []).length === 0 ? (
                  <p style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                    Belum ada sertifikasi tambahan. Saat kosong, halaman Profil hanya menampilkan YACS 09059 yang sudah terverifikasi.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {(draft.settings.certifications || []).map((cert, idx) => (
                      <div key={cert.id} className="field-grid" style={{ paddingBottom: 12, borderBottom: '1px solid var(--border-light)' }}>
                        <div className="field">
                          <label className="field-label">Judul Sertifikasi</label>
                          <input
                            className="input"
                            value={cert.title}
                            onChange={(e) =>
                              updateDraft((n) => {
                                if (n.settings.certifications?.[idx]) {
                                  n.settings.certifications[idx].title = e.target.value;
                                }
                                return n;
                              })
                            }
                          />
                        </div>
                        <div className="field">
                          <label className="field-label">Kode / Nomor (Opsional)</label>
                          <input
                            className="input"
                            value={cert.code || ''}
                            onChange={(e) =>
                              updateDraft((n) => {
                                if (n.settings.certifications?.[idx]) {
                                  n.settings.certifications[idx].code = e.target.value;
                                }
                                return n;
                              })
                            }
                          />
                        </div>
                        <div className="field">
                          <label className="field-label">Penerbit (Opsional)</label>
                          <input
                            className="input"
                            value={cert.issuer || ''}
                            onChange={(e) =>
                              updateDraft((n) => {
                                if (n.settings.certifications?.[idx]) {
                                  n.settings.certifications[idx].issuer = e.target.value;
                                }
                                return n;
                              })
                            }
                          />
                        </div>
                        <div className="field">
                          <label className="field-label">Tahun (Opsional)</label>
                          <input
                            className="input"
                            value={cert.year || ''}
                            onChange={(e) =>
                              updateDraft((n) => {
                                if (n.settings.certifications?.[idx]) {
                                  n.settings.certifications[idx].year = e.target.value;
                                }
                                return n;
                              })
                            }
                          />
                        </div>
                        <div className="field field-full">
                          <label className="field-label">URL / Path Foto Sertifikat (Opsional)</label>
                          <input
                            className="input"
                            placeholder="./images/dealer/..."
                            value={cert.image || ''}
                            onChange={(e) =>
                              updateDraft((n) => {
                                if (n.settings.certifications?.[idx]) {
                                  n.settings.certifications[idx].image = e.target.value;
                                }
                                return n;
                              })
                            }
                          />
                        </div>
                        <div className="field" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() =>
                              updateDraft((n) => {
                                n.settings.certifications = (n.settings.certifications || []).filter((_, i) => i !== idx);
                                return n;
                              })
                            }
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <StatsEditor draft={draft} updateDraft={updateDraft} />

              <div className="admin-card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 14,
                  }}
                >
                  <h2 style={{ fontSize: 18 }}>Mitra Leasing &amp; Bunga Flat Bulanan</h2>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() =>
                      updateDraft((n) => {
                        n.settings.leasingPartners.push({
                          id: `lp-${Date.now()}`,
                          name: 'Leasing Baru',
                          flatRateMonthly: 0.018,
                        });
                        return n;
                      })
                    }
                  >
                    <Plus size={14} />
                    Tambah Leasing
                  </button>
                </div>
                <div className="admin-inline-list">
                  {draft.settings.leasingPartners.map((lp, idx) => (
                    <div key={lp.id} className="admin-inline-row">
                      <input
                        className="input"
                        value={lp.name}
                        onChange={(e) =>
                          updateDraft((n) => {
                            n.settings.leasingPartners[idx].name = e.target.value;
                            return n;
                          })
                        }
                      />
                      <input
                        type="number"
                        step="0.0005"
                        min="0"
                        max="0.1"
                        className="input mono"
                        title="Bunga flat per bulan (contoh: 0.0175 = 1,75%/bln)"
                        value={lp.flatRateMonthly}
                        onChange={(e) =>
                          updateDraft((n) => {
                            n.settings.leasingPartners[idx].flatRateMonthly =
                              Number(e.target.value) || 0;
                            return n;
                          })
                        }
                      />
                      <button
                        type="button"
                        className="btn-icon"
                        disabled={draft.settings.leasingPartners.length <= 1}
                        onClick={() =>
                          updateDraft((n) => {
                            n.settings.leasingPartners.splice(idx, 1);
                            return n;
                          })
                        }
                      >
                        <Trash2 size={15} color="var(--crimson)" />
                      </button>
                    </div>
                  ))}
                </div>
                <p style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 10 }}>
                  Contoh nilai bunga flat bulanan: <code>0.0175</code> artinya 1,75% flat per bulan.
                </p>
              </div>
            </>
          )}

          {/* PUBLISH CLOUD FIRESTORE & BACKUP */}
          {tab === 'publish' && (
            <>
              <div className="admin-card" style={{ borderLeft: '3px solid var(--brand)' }}>
                <h2 style={{ fontSize: 20, marginBottom: 6 }}>
                  Publikasi Live ke Cloud (Firestore)
                </h2>
                <p style={{ fontSize: 14, color: 'var(--ink-secondary)', marginBottom: 16 }}>
                  Semua perubahan (motor, harga, promo, cabang, tim, galeri, warisan, spare part,
                  jadwal servis, ulasan, dan pengaturan) langsung aktif untuk pengunjung di GitHub
                  Pages maupun Netlify tanpa perlu rebuild.
                </p>
                <div className="field" style={{ marginBottom: 16 }}>
                  <label className="field-label">Catatan Perubahan (Opsional)</label>
                  <input
                    className="input"
                    placeholder="Contoh: Update harga OTR NMAX Turbo & promo akhir tahun"
                    value={cloudSummary}
                    onChange={(e) => setCloudSummary(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <button
                    type="button"
                    id="admin-publish-cloud-btn"
                    className="btn btn-primary btn-lg"
                    disabled={publishingCloud}
                    onClick={() => void handlePublishCloud()}
                  >
                    <CloudUpload size={18} />
                    {publishingCloud
                      ? 'Menyimpan Live ke Firestore...'
                      : 'Simpan & Publikasikan Live'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-lg"
                    onClick={handleSavePreview}
                  >
                    <Save size={17} />
                    Simpan Draft Lokal
                  </button>
                </div>

                {auditLog.length > 0 && (
                  <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid var(--border-light)' }}>
                    <h3 style={{ fontSize: 14.5, marginBottom: 10 }}>Riwayat Publikasi Terakhir</h3>
                    <div className="admin-inline-list" style={{ gap: 8 }}>
                      {auditLog.slice(0, 5).map((entry) => (
                        <div key={entry.id} style={{ fontSize: 13, color: 'var(--ink-secondary)', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                          <span>{entry.summary}</span>
                          <span className="tabular" style={{ color: 'var(--ink-muted)', fontSize: 12 }}>{entry.updatedAtLabel}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="admin-card">
                <h2 style={{ fontSize: 18, marginBottom: 6 }}>
                  Opsional: Sinkronkan Cadangan ke GitHub Pages
                </h2>
                <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', marginBottom: 18 }}>
                  Cadangan opsional bila ingin memperbarui file statis{' '}
                  <code>docs/data/dealer-data.json</code> di repositori{' '}
                  <code>
                    {draft.settings.githubRepo?.owner || 'ariefbsusilo'}/{draft.settings.githubRepo?.repo || 'yamaha-temanggung'}
                  </code>
                  . Memerlukan GitHub Fine-Grained Token.
                </p>

                <div className="field-grid">
                  <div className="field">
                    <label className="field-label">GitHub Owner</label>
                    <input
                      className="input mono"
                      value={draft.settings.githubRepo?.owner || ''}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.githubRepo = {
                            owner: e.target.value,
                            repo: n.settings.githubRepo?.repo || 'yamaha-temanggung',
                            branch: n.settings.githubRepo?.branch || 'main',
                            dataPath: n.settings.githubRepo?.dataPath || 'docs/data/dealer-data.json',
                            sourcePath: n.settings.githubRepo?.sourcePath || 'public/data/dealer-data.json',
                          };
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Nama Repository</label>
                    <input
                      className="input mono"
                      value={draft.settings.githubRepo?.repo || ''}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.githubRepo = {
                            owner: n.settings.githubRepo?.owner || 'ariefbsusilo',
                            repo: e.target.value,
                            branch: n.settings.githubRepo?.branch || 'main',
                            dataPath: n.settings.githubRepo?.dataPath || 'docs/data/dealer-data.json',
                            sourcePath: n.settings.githubRepo?.sourcePath || 'public/data/dealer-data.json',
                          };
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Branch</label>
                    <input
                      className="input mono"
                      value={draft.settings.githubRepo?.branch || ''}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.githubRepo = {
                            owner: n.settings.githubRepo?.owner || 'ariefbsusilo',
                            repo: n.settings.githubRepo?.repo || 'yamaha-temanggung',
                            branch: e.target.value,
                            dataPath: n.settings.githubRepo?.dataPath || 'docs/data/dealer-data.json',
                            sourcePath: n.settings.githubRepo?.sourcePath || 'public/data/dealer-data.json',
                          };
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">File Data Live (Pages)</label>
                    <input
                      className="input mono"
                      value={draft.settings.githubRepo?.dataPath || ''}
                      onChange={(e) =>
                        updateDraft((n) => {
                          n.settings.githubRepo = {
                            owner: n.settings.githubRepo?.owner || 'ariefbsusilo',
                            repo: n.settings.githubRepo?.repo || 'yamaha-temanggung',
                            branch: n.settings.githubRepo?.branch || 'main',
                            dataPath: e.target.value,
                            sourcePath: n.settings.githubRepo?.sourcePath || 'public/data/dealer-data.json',
                          };
                          return n;
                        })
                      }
                    />
                  </div>
                  <div className="field field-full">
                    <label className="field-label">
                      <span>GitHub Personal Access Token</span>
                      <a
                        href="https://github.com/settings/personal-access-tokens/new"
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: 'var(--brand)', fontWeight: 600 }}
                      >
                        Buat Token Baru ↗
                      </a>
                    </label>
                    <input
                      type="password"
                      className="input mono"
                      placeholder="github_pat_..."
                      value={ghToken}
                      onChange={(e) => setGhToken(e.target.value)}
                    />
                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: 12.5,
                        color: 'var(--ink-secondary)',
                        marginTop: 4,
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={rememberToken}
                        onChange={(e) => setRememberToken(e.target.checked)}
                      />
                      Ingat token hanya di browser perangkat ini
                    </label>
                  </div>
                  <div className="field field-full">
                    <label className="field-label">Catatan Perubahan (Opsional)</label>
                    <input
                      className="input"
                      placeholder="Contoh: Update harga OTR NMAX Turbo Desember 2026"
                      value={commitMsg}
                      onChange={(e) => setCommitMsg(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 20 }}>
                  <button
                    type="button"
                    id="admin-publish-btn"
                    className="btn btn-primary btn-lg"
                    disabled={publishing}
                    onClick={handlePublish}
                  >
                    <CloudUpload size={18} />
                    {publishing
                      ? 'Mengunggah ke GitHub Pages...'
                      : 'Simpan & Publikasikan ke GitHub Pages'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-lg"
                    onClick={handleSavePreview}
                  >
                    <Save size={17} />
                    Simpan Draft Lokal
                  </button>
                </div>
              </div>

              <div className="admin-card">
                <h3 style={{ fontSize: 17, marginBottom: 8 }}>
                  Alternatif Backup &amp; Upload Manual (<code>dealer-data.json</code>)
                </h3>
                <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', marginBottom: 16 }}>
                  Anda juga bisa mengunduh file JSON lalu mengunggahnya manual ke folder{' '}
                  <code>docs/data/dealer-data.json</code> di GitHub, atau mengimpor backup JSON.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <button
                    type="button"
                    className="btn btn-dark btn-sm"
                    onClick={() => exportDealerDataJson(draft)}
                  >
                    <Download size={15} />
                    Unduh dealer-data.json
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={15} />
                    Impor File JSON
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json"
                    hidden
                    onChange={handleImportJson}
                  />
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={handleReset}
                  >
                    <RotateCcw size={15} />
                    Reset ke Data Live
                  </button>
                </div>
              </div>
            </>
          )}
        </main>
      </div>

      {/* MOTORCYCLE EDITOR MODAL */}
      {editingMoto && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: 20 }}>
                {isNewMoto ? 'Tambah Motor Baru' : `Edit ${editingMoto.name}`}
              </h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setEditingMoto(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="field-grid">
                <div className="field">
                  <label className="field-label">Nama Motor</label>
                  <input
                    className="input"
                    value={editingMoto.name}
                    onChange={(e) =>
                      setEditingMoto({ ...editingMoto, name: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Kategori</label>
                  <select
                    className="select"
                    value={editingMoto.category}
                    onChange={(e) =>
                      setEditingMoto({
                        ...editingMoto,
                        category: e.target.value as MotorcycleCategory,
                      })
                    }
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label className="field-label">Harga OTR Mulai (Rp)</label>
                  <input
                    type="number"
                    className="input mono"
                    value={editingMoto.otrPrice}
                    onChange={(e) =>
                      setEditingMoto({
                        ...editingMoto,
                        otrPrice: Number(e.target.value) || 0,
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Minimal DP (Rp)</label>
                  <input
                    type="number"
                    className="input mono"
                    value={editingMoto.minDp}
                    onChange={(e) =>
                      setEditingMoto({
                        ...editingMoto,
                        minDp: Number(e.target.value) || 0,
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Badge (Opsional)</label>
                  <input
                    className="input"
                    placeholder="Contoh: Flagship 2026 / Promo DP 10%"
                    value={editingMoto.badge || ''}
                    onChange={(e) =>
                      setEditingMoto({ ...editingMoto, badge: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Urutan Tampil</label>
                  <input
                    type="number"
                    className="input mono"
                    value={editingMoto.sortOrder}
                    onChange={(e) =>
                      setEditingMoto({
                        ...editingMoto,
                        sortOrder: Number(e.target.value) || 1,
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Label Harga (Opsional)</label>
                  <input
                    className="input"
                    placeholder="Contoh: Mulai"
                    value={editingMoto.priceLabel || ''}
                    onChange={(e) =>
                      setEditingMoto({ ...editingMoto, priceLabel: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">URL Resmi yamaha-motor.co.id (Opsional)</label>
                  <input
                    className="input"
                    placeholder="https://www.yamaha-motor.co.id/..."
                    value={editingMoto.officialUrl || ''}
                    onChange={(e) =>
                      setEditingMoto({ ...editingMoto, officialUrl: e.target.value })
                    }
                  />
                </div>
                <div className="field field-full">
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(editingMoto.featured)}
                      onChange={(e) =>
                        setEditingMoto({ ...editingMoto, featured: e.target.checked })
                      }
                    />
                    Tandai sebagai unit unggulan (featured)
                  </label>
                </div>
                <div className="field field-full">
                  <label className="field-label">Tagline / Deskripsi Singkat</label>
                  <textarea
                    className="textarea"
                    value={editingMoto.tagline}
                    onChange={(e) =>
                      setEditingMoto({ ...editingMoto, tagline: e.target.value })
                    }
                  />
                </div>
                <div className="field field-full">
                  <label className="field-label">Path / URL Foto Studio</label>
                  <input
                    className="input mono"
                    value={editingMoto.image}
                    onChange={(e) =>
                      setEditingMoto({ ...editingMoto, image: e.target.value })
                    }
                  />
                  <div className="image-preset-grid">
                    {OFFICIAL_IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.path}
                        type="button"
                        className={`preset-thumb-btn ${
                          editingMoto.image === preset.path ? 'active' : ''
                        }`}
                        onClick={() =>
                          setEditingMoto({ ...editingMoto, image: preset.path })
                        }
                      >
                        <img src={preset.path} alt={preset.label} />
                        <span>{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: 15, marginBottom: 10 }}>Spesifikasi Teknis</h3>
                <div className="field-grid">
                  <div className="field">
                    <label className="field-label">Kapasitas Mesin</label>
                    <input
                      className="input"
                      value={editingMoto.engineCc}
                      onChange={(e) =>
                        setEditingMoto({ ...editingMoto, engineCc: e.target.value })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Daya Maksimum</label>
                    <input
                      className="input"
                      value={editingMoto.power}
                      onChange={(e) =>
                        setEditingMoto({ ...editingMoto, power: e.target.value })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Torsi Maksimum</label>
                    <input
                      className="input"
                      value={editingMoto.torque}
                      onChange={(e) =>
                        setEditingMoto({ ...editingMoto, torque: e.target.value })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Transmisi</label>
                    <input
                      className="input"
                      value={editingMoto.transmission}
                      onChange={(e) =>
                        setEditingMoto({
                          ...editingMoto,
                          transmission: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Kapasitas Tangki</label>
                    <input
                      className="input"
                      value={editingMoto.fuelCapacity}
                      onChange={(e) =>
                        setEditingMoto({
                          ...editingMoto,
                          fuelCapacity: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label className="field-label">Berat Isi</label>
                    <input
                      className="input"
                      value={editingMoto.weight}
                      onChange={(e) =>
                        setEditingMoto({ ...editingMoto, weight: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 8,
                  }}
                >
                  <h3 style={{ fontSize: 15 }}>Varian &amp; Harga OTR</h3>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() =>
                      setEditingMoto({
                        ...editingMoto,
                        variants: [
                          ...editingMoto.variants,
                          { name: 'Varian Baru', price: editingMoto.otrPrice },
                        ],
                      })
                    }
                  >
                    <Plus size={14} /> Tambah Varian
                  </button>
                </div>
                <div className="admin-inline-list">
                  {editingMoto.variants.map((v, idx) => (
                    <div key={idx} className="admin-inline-row">
                      <input
                        className="input"
                        value={v.name}
                        onChange={(e) => {
                          const next = [...editingMoto.variants];
                          next[idx] = { ...next[idx], name: e.target.value };
                          setEditingMoto({ ...editingMoto, variants: next });
                        }}
                      />
                      <input
                        type="number"
                        className="input mono"
                        value={v.price}
                        onChange={(e) => {
                          const next = [...editingMoto.variants];
                          next[idx] = {
                            ...next[idx],
                            price: Number(e.target.value) || 0,
                          };
                          setEditingMoto({ ...editingMoto, variants: next });
                        }}
                      />
                      <button
                        type="button"
                        className="btn-icon"
                        disabled={editingMoto.variants.length <= 1}
                        onClick={() => {
                          const next = editingMoto.variants.filter((_, i) => i !== idx);
                          setEditingMoto({ ...editingMoto, variants: next });
                        }}
                      >
                        <Trash2 size={15} color="var(--crimson)" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 8,
                  }}
                >
                  <h3 style={{ fontSize: 15 }}>Pilihan Warna</h3>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() =>
                      setEditingMoto({
                        ...editingMoto,
                        colors: [
                          ...editingMoto.colors,
                          { name: 'Warna Baru', hex: '#B81427' },
                        ],
                      })
                    }
                  >
                    <Plus size={14} /> Tambah Warna
                  </button>
                </div>
                <div className="admin-inline-list">
                  {editingMoto.colors.map((c, idx) => (
                    <div key={idx} className="admin-color-row">
                      <input
                        type="color"
                        className="color-input"
                        value={c.hex}
                        onChange={(e) => {
                          const next = [...editingMoto.colors];
                          next[idx] = { ...next[idx], hex: e.target.value };
                          setEditingMoto({ ...editingMoto, colors: next });
                        }}
                      />
                      <input
                        className="input"
                        value={c.name}
                        onChange={(e) => {
                          const next = [...editingMoto.colors];
                          next[idx] = { ...next[idx], name: e.target.value };
                          setEditingMoto({ ...editingMoto, colors: next });
                        }}
                      />
                      <input
                        className="input mono"
                        value={c.hex}
                        onChange={(e) => {
                          const next = [...editingMoto.colors];
                          next[idx] = { ...next[idx], hex: e.target.value };
                          setEditingMoto({ ...editingMoto, colors: next });
                        }}
                      />
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => {
                          const next = editingMoto.colors.filter((_, i) => i !== idx);
                          setEditingMoto({ ...editingMoto, colors: next });
                        }}
                      >
                        <Trash2 size={15} color="var(--crimson)" />
                      </button>
                      <input
                        className="input mono"
                        style={{ gridColumn: '1 / -1', fontSize: 12, height: 34 }}
                        placeholder="URL foto khusus warna ini (opsional)"
                        value={c.image || ''}
                        onChange={(e) => {
                          const next = [...editingMoto.colors];
                          next[idx] = { ...next[idx], image: e.target.value };
                          setEditingMoto({ ...editingMoto, colors: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="field">
                <label className="field-label">Keunggulan Utama (1 baris = 1 poin)</label>
                <textarea
                  className="textarea"
                  value={editingMoto.highlights.join('\n')}
                  onChange={(e) =>
                    setEditingMoto({
                      ...editingMoto,
                      highlights: e.target.value.split('\n'),
                    })
                  }
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setEditingMoto(null)}
                >
                  Batal
                </button>
                <button type="button" className="btn btn-primary" onClick={saveMotorcycle}>
                  Simpan Perubahan Unit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PROMO MODAL */}
      {editingPromo && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel narrow" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: 20 }}>Edit Promo</h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setEditingPromo(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field">
                <label className="field-label">Judul Promo</label>
                <input
                  className="input"
                  value={editingPromo.title}
                  onChange={(e) =>
                    setEditingPromo({ ...editingPromo, title: e.target.value })
                  }
                />
              </div>
              <div className="field-grid">
                <div className="field">
                  <label className="field-label">Badge</label>
                  <input
                    className="input"
                    value={editingPromo.badge}
                    onChange={(e) =>
                      setEditingPromo({ ...editingPromo, badge: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Label Diskon</label>
                  <input
                    className="input"
                    value={editingPromo.discountLabel}
                    onChange={(e) =>
                      setEditingPromo({
                        ...editingPromo,
                        discountLabel: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Kode Promo</label>
                  <input
                    className="input mono"
                    value={editingPromo.promoCode}
                    onChange={(e) =>
                      setEditingPromo({
                        ...editingPromo,
                        promoCode: e.target.value.toUpperCase(),
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Berlaku Hingga (Teks Tampil)</label>
                  <input
                    className="input"
                    value={editingPromo.validUntil}
                    onChange={(e) =>
                      setEditingPromo({
                        ...editingPromo,
                        validUntil: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Tanggal Kedaluwarsa Otomatis</label>
                  <input
                    type="date"
                    className="input"
                    value={editingPromo.validUntilIso || ''}
                    onChange={(e) =>
                      setEditingPromo({
                        ...editingPromo,
                        validUntilIso: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <div className="field">
                <label className="field-label">Subjudul</label>
                <textarea
                  className="textarea"
                  value={editingPromo.subtitle}
                  onChange={(e) =>
                    setEditingPromo({ ...editingPromo, subtitle: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label className="field-label">Syarat &amp; Ketentuan</label>
                <textarea
                  className="textarea"
                  value={editingPromo.terms}
                  onChange={(e) =>
                    setEditingPromo({ ...editingPromo, terms: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label className="field-label">Hubungkan ke Model Motor (untuk Simulasi Kredit)</label>
                <select
                  className="select"
                  value={editingPromo.linkedSlug}
                  onChange={(e) =>
                    setEditingPromo({ ...editingPromo, linkedSlug: e.target.value })
                  }
                >
                  <option value="">-- Tanpa model khusus --</option>
                  {draft.motorcycles.map((m) => (
                    <option key={m.id} value={m.slug}>
                      {m.name} ({m.category})
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setEditingPromo(null)}
                >
                  Batal
                </button>
                <button type="button" className="btn btn-primary" onClick={savePromo}>
                  Simpan Promo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BRANCH MODAL */}
      {editingBranch && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel narrow" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: 20 }}>Edit Cabang Dealer</h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setEditingBranch(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field-grid">
                <div className="field">
                  <label className="field-label">Nama Cabang</label>
                  <input
                    className="input"
                    value={editingBranch.name}
                    onChange={(e) =>
                      setEditingBranch({ ...editingBranch, name: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Status / Peran</label>
                  <input
                    className="input"
                    value={editingBranch.role}
                    onChange={(e) =>
                      setEditingBranch({ ...editingBranch, role: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Kecamatan / Area</label>
                  <input
                    className="input"
                    value={editingBranch.district}
                    onChange={(e) =>
                      setEditingBranch({
                        ...editingBranch,
                        district: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Telepon</label>
                  <input
                    className="input"
                    value={editingBranch.phone}
                    onChange={(e) =>
                      setEditingBranch({ ...editingBranch, phone: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">WhatsApp Cabang (Opsional, awali 62)</label>
                  <input
                    className="input"
                    placeholder="Kosongkan untuk pakai WA Sales pusat"
                    value={editingBranch.whatsapp || ''}
                    onChange={(e) =>
                      setEditingBranch({ ...editingBranch, whatsapp: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="field">
                <label className="field-label">Alamat Lengkap</label>
                <input
                  className="input"
                  value={editingBranch.address}
                  onChange={(e) =>
                    setEditingBranch({ ...editingBranch, address: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label className="field-label">Jam Operasional</label>
                <input
                  className="input"
                  value={editingBranch.hours}
                  onChange={(e) =>
                    setEditingBranch({ ...editingBranch, hours: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label className="field-label">Layanan (pisahkan dengan koma)</label>
                <input
                  className="input"
                  value={editingBranch.services.join(', ')}
                  onChange={(e) =>
                    setEditingBranch({
                      ...editingBranch,
                      services: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </div>
              <div className="field">
                <label className="field-label">Kata Kunci Pencarian Google Maps</label>
                <input
                  className="input"
                  value={editingBranch.mapsQuery}
                  onChange={(e) =>
                    setEditingBranch({
                      ...editingBranch,
                      mapsQuery: e.target.value,
                    })
                  }
                />
              </div>
              <div className="field-grid">
                <div className="field">
                  <label className="field-label">Koordinat Peta X (Opsional, 0–720)</label>
                  <input
                    type="number"
                    min="0"
                    max="720"
                    className="input"
                    value={editingBranch.mapNode?.x ?? ''}
                    placeholder="Otomatis"
                    onChange={(e) =>
                      setEditingBranch({
                        ...editingBranch,
                        mapNode:
                          e.target.value === ''
                            ? undefined
                            : {
                                x: Number(e.target.value) || 0,
                                y: editingBranch.mapNode?.y ?? 200,
                              },
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Koordinat Peta Y (Opsional, 0–360)</label>
                  <input
                    type="number"
                    min="0"
                    max="360"
                    className="input"
                    value={editingBranch.mapNode?.y ?? ''}
                    placeholder="Otomatis"
                    onChange={(e) =>
                      setEditingBranch({
                        ...editingBranch,
                        mapNode:
                          e.target.value === ''
                            ? undefined
                            : {
                                x: editingBranch.mapNode?.x ?? 360,
                                y: Number(e.target.value) || 0,
                              },
                      })
                    }
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setEditingBranch(null)}
                >
                  Batal
                </button>
                <button type="button" className="btn btn-primary" onClick={saveBranch}>
                  Simpan Cabang
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REVIEW MODAL */}
      {editingReview && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel narrow" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: 20 }}>Edit Ulasan Pelanggan</h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setEditingReview(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field-grid">
                <div className="field">
                  <label className="field-label">Nama Pelanggan</label>
                  <input
                    className="input"
                    value={editingReview.authorName}
                    onChange={(e) =>
                      setEditingReview({
                        ...editingReview,
                        authorName: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Kecamatan</label>
                  <input
                    className="input"
                    value={editingReview.district}
                    onChange={(e) =>
                      setEditingReview({
                        ...editingReview,
                        district: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Unit Motor</label>
                  <input
                    className="input"
                    value={editingReview.motorcycleModel}
                    onChange={(e) =>
                      setEditingReview({
                        ...editingReview,
                        motorcycleModel: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Rating (1–5)</label>
                  <select
                    className="select"
                    value={editingReview.rating}
                    onChange={(e) =>
                      setEditingReview({
                        ...editingReview,
                        rating: Number(e.target.value),
                      })
                    }
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Bintang
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="field">
                <label className="field-label">Bulan / Tahun</label>
                <input
                  className="input"
                  value={editingReview.dateLabel}
                  onChange={(e) =>
                    setEditingReview({
                      ...editingReview,
                      dateLabel: e.target.value,
                    })
                  }
                />
              </div>
              <div className="field">
                <label className="field-label">Komentar</label>
                <textarea
                  className="textarea"
                  value={editingReview.comment}
                  onChange={(e) =>
                    setEditingReview({
                      ...editingReview,
                      comment: e.target.value,
                    })
                  }
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setEditingReview(null)}
                >
                  Batal
                </button>
                <button type="button" className="btn btn-primary" onClick={saveReview}>
                  Simpan Ulasan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
