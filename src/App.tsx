import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { GitCompareArrows, MessageCircle, X } from 'lucide-react';
import Footer from './components/Footer';
import HomePage from './components/HomePage';
import MobileBottomNav from './components/MobileBottomNav';
import Navbar, { type NavRouteId } from './components/Navbar';
import Toast, { type ToastNotice } from './components/Toast';
import type { KreditTab } from './components/KreditPromoPage';
import type { ProfileSectionId } from './components/ProfilePage';
import {
  addInquiry,
  buildWhatsAppUrl,
  clearInquiries,
  clearLocalDraft,
  fetchLiveDealerData,
  getActivePromotions,
  loadFavorites,
  loadInquiries,
  loadLocalDraft,
  saveFavorites,
  saveLocalDraft,
} from './lib/dataStore';
import type { DealerData, Motorcycle, Promotion, SavedInquiry } from './types';

// Code-split heavy secondary routes & Admin CMS for fast mobile Lighthouse scores
const AdminPage = lazy(() => import('./components/AdminPage'));
const CatalogSection = lazy(() => import('./components/CatalogSection'));
const CompareModal = lazy(() => import('./components/CompareModal'));
const KreditPromoPage = lazy(() => import('./components/KreditPromoPage'));
const MotorMatcherModal = lazy(() => import('./components/MotorMatcherModal'));
const MotorcycleModal = lazy(() => import('./components/MotorcycleModal'));
const ProfilePage = lazy(() => import('./components/ProfilePage'));
const SavedModal = lazy(() => import('./components/SavedModal'));
const SearchPalette = lazy(() => import('./components/SearchPalette'));
const ServiceSection = lazy(() => import('./components/ServiceSection'));
const SparePartPage = lazy(() => import('./components/SparePartPage'));
const TestRideModal = lazy(() => import('./components/TestRideModal'));

type AppRoute =
  | { page: 'admin' }
  | { page: 'home' }
  | { page: 'motor' }
  | { page: 'sparepart' }
  | { page: 'servis' }
  | { page: 'kredit'; tab: KreditTab }
  | { page: 'profil'; section?: ProfileSectionId };

function parseRoute(rawHash: string): AppRoute {
  const clean = rawHash.replace(/^#\/?/, '').split('?')[0].toLowerCase().trim();
  const [segment, sub] = clean.split('/');

  if (segment === 'admin') return { page: 'admin' };
  if (segment === 'motor' || segment === 'katalog' || segment === 'produk') {
    return { page: 'motor' };
  }
  if (segment === 'sparepart' || segment === 'spare-part' || segment === 'part') {
    return { page: 'sparepart' };
  }
  if (segment === 'servis' || segment === 'bengkel') {
    return { page: 'servis' };
  }
  if (segment === 'promo') return { page: 'kredit', tab: 'promo' };
  if (segment === 'kredit') {
    return { page: 'kredit', tab: sub === 'promo' ? 'promo' : 'simulasi' };
  }
  if (segment === 'galeri') return { page: 'profil', section: 'galeri' };
  if (segment === 'tim') return { page: 'profil', section: 'tim' };
  if (segment === 'cabang') return { page: 'profil', section: 'cabang' };
  if (segment === 'sertifikasi') return { page: 'profil', section: 'sertifikasi' };
  if (segment === 'warisan') return { page: 'profil', section: 'warisan' };
  if (segment === 'armada') return { page: 'profil', section: 'armada' };
  if (segment === 'ulasan') return { page: 'profil', section: 'ulasan' };
  if (segment === 'tentang' || segment === 'profil') {
    const validSubs: ProfileSectionId[] = [
      'tentang',
      'galeri',
      'tim',
      'cabang',
      'sertifikasi',
      'warisan',
      'armada',
      'ulasan',
    ];
    if (sub && validSubs.includes(sub as ProfileSectionId)) {
      return { page: 'profil', section: sub as ProfileSectionId };
    }
    return { page: 'profil', section: 'tentang' };
  }
  return { page: 'home' };
}

function navigateTo(hash: string) {
  if (window.location.hash === hash) {
    window.scrollTo({ top: 0, behavior: 'auto' });
  } else {
    window.location.hash = hash;
  }
}

function injectLocalSeoJsonLd(data: DealerData) {
  const existing = document.getElementById('yamaha-dealer-jsonld');
  if (existing) existing.remove();

  const graph = data.branches.map((branch) => {
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      branch.mapsQuery
    )}`;
    return {
      '@type': 'MotorcycleDealer',
      '@id': `${window.location.origin}${window.location.pathname}#${branch.id}`,
      name: branch.name,
      description: `${branch.role} — ${data.settings.dealerName}. Layanan: ${branch.services.join(', ')}.`,
      telephone: branch.phone,
      email: data.settings.email,
      address: {
        '@type': 'PostalAddress',
        streetAddress: branch.address,
        addressLocality: branch.district,
        addressRegion: 'Jawa Tengah',
        addressCountry: 'ID',
      },
      openingHours: branch.hours,
      areaServed: 'Kabupaten Temanggung, Jawa Tengah',
      hasMap: mapsUrl,
    };
  });

  const script = document.createElement('script');
  script.id = 'yamaha-dealer-jsonld';
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  });
  document.head.appendChild(script);
}

function PageFallback() {
  return (
    <div className="page-fallback" role="status">
      <div className="spinner" />
      <span>Memuat halaman...</span>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState<DealerData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasLocalDraft, setHasLocalDraft] = useState(false);
  const [route, setRoute] = useState<AppRoute>(() => parseRoute(window.location.hash));

  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [inquiries, setInquiries] = useState<SavedInquiry[]>(() => loadInquiries());
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const [selectedMoto, setSelectedMoto] = useState<Motorcycle | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [matcherOpen, setMatcherOpen] = useState(false);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [testRideMoto, setTestRideMoto] = useState<Motorcycle | null | undefined>(
    undefined
  );

  const [creditMotoId, setCreditMotoId] = useState<string | undefined>(undefined);
  const [creditVariantName, setCreditVariantName] = useState<string | undefined>(
    undefined
  );
  const [creditPromoCode, setCreditPromoCode] = useState<string | undefined>(undefined);

  function showToast(message: string, actionLabel?: string, onAction?: () => void) {
    const id = Date.now();
    setToast({ id, message, actionLabel, onAction });
    window.setTimeout(() => {
      setToast((curr) => (curr && curr.id === id ? null : curr));
    }, 3200);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === '/' && !isTyping && route.page !== 'admin') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [route.page]);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseRoute(window.location.hash);
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => void;
      };
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const applyRoute = () => {
        setRoute(next);
        if (next.page !== 'profil' || !next.section || next.section === 'tentang') {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      };
      if (doc.startViewTransition && !prefersReduced) {
        doc.startViewTransition(applyRoute);
      } else {
        applyRoute();
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const dealer = data?.settings.dealerName || 'Yamaha Sudirman Motor Temanggung';
    const titles: Record<AppRoute['page'], string> = {
      home: `${dealer} — Dealer Resmi 3S Temanggung`,
      motor: `Katalog Motor Yamaha | ${dealer}`,
      sparepart: `Spare Part & Oli Yamalube Asli | ${dealer}`,
      servis: `Servis Resmi, Garansi & SKY | ${dealer}`,
      kredit: `Simulasi Kredit & Promo | ${dealer}`,
      profil: `Profil, Tim, Fasilitas & Cabang | ${dealer}`,
      admin: `Panel Admin Dealer | ${dealer}`,
    };
    document.title = titles[route.page];
  }, [route.page, data?.settings.dealerName]);

  useEffect(() => {
    if (data) injectLocalSeoJsonLd(data);
  }, [data]);

  async function loadInitialData() {
    setError(null);
    const localDraft = loadLocalDraft();
    if (localDraft) {
      setData(localDraft);
      setHasLocalDraft(true);
      return;
    }
    try {
      const staticData = await fetchLiveDealerData();
      setData(staticData);
      setHasLocalDraft(false);
      // Lazy background overlay from Firestore (1-read contentVersion check, zero LCP block)
      const syncCloud = () => {
        void import('./lib/firebaseClient')
          .then(({ loadLiveCatalogFromFirestore }) =>
            loadLiveCatalogFromFirestore(staticData)
          )
          .then((res) => {
            if (res.source === 'firestore') {
              setData(res.data);
            }
          })
          .catch(() => {
            // Keep static dealer-data.json silently on offline/transient read error
          });
      };
      if (route.page === 'admin') {
        syncCloud();
      } else {
        window.setTimeout(syncCloud, 450);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal memuat data dealer Yamaha Temanggung.'
      );
    }
  }

  useEffect(() => {
    void loadInitialData();
  }, []);

  const activePromotions = useMemo(
    () => (data ? getActivePromotions(data.promotions) : []),
    [data]
  );

  const compareMotorcycles = useMemo(
    () =>
      data ? data.motorcycles.filter((m) => compareIds.includes(m.id)) : [],
    [data, compareIds]
  );

  const favoriteMotorcycles = useMemo(
    () =>
      data ? data.motorcycles.filter((m) => favorites.includes(m.id)) : [],
    [data, favorites]
  );

  function handleToggleFavorite(id: string) {
    const motoName = data?.motorcycles.find((m) => m.id === id)?.name || 'Unit';
    setFavorites((prev) => {
      const removing = prev.includes(id);
      const next = removing ? prev.filter((x) => x !== id) : [...prev, id];
      saveFavorites(next);
      showToast(
        removing ? `${motoName} dihapus dari favorit` : `${motoName} disimpan ke favorit`,
        removing ? undefined : 'Lihat',
        removing ? undefined : () => setSavedOpen(true)
      );
      return next;
    });
  }

  function handleToggleCompare(id: string) {
    const motoName = data?.motorcycles.find((m) => m.id === id)?.name || 'Unit';
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        showToast(`${motoName} dikeluarkan dari perbandingan`);
        return prev.filter((x) => x !== id);
      }
      const next = prev.length >= 3 ? [...prev.slice(1), id] : [...prev, id];
      showToast(
        `${motoName} siap dibandingkan (${next.length}/3)`,
        'Bandingkan',
        () => setCompareOpen(true)
      );
      return next;
    });
  }

  function handleSaveInquiry(inquiry: SavedInquiry) {
    setInquiries(addInquiry(inquiry));
  }

  function handleClearInquiries() {
    clearInquiries();
    setInquiries([]);
  }

  function handleSimulateCredit(moto: Motorcycle, variantName?: string) {
    setCreditMotoId(moto.id);
    setCreditVariantName(variantName || moto.variants[0]?.name || moto.name);
    setSelectedMoto(null);
    setCompareOpen(false);
    navigateTo('#/kredit');
  }

  function handleUsePromo(promo: Promotion) {
    setCreditPromoCode(promo.promoCode);
    const linked = data?.motorcycles.find((m) => m.slug === promo.linkedSlug);
    if (linked) {
      setCreditMotoId(linked.id);
      setCreditVariantName(linked.variants[0]?.name || linked.name);
    }
    navigateTo('#/kredit');
  }

  function handleSaveDraft(nextData: DealerData) {
    saveLocalDraft(nextData);
    setData(nextData);
    setHasLocalDraft(true);
  }

  function handlePublishedLive(nextData: DealerData) {
    clearLocalDraft();
    setData(nextData);
    setHasLocalDraft(false);
  }

  async function handleResetToLive() {
    clearLocalDraft();
    const staticData = await fetchLiveDealerData();
    try {
      const { clearCatalogCache, loadLiveCatalogFromFirestore } = await import(
        './lib/firebaseClient'
      );
      clearCatalogCache();
      const res = await loadLiveCatalogFromFirestore(staticData);
      setData(res.data);
    } catch {
      setData(staticData);
    }
    setHasLocalDraft(false);
  }

  if (error) {
    return (
      <div className="loading-screen" style={{ padding: 24, textAlign: 'center' }}>
        <h1 style={{ fontSize: 24 }}>Gagal memuat data dealer</h1>
        <p style={{ color: '#b9bec4', maxWidth: 420 }}>{error}</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => void loadInitialData()}
        >
          Coba lagi
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <span style={{ fontSize: 14, color: '#b9bec4' }}>
          Memuat Yamaha Sudirman Motor...
        </span>
      </div>
    );
  }

  if (route.page === 'admin') {
    return (
      <Suspense fallback={<PageFallback />}>
        <AdminPage
          data={data}
          hasLocalDraft={hasLocalDraft}
          onSaveDraft={handleSaveDraft}
          onPublishedLive={handlePublishedLive}
          onResetToLive={handleResetToLive}
        />
      </Suspense>
    );
  }

  const activeNavRoute: NavRouteId = route.page;

  const defaultLeasing = data.settings.leasingPartners[0] || {
    id: 'baf',
    name: 'BAF Finance',
    flatRateMonthly: 0.0175,
  };

  const quickWaUrl = buildWhatsAppUrl(
    data.settings.whatsappSales,
    `Halo ${data.settings.dealerName}, saya ingin konsultasi harga OTR, cicilan, atau servis motor Yamaha di Temanggung.`
  );

  return (
    <>
      <a href="#main-content" className="skip-link">
        Loncat ke konten utama
      </a>

      {hasLocalDraft && (
        <div className="draft-banner" role="status">
          <span>
            Anda sedang melihat <strong>draft pratinjau lokal</strong> dari Halaman Admin
            (belum dipublikasikan ke semua pengunjung).
          </span>
          <div className="draft-banner-actions">
            <a href="#/admin">Kembali ke Admin</a>
            <button type="button" onClick={() => void handleResetToLive()}>
              Lihat versi live
            </button>
          </div>
        </div>
      )}

      <Navbar
        settings={data.settings}
        activeRoute={activeNavRoute}
        favoritesCount={favorites.length}
        inquiriesCount={inquiries.length}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenFavorites={() => setSavedOpen(true)}
        onOpenTestRide={() => setTestRideMoto(null)}
      />

      <main id="main-content" className="page-main">
        <Suspense fallback={<PageFallback />}>
          {route.page === 'home' && (
            <HomePage
              settings={data.settings}
              motorcycles={data.motorcycles}
              promotions={data.promotions}
              branches={data.branches}
              reviews={data.reviews}
              defaultLeasing={defaultLeasing}
              onSelectMotorcycle={setSelectedMoto}
              onUsePromo={handleUsePromo}
              onSimulateCredit={handleSimulateCredit}
              onOpenMatcher={() => setMatcherOpen(true)}
              onNotify={(msg) => showToast(msg)}
            />
          )}

          {route.page === 'motor' && (
            <>
              <section className="page-hero">
                <div className="container">
                  <h1 className="page-hero-title">
                    Katalog {data.motorcycles.length} unit Yamaha
                  </h1>
                  <p className="page-hero-sub">
                    Pilih kategori, ganti warna unit, bandingkan spesifikasi, atau lanjut
                    ke simulasi cicilan.
                  </p>
                </div>
              </section>

              <CatalogSection
                motorcycles={data.motorcycles}
                favorites={favorites}
                compareIds={compareIds}
                defaultLeasing={defaultLeasing}
                hideHeader
                onToggleFavorite={handleToggleFavorite}
                onToggleCompare={handleToggleCompare}
                onSelectMotorcycle={setSelectedMoto}
                onSimulateCredit={handleSimulateCredit}
              />
            </>
          )}

          {route.page === 'sparepart' && (
            <SparePartPage
              settings={data.settings}
              branches={data.branches}
              motorcycles={data.motorcycles}
              spareParts={data.spareParts}
              onSaveInquiry={handleSaveInquiry}
            />
          )}

          {route.page === 'servis' && (
            <>
              <section className="page-hero">
                <div className="container">
                  <h1 className="page-hero-title">
                    Servis resmi, garansi &amp; SKY
                  </h1>
                  <p className="page-hero-sub">
                    Booking jadwal bengkel {data.settings.yacsCode || 'YACS 09059'}, klaim
                    garansi resmi, atau panggil layanan kunjung SKY di Temanggung.
                  </p>
                </div>
              </section>

              <ServiceSection
                settings={data.settings}
                branches={data.branches}
                motorcycles={data.motorcycles}
                serviceConfig={data.serviceConfig}
                hideHeader
                onSaveInquiry={handleSaveInquiry}
              />
            </>
          )}

          {route.page === 'kredit' && (
            <KreditPromoPage
              activeTab={route.tab}
              onChangeTab={(tab) => navigateTo(tab === 'promo' ? '#/kredit/promo' : '#/kredit')}
              motorcycles={data.motorcycles}
              promotions={activePromotions}
              settings={data.settings}
              selectedMotoId={creditMotoId}
              selectedVariantName={creditVariantName}
              promoCode={creditPromoCode}
              onUsePromo={handleUsePromo}
              onSaveInquiry={handleSaveInquiry}
            />
          )}

          {route.page === 'profil' && (
            <ProfilePage
              scrollTarget={route.section}
              settings={data.settings}
              branches={data.branches}
              gallery={data.gallery || []}
              team={data.team || []}
              heritage={data.heritage || []}
              reviews={data.reviews}
            />
          )}
        </Suspense>
      </main>

      <Footer settings={data.settings} />

      <MobileBottomNav activeRoute={activeNavRoute} />

      {/* On home mobile, Hero already has primary WhatsApp CTA; hide redundant bulky label */}
      <a
        href={quickWaUrl}
        target="_blank"
        rel="noreferrer"
        className={`wa-fab ${route.page === 'home' ? 'wa-fab-compact-mobile' : ''}`}
        aria-label="Chat WhatsApp sales Yamaha Sudirman Motor"
      >
        <MessageCircle size={19} aria-hidden="true" />
        <span>WhatsApp</span>
      </a>

      {compareIds.length > 0 && (
        <div className="compare-bar" role="region" aria-label="Bar perbandingan unit">
          <div className="compare-bar-chips">
            {compareMotorcycles.map((m) => (
              <span key={m.id} className="compare-chip">
                {m.name}
                <button
                  type="button"
                  aria-label={`Hapus ${m.name}`}
                  onClick={() => handleToggleCompare(m.id)}
                >
                  <X size={13} />
                </button>
              </span>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setCompareOpen(true)}
          >
            <GitCompareArrows size={14} aria-hidden="true" />
            Bandingkan ({compareIds.length})
          </button>
        </div>
      )}

      <Suspense fallback={null}>
        {selectedMoto && (
          <MotorcycleModal
            motorcycle={selectedMoto}
            settings={data.settings}
            defaultLeasing={defaultLeasing}
            onClose={() => setSelectedMoto(null)}
            onSimulateCredit={handleSimulateCredit}
            onBookTestRide={(m) => setTestRideMoto(m)}
          />
        )}

        {compareOpen && compareMotorcycles.length > 0 && (
          <CompareModal
            motorcycles={compareMotorcycles}
            onClose={() => setCompareOpen(false)}
            onRemove={handleToggleCompare}
            onSimulateCredit={handleSimulateCredit}
          />
        )}

        {testRideMoto !== undefined && (
          <TestRideModal
            motorcycles={data.motorcycles}
            branches={data.branches}
            settings={data.settings}
            defaultMotorcycle={testRideMoto}
            onClose={() => setTestRideMoto(undefined)}
            onSaveInquiry={handleSaveInquiry}
          />
        )}

        {savedOpen && (
          <SavedModal
            favoriteMotorcycles={favoriteMotorcycles}
            inquiries={inquiries}
            onClose={() => setSavedOpen(false)}
            onRemoveFavorite={handleToggleFavorite}
            onSelectMotorcycle={setSelectedMoto}
            onClearInquiries={handleClearInquiries}
          />
        )}

        {searchOpen && (
          <SearchPalette
            motorcycles={data.motorcycles}
            branches={data.branches}
            promotions={data.promotions}
            defaultLeasing={defaultLeasing}
            onClose={() => setSearchOpen(false)}
            onSelectMotorcycle={setSelectedMoto}
            onUsePromo={handleUsePromo}
            onOpenTestRide={() => setTestRideMoto(null)}
            onNavigate={navigateTo}
          />
        )}

        {matcherOpen && (
          <MotorMatcherModal
            motorcycles={data.motorcycles}
            settings={data.settings}
            defaultLeasing={defaultLeasing}
            onClose={() => setMatcherOpen(false)}
            onSelectMotorcycle={setSelectedMoto}
            onSimulateCredit={handleSimulateCredit}
          />
        )}
      </Suspense>

      <Toast notice={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
