import { useEffect, useMemo, useState } from 'react';
import { GitCompareArrows, MessageCircle, X } from 'lucide-react';
import AdminPage from './components/AdminPage';
import CatalogSection from './components/CatalogSection';
import CompareModal from './components/CompareModal';
import Footer from './components/Footer';
import HomePage from './components/HomePage';
import KreditPromoPage, { type KreditTab } from './components/KreditPromoPage';
import MobileBottomNav from './components/MobileBottomNav';
import MotorcycleModal from './components/MotorcycleModal';
import Navbar, { type NavRouteId } from './components/Navbar';
import ProfilePage, { type ProfileTab } from './components/ProfilePage';
import SavedModal from './components/SavedModal';
import ServiceSection from './components/ServiceSection';
import SparePartPage from './components/SparePartPage';
import TestRideModal from './components/TestRideModal';
import {
  addInquiry,
  buildWhatsAppUrl,
  clearInquiries,
  clearLocalDraft,
  fetchLiveDealerData,
  loadFavorites,
  loadInquiries,
  loadLocalDraft,
  saveFavorites,
  saveLocalDraft,
} from './lib/dataStore';
import type { DealerData, Motorcycle, Promotion, SavedInquiry } from './types';

type AppRoute =
  | { page: 'admin' }
  | { page: 'home' }
  | { page: 'motor' }
  | { page: 'sparepart' }
  | { page: 'servis' }
  | { page: 'kredit'; tab: KreditTab }
  | { page: 'profil'; tab: ProfileTab };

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
  if (segment === 'galeri') return { page: 'profil', tab: 'galeri' };
  if (segment === 'tim') return { page: 'profil', tab: 'tim' };
  if (segment === 'warisan') return { page: 'profil', tab: 'warisan' };
  if (segment === 'ulasan') return { page: 'profil', tab: 'ulasan' };
  if (segment === 'cabang' || segment === 'tentang' || segment === 'profil') {
    if (sub === 'galeri' || sub === 'tim' || sub === 'warisan' || sub === 'ulasan') {
      return { page: 'profil', tab: sub };
    }
    return { page: 'profil', tab: 'tentang' };
  }
  return { page: 'home' };
}

function navigateTo(hash: string) {
  if (window.location.hash === hash) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    window.location.hash = hash;
  }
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
  const [testRideMoto, setTestRideMoto] = useState<Motorcycle | null | undefined>(
    undefined
  );

  // Linked state for credit simulator
  const [creditMotoId, setCreditMotoId] = useState<string | undefined>(undefined);
  const [creditVariantName, setCreditVariantName] = useState<string | undefined>(
    undefined
  );
  const [creditPromoCode, setCreditPromoCode] = useState<string | undefined>(undefined);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const dealer = data?.settings.dealerName || 'Yamaha Sudirman Motor Temanggung';
    const titles: Record<AppRoute['page'], string> = {
      home: `${dealer} — Dealer Resmi 3S | Katalog Yamaha 2026`,
      motor: `Katalog Motor Yamaha 2026 | ${dealer}`,
      sparepart: `Spare Part & Oli Yamalube Asli | ${dealer}`,
      servis: `Servis Resmi, Garansi YACS 09059 & SKY | ${dealer}`,
      kredit: `Simulasi Kredit & Promo | ${dealer}`,
      profil: `Profil, Tim, Galeri & Cabang | ${dealer}`,
      admin: `Panel Admin Dealer | ${dealer}`,
    };
    document.title = titles[route.page];
  }, [route.page, data?.settings.dealerName]);

  async function loadInitialData() {
    setError(null);
    const localDraft = loadLocalDraft();
    if (localDraft) {
      setData(localDraft);
      setHasLocalDraft(true);
      return;
    }
    try {
      const live = await fetchLiveDealerData();
      setData(live);
      setHasLocalDraft(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal memuat data dealer Yamaha Temanggung.'
      );
    }
  }

  useEffect(() => {
    void loadInitialData();
  }, []);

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
    setFavorites((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      saveFavorites(next);
      return next;
    });
  }

  function handleToggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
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

  async function handleResetToLive() {
    clearLocalDraft();
    const live = await fetchLiveDealerData();
    setData(live);
    setHasLocalDraft(false);
  }

  if (error) {
    return (
      <div className="loading-screen" style={{ padding: 24, textAlign: 'center' }}>
        <h1 style={{ fontSize: 24 }}>Gagal Memuat Data Dealer</h1>
        <p style={{ color: '#9aa4b4', maxWidth: 420 }}>{error}</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => void loadInitialData()}
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <span style={{ fontSize: 13.5, color: '#9aa4b4' }}>
          Memuat Yamaha Sudirman Motor...
        </span>
      </div>
    );
  }

  if (route.page === 'admin') {
    return (
      <AdminPage
        data={data}
        hasLocalDraft={hasLocalDraft}
        onSaveDraft={handleSaveDraft}
        onResetToLive={handleResetToLive}
      />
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
    `Halo ${data.settings.dealerName}, saya ingin konsultasi harga OTR dan promo motor Yamaha 2026 terbaru di Temanggung.`
  );

  return (
    <>
      {hasLocalDraft && (
        <div className="draft-banner" role="status">
          <span>
            Anda sedang melihat <strong>draft pratinjau lokal</strong> dari Halaman Admin
            (belum dipublikasikan ke semua pengunjung).
          </span>
          <div className="draft-banner-actions">
            <a href="#/admin">Kembali ke Admin</a>
            <button type="button" onClick={() => void handleResetToLive()}>
              Lihat Versi Live
            </button>
          </div>
        </div>
      )}

      <Navbar
        settings={data.settings}
        activeRoute={activeNavRoute}
        favoritesCount={favorites.length}
        inquiriesCount={inquiries.length}
        onOpenFavorites={() => setSavedOpen(true)}
        onOpenTestRide={() => setTestRideMoto(null)}
      />

      <main className="page-main">
        {route.page === 'home' && (
          <HomePage
            settings={data.settings}
            motorcycles={data.motorcycles}
            promotions={data.promotions}
            branches={data.branches}
            team={data.team || []}
            heritage={data.heritage || []}
            reviews={data.reviews}
            onSelectMotorcycle={setSelectedMoto}
          />
        )}

        {route.page === 'motor' && (
          <>
            <section className="page-hero">
              <div className="container">
                <span className="eyebrow">Katalog Resmi 2026</span>
                <h1 className="page-hero-title">
                  {data.motorcycles.length} Unit Motor Yamaha
                </h1>
                <p className="page-hero-sub">
                  Lini resmi yamaha-motor.co.id di Sudirman Motor Temanggung — pilih
                  warna langsung, bandingkan unit, atau simulasikan kredit.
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
            onSaveInquiry={handleSaveInquiry}
          />
        )}

        {route.page === 'servis' && (
          <>
            <section className="page-hero">
              <div className="container">
                <span className="eyebrow">
                  After-Sales 3S Resmi · {data.settings.yacsCode || 'YACS 09059'}
                </span>
                <h1 className="page-hero-title">
                  Servis Resmi, Garansi &amp; SKY
                </h1>
                <p className="page-hero-sub">
                  Booking slot bengkel resmi tanpa antre lama, klaim garansi resmi, atau
                  panggil teknisi Service Kunjung Yamaha (SKY) ke rumah Anda.
                </p>
              </div>
            </section>

            <ServiceSection
              settings={data.settings}
              branches={data.branches}
              motorcycles={data.motorcycles}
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
            promotions={data.promotions}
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
            activeTab={route.tab}
            onChangeTab={(tab) => navigateTo(tab === 'tentang' ? '#/profil' : `#/profil/${tab}`)}
            settings={data.settings}
            branches={data.branches}
            gallery={data.gallery || []}
            team={data.team || []}
            heritage={data.heritage || []}
            reviews={data.reviews}
          />
        )}
      </main>

      <Footer settings={data.settings} />

      <MobileBottomNav activeRoute={activeNavRoute} />

      <a
        href={quickWaUrl}
        target="_blank"
        rel="noreferrer"
        className="wa-fab"
        aria-label="Konsultasi WhatsApp Sales Yamaha Temanggung"
      >
        <MessageCircle size={19} />
        <span>Chat Sales</span>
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
            <GitCompareArrows size={14} />
            Bandingkan ({compareIds.length})
          </button>
        </div>
      )}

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
    </>
  );
}
