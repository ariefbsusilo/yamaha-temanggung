import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, formatRupiah } from '../lib/dataStore';
import type { DealerSettings, Motorcycle } from '../types';

interface HeroProps {
  settings: DealerSettings;
  motorcycles: Motorcycle[];
  onSelectMotorcycle: (moto: Motorcycle) => void;
}

const SPOTLIGHT_IDS = ['nmax-turbo', 'aerox-alpha', 'grand-filano', 'r15'];

export default function Hero({
  settings,
  motorcycles,
  onSelectMotorcycle,
}: HeroProps) {
  const spotlight = useMemo(() => {
    const picked = SPOTLIGHT_IDS.map((id) =>
      motorcycles.find((m) => m.id === id)
    ).filter((m): m is Motorcycle => Boolean(m));
    return picked.length > 0 ? picked : motorcycles.slice(0, 4);
  }, [motorcycles]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [colorIdx, setColorIdx] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const activeMoto = spotlight[activeIdx] || spotlight[0];
  const heroColors = useMemo(
    () => (activeMoto?.colors || []).slice(0, 6),
    [activeMoto]
  );
  const activeColor = heroColors[colorIdx] || heroColors[0];
  const displayImage = activeColor?.image || activeMoto?.image || settings.heroImage;
  const portraitSrc = settings.heroPortraitImage || './images/dealer/showroom-display.webp';

  useEffect(() => {
    setColorIdx(0);
  }, [activeIdx]);

  const waUrl = buildWhatsAppUrl(
    settings.whatsappSales,
    `Halo ${settings.dealerName}, saya ingin tanya harga OTR, stok warna, atau servis motor Yamaha di Temanggung.`
  );

  function goPrev() {
    setActiveIdx((prev) => (prev - 1 + spotlight.length) % spotlight.length);
  }

  function goNext() {
    setActiveIdx((prev) => (prev + 1) % spotlight.length);
  }

  function handleTouchStart(e: React.TouchEvent<HTMLDivElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 42) return;
    if (delta < 0) goNext();
    else goPrev();
  }

  const indexLabel = `${String(activeIdx + 1).padStart(2, '0')} / ${String(spotlight.length).padStart(2, '0')}`;

  return (
    <section id="beranda" className="hero-v2">
      <div className="container hero-v2-grid">
        {/* Left — architectural editorial proposition */}
        <div className="hero-v2-copy">
          <p className="hero-v2-location">
            {settings.dealerName} · Temanggung Kota, Ngadirejo &amp; Kandangan
          </p>
          <h1 className="hero-v2-title">
            {settings.heroTitle || 'Beli, servis, dan spare part Yamaha di Temanggung.'}
          </h1>
          <p className="hero-v2-lead">
            {settings.heroDescription ||
              `Dealer resmi 3S dan bengkel garansi ${settings.yacsCode || 'YACS 09059'}. Cek harga, hitung cicilan, booking servis atau SKY, lalu langsung chat WhatsApp.`}
          </p>

          <div className="hero-v2-ctas">
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              id="hero-wa-cta"
              className="btn btn-primary btn-lg"
            >
              <MessageCircle size={17} aria-hidden="true" />
              Chat WhatsApp
            </a>
            <a
              href="#/kredit"
              id="hero-credit-cta"
              className="btn btn-outline-light btn-lg"
            >
              Hitung cicilan
            </a>
          </div>

          <dl className="hero-v2-facts">
            <div>
              <dt>Layanan resmi</dt>
              <dd>Sales, Servis &amp; Spare Part</dd>
            </div>
            {settings.yacsCode && (
              <div>
                <dt>Bengkel garansi</dt>
                <dd className="tabular">{settings.yacsCode}</dd>
              </div>
            )}
          </dl>
        </div>

        {/* Right — clean unboxed showroom portrait paired with studio motorcycle plinth */}
        <div className="hero-v2-visuals">
          <figure className="hero-v2-portrait">
            <img
              src={portraitSrc}
              alt={`Area showroom resmi ${settings.dealerName} Temanggung`}
              width={600}
              height={750}
              fetchPriority="high"
            />
            <figcaption>Showroom Jl. Jend. Sudirman No.&nbsp;65</figcaption>
          </figure>

          {activeMoto && (
            <div
              className="hero-v2-unit"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div className="hero-v2-unit-top">
                <span className="hero-v2-unit-cat">
                  {activeMoto.category} · {activeMoto.engineCc}
                </span>
                <div className="hero-v2-pager">
                  <span className="hero-v2-count tabular" aria-hidden="true">
                    {indexLabel}
                  </span>
                  <button
                    type="button"
                    className="hero-v2-arrow"
                    aria-label="Unit unggulan sebelumnya"
                    onClick={goPrev}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="hero-v2-arrow"
                    aria-label="Unit unggulan berikutnya"
                    onClick={goNext}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              <div className="hero-v2-progress-track" aria-hidden="true">
                <span
                  className="hero-v2-progress-fill"
                  style={{ width: `${((activeIdx + 1) / spotlight.length) * 100}%` }}
                />
              </div>

              <button
                type="button"
                className="hero-v2-bike-btn"
                onClick={() => onSelectMotorcycle(activeMoto)}
                aria-label={`Lihat spesifikasi Yamaha ${activeMoto.name}`}
              >
                <img
                  key={displayImage}
                  src={displayImage}
                  alt={`Yamaha ${activeMoto.name}${activeColor ? ` warna ${activeColor.name}` : ''}`}
                  width={520}
                  height={360}
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (img.src !== activeMoto.image) img.src = activeMoto.image;
                  }}
                />
                <span className="hero-v2-floor-shadow" aria-hidden="true" />
              </button>

              <div className="hero-v2-unit-info">
                <div>
                  <h2 className="hero-v2-unit-name">{activeMoto.name}</h2>
                  <p className="hero-v2-unit-price tabular">
                    {activeMoto.priceLabel || 'Mulai'} {formatRupiah(activeMoto.otrPrice)}
                  </p>
                </div>
                <button
                  type="button"
                  className="hero-v2-detail-link"
                  onClick={() => onSelectMotorcycle(activeMoto)}
                >
                  Detail
                </button>
              </div>

              {heroColors.length > 0 && (
                <div className="hero-v2-colors">
                  <div
                    className="swatches"
                    role="group"
                    aria-label={`Pilih warna ${activeMoto.name}`}
                  >
                    {heroColors.map((col, idx) => (
                      <button
                        key={`${activeMoto.id}-${col.name}-${idx}`}
                        type="button"
                        className={`swatch ${idx === colorIdx ? 'active' : ''}`}
                        style={{ backgroundColor: col.hex }}
                        title={col.name}
                        aria-label={col.name}
                        aria-pressed={idx === colorIdx}
                        onClick={() => setColorIdx(idx)}
                      />
                    ))}
                  </div>
                  <span className="hero-v2-color-label">{activeColor?.name}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
