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
          <span className="eyebrow">Pembiayaan &amp; Penawaran Resmi</span>
          <h1 className="page-hero-title">Kredit &amp; Promo Temanggung</h1>
          <p className="page-hero-sub">
            Hitung estimasi DP dan cicilan bulanan secara transparan, atau gunakan kode
            promo aktif bulan ini.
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
              Simulasi Kredit
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'promo'}
              className={`hero-pill-tab ${activeTab === 'promo' ? 'active' : ''}`}
              onClick={() => onChangeTab('promo')}
            >
              Promo Bulan Ini ({promotions.length})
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
