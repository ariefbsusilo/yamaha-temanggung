import { useEffect, useMemo, useState } from 'react';
import { GitCompareArrows, MessageCircle, X } from 'lucide-react';
import AboutDealerSection from './components/AboutDealerSection';
import AdminPage from './components/AdminPage';
import BranchesSection from './components/BranchesSection';
import CatalogSection from './components/CatalogSection';
import CompareModal from './components/CompareModal';
import CreditCalculator from './components/CreditCalculator';
import Footer from './components/Footer';
import HeritageSection from './components/HeritageSection';
import Hero from './components/Hero';
import MotorcycleModal from './components/MotorcycleModal';
import Navbar from './components/Navbar';
import PromotionsSection from './components/PromotionsSection';
import ReviewsSection from './components/ReviewsSection';
import SavedModal from './components/SavedModal';
import ServiceSection from './components/ServiceSection';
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

function isAdminHash(hash: string): boolean {
  return hash.startsWith('#/admin');
}

export default function App() {
  const [data, setData] = useState<DealerData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasLocalDraft, setHasLocalDraft] = useState(false);
  const [adminView, setAdminView] = useState(() => isAdminHash(window.location.hash));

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
      setAdminView(isAdminHash(window.location.hash));
      if (isAdminHash(window.location.hash)) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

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
    setTimeout(() => {
      document.getElementById('kredit')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  }

  function handleUsePromo(promo: Promotion) {
    setCreditPromoCode(promo.promoCode);
    const linked = data?.motorcycles.find((m) => m.slug === promo.linkedSlug);
    if (linked) {
      setCreditMotoId(linked.id);
      setCreditVariantName(linked.variants[0]?.name || linked.name);
    }
    document.getElementById('kredit')?.scrollIntoView({ behavior: 'smooth' });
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
          Memuat katalog Yamaha Sudirman Motor...
        </span>
      </div>
    );
  }

  if (adminView) {
    return (
      <AdminPage
        data={data}
        hasLocalDraft={hasLocalDraft}
        onSaveDraft={handleSaveDraft}
        onResetToLive={handleResetToLive}
      />
    );
  }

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
        favoritesCount={favorites.length}
        inquiriesCount={inquiries.length}
        onOpenFavorites={() => setSavedOpen(true)}
        onOpenTestRide={() => setTestRideMoto(null)}
      />

      <main>
        <Hero
          settings={data.settings}
          motorcycles={data.motorcycles}
          onSelectMotorcycle={setSelectedMoto}
        />

        <CatalogSection
          motorcycles={data.motorcycles}
          favorites={favorites}
          compareIds={compareIds}
          defaultLeasing={defaultLeasing}
          onToggleFavorite={handleToggleFavorite}
          onToggleCompare={handleToggleCompare}
          onSelectMotorcycle={setSelectedMoto}
          onSimulateCredit={handleSimulateCredit}
        />

        <CreditCalculator
          motorcycles={data.motorcycles}
          settings={data.settings}
          selectedMotoId={creditMotoId}
          selectedVariantName={creditVariantName}
          promoCode={creditPromoCode}
          onSaveInquiry={handleSaveInquiry}
        />

        <PromotionsSection
          promotions={data.promotions}
          onUsePromo={handleUsePromo}
        />

        <AboutDealerSection
          settings={data.settings}
          gallery={data.gallery || []}
          team={data.team || []}
        />

        <ServiceSection
          settings={data.settings}
          branches={data.branches}
          motorcycles={data.motorcycles}
          onSaveInquiry={handleSaveInquiry}
        />

        <HeritageSection heritage={data.heritage || []} />

        <ReviewsSection reviews={data.reviews} />

        <BranchesSection branches={data.branches} />
      </main>

      <Footer settings={data.settings} />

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
