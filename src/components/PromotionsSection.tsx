import type { Promotion } from '../types';

interface PromotionsSectionProps {
  promotions: Promotion[];
  onUsePromo: (promo: Promotion) => void;
}

export default function PromotionsSection({
  promotions,
  onUsePromo,
}: PromotionsSectionProps) {
  return (
    <section id="promo" className="section section-compact">
      <div className="container">
        {promotions.length === 0 ? (
          <div className="finder-empty">
            <p>Belum ada promo aktif saat ini. Hubungi sales untuk penawaran terbaru di Temanggung.</p>
          </div>
        ) : (
          <div className="promo-ledger">
            {promotions.map((promo) => (
              <article key={promo.id} className="promo-ledger-row promo-ledger-boxed">
                <div className="promo-ledger-main">
                  <span className="promo-ledger-cat">{promo.badge}</span>
                  <h3>{promo.title}</h3>
                  <p>{promo.subtitle}</p>
                  <p className="promo-ledger-terms">{promo.terms}</p>
                  <span className="promo-ledger-meta tabular">
                    {promo.discountLabel} · Kode {promo.promoCode} · s/d {promo.validUntil}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onUsePromo(promo)}
                >
                  Pakai di simulasi
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
