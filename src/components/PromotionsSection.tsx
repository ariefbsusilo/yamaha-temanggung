import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { Promotion } from '../types';

interface PromotionsSectionProps {
  promotions: Promotion[];
  onUsePromo: (promo: Promotion) => void;
}

export default function PromotionsSection({
  promotions,
  onUsePromo,
}: PromotionsSectionProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  function handleCopyCode(code: string) {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    window.setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev));
    }, 1800);
  }

  return (
    <section id="promo" className="section section-compact">
      <div className="container">
        {promotions.length === 0 ? (
          <div className="finder-empty">
            <p>Belum ada promo aktif saat ini. Hubungi sales untuk penawaran terbaru di Temanggung.</p>
          </div>
        ) : (
          <div className="promo-ledger">
            {promotions.map((promo) => {
              const isCopied = copiedCode === promo.promoCode;
              return (
                <article key={promo.id} className="promo-ledger-row promo-ledger-v3 promo-ledger-boxed">
                  <div className="promo-ledger-figure tabular">
                    {promo.discountLabel}
                  </div>
                  <div className="promo-ledger-main">
                    <span className="promo-ledger-cat">{promo.badge}</span>
                    <h3>{promo.title}</h3>
                    <p>{promo.subtitle}</p>
                    <p className="promo-ledger-terms">{promo.terms}</p>
                    <div className="promo-ledger-meta-row">
                      <span className="promo-ledger-valid tabular">
                        Berlaku s/d {promo.validUntil}
                      </span>
                      <button
                        type="button"
                        className={`promo-copy-btn ${isCopied ? 'copied' : ''}`}
                        onClick={() => handleCopyCode(promo.promoCode)}
                        aria-label={`Salin kode promo ${promo.promoCode}`}
                      >
                        {isCopied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                        <span className="tabular">{isCopied ? 'Tersalin' : promo.promoCode}</span>
                      </button>
                    </div>
                  </div>
                  <div className="promo-ledger-cta">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onUsePromo(promo)}
                    >
                      Pakai di simulasi
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
