import { ArrowUpRight } from 'lucide-react';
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
        <div className="promo-grid promo-grid-light">
          {promotions.map((promo) => (
            <article key={promo.id} className="promo-card">
              <div className="promo-top">
                <span className="promo-tag">{promo.badge}</span>
                <span className="promo-discount">{promo.discountLabel}</span>
              </div>
              <h3 className="promo-title">{promo.title}</h3>
              <p className="promo-subtitle">{promo.subtitle}</p>
              <p className="promo-terms">
                {promo.terms} Berlaku s/d {promo.validUntil}.
              </p>
              <div className="promo-footer">
                <span className="promo-code">{promo.promoCode}</span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onUsePromo(promo)}
                >
                  Gunakan Promo
                  <ArrowUpRight size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
