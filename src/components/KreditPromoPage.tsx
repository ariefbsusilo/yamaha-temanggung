import CreditCalculator from './CreditCalculator';
import PromotionsSection from './PromotionsSection';
import type {
  DealerSettings,
  Motorcycle,
  Promotion,
  SavedInquiry,
} from '../types';

export type KreditTab = 'simulasi' | 'promo';

interface KreditPromoPageProps {
  activeTab: KreditTab;
  onChangeTab: (tab: KreditTab) => void;
  motorcycles: Motorcycle[];
  promotions: Promotion[];
  settings: DealerSettings;
  selectedMotoId?: string;
  selectedVariantName?: string;
  promoCode?: string;
  onUsePromo: (promo: Promotion) => void;
  onSaveInquiry: (inquiry: SavedInquiry) => void;
}

export default function KreditPromoPage({
  activeTab,
  onChangeTab,
  motorcycles,
  promotions,
  settings,
  selectedMotoId,
  selectedVariantName,
  promoCode,
  onUsePromo,
  onSaveInquiry,
}: KreditPromoPageProps) {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1 className="page-hero-title">Simulasi kredit &amp; promo</h1>
          <p className="page-hero-sub">
            Hitung estimasi DP dan cicilan per bulan, lalu lanjutkan konsultasi resmi ke
            WhatsApp sales.
          </p>

          <div
            className="page-hero-tabs"
            role="tablist"
            aria-label="Pilih tab kredit atau promo"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'simulasi'}
              className={`hero-pill-tab ${activeTab === 'simulasi' ? 'active' : ''}`}
              onClick={() => onChangeTab('simulasi')}
            >
              Simulasi cicilan
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'promo'}
              className={`hero-pill-tab ${activeTab === 'promo' ? 'active' : ''}`}
              onClick={() => onChangeTab('promo')}
            >
              Promo aktif{promotions.length > 0 ? ` (${promotions.length})` : ''}
            </button>
          </div>
        </div>
      </section>

      {activeTab === 'simulasi' ? (
        <CreditCalculator
          motorcycles={motorcycles}
          settings={settings}
          selectedMotoId={selectedMotoId}
          selectedVariantName={selectedVariantName}
          promoCode={promoCode}
          onSaveInquiry={onSaveInquiry}
        />
      ) : (
        <PromotionsSection
          promotions={promotions}
          onUsePromo={(promo) => {
            onUsePromo(promo);
            onChangeTab('simulasi');
          }}
        />
      )}
    </>
  );
}
