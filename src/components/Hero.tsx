import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type TouchEvent } from 'react';
import { ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, calculateMonthlyInstallment, formatRupiah } from '../lib/dataStore';
import type { DealerSettings, LeasingPartner, Motorcycle } from '../types';

interface HeroProps {
  settings: DealerSettings;
  motorcycles: Motorcycle[];
  defaultLeasing: LeasingPartner;
  onSelectMotorcycle: (moto: Motorcycle) => void;
  onSimulateCredit: (moto: Motorcycle) => void;
}

const SPOTLIGHT_IDS = ['nmax-turbo', 'aerox-alpha', 'grand-filano', 'r15'];
const AUTOPLAY_MS = 6500;

export default function Hero({
  settings,
  motorcycles,
  defaultLeasing,
  onSelectMotorcycle,
  onSimulateCredit,
}: HeroProps) {
  const spotlight = useMemo(() => {
    const picked = SPOTLIGHT_IDS.map((id) =>
      motorcycles.find((m) => m.id === id)
    ).filter((m): m is Motorcycle => Boolean(m));
    return picked.length > 0 ? picked : motorcycles.slice(0, 4);
  }, [motorcycles]);

  const portraitScenes = useMemo(
    () => [
      {
        src: settings.heroPortraitImage || './images/dealer/showroom-display.webp',
        label: 'Showroom',
        caption: 'Showroom Jl. Jend. Sudirman No.\u00A065',
        alt: `Area showroom resmi ${settings.dealerName} Temanggung`,
      },
      {
        src: settings.workshopImage || './images/dealer/bengkel-pit.webp',
        label: 'Bengkel',
        caption: 'Pit servis resmi & mekanik berseragam',
        alt: `Area bengkel resmi ${settings.dealerName} Temanggung`,
      },
      {
        src: './images/dealer/counter-servis-yacs.webp',
        label: settings.yacsCode || 'Garansi',
        caption: settings.yacsCode
          ? `Layanan garansi ${settings.yacsCode}`
          : 'Counter layanan servis & garansi',
        alt: `Counter servis dan layanan garansi ${settings.dealerName}`,
      },
    ],
    [settings.heroPortraitImage, settings.workshopImage, settings.dealerName, settings.yacsCode]
  );

  const [activeIdx, setActiveIdx] = useState(0);
  const [colorIdx, setColorIdx] = useState(0);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [cycleSeed, setCycleSeed] = useState(0);
  const [prefersReduced, setPrefersReduced] = useState(false);
  const [docHidden, setDocHidden] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReduced(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    const onVis = () => setDocHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      mq.removeEventListener?.('change', sync);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const activeMoto = spotlight[activeIdx] || spotlight[0];
  const heroColors = useMemo(
    () => (activeMoto?.colors || []).slice(0, 6),
    [activeMoto]
  );
  const activeColor = heroColors[colorIdx] || heroColors[0];
  const displayImage = activeColor?.image || activeMoto?.image || settings.heroImage;
  const activeScene = portraitScenes[sceneIdx] || portraitScenes[0];

  const estMonthly = useMemo(() => {
    if (!activeMoto) return 0;
    return calculateMonthlyInstallment(
      activeMoto.otrPrice,
      activeMoto.minDp,
      35,
      defaultLeasing.flatRateMonthly
    );
  }, [activeMoto, defaultLeasing.flatRateMonthly]);

  useEffect(() => {
    setColorIdx(0);
  }, [activeIdx]);

  const waUrl = buildWhatsAppUrl(
    settings.whatsappSales,
    `Halo ${settings.dealerName}, saya ingin tanya harga OTR, stok warna, atau servis motor Yamaha di Temanggung.`
  );

  function goTo(idx: number) {
    const total = spotlight.length;
    if (total === 0) return;
    setActiveIdx(((idx % total) + total) % total);
    setCycleSeed((n) => n + 1);
  }

  function goPrev() {
    goTo(activeIdx - 1);
  }

  function goNext() {
    goTo(activeIdx + 1);
  }

  function handleTouchStart(e: TouchEvent<HTMLDivElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 42) return;
    if (delta < 0) goNext();
    else goPrev();
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (prefersReduced || e.pointerType !== 'mouse' || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    stageRef.current.style.setProperty('--px', (nx * 9).toFixed(2) + 'px');
    stageRef.current.style.setProperty('--py', (ny * 6).toFixed(2) + 'px');
  }

  function handlePointerLeave() {
    if (!stageRef.current) return;
    stageRef.current.style.setProperty('--px', '0px');
    stageRef.current.style.setProperty('--py', '0px');
  }

  function handleHeroKeyDown(e: KeyboardEvent<HTMLElement>) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  }

  const autoActive = !prefersReduced && !isPaused && !docHidden && spotlight.length > 1;
  const stageTint = activeColor?.hex || '#d8dde5';

  return (
    <section
      id="beranda"
      className={`hero-v2 hero-immersive ${isPaused ? 'is-paused' : ''}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
      onKeyDown={handleHeroKeyDown}
    >
      <div className="hero-grid-texture" aria-hidden="true" />

      <div className="container hero-shell">
        <div className="hero-v2-grid hero-immersive-grid">
          {/* Left — crisp editorial proposition */}
          <div className="hero-v2-copy hero-parallax-copy">
            <p className="hero-v2-location">
              <span className="hero-loc-dot" aria-hidden="true" />
              {settings.dealerName} · Temanggung Kota, Ngadirejo &amp; Kandangan
            </p>
            <h1 className="hero-v2-title hero-immersive-title">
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

          {/* Right — real dealer portrait switcher paired with live cyclorama motorcycle stage */}
          <div className="hero-v2-visuals hero-immersive-visuals">
            <figure className="hero-v2-portrait hero-scene-frame">
              <img
                key={activeScene.src}
                src={activeScene.src}
                alt={activeScene.alt}
                width={600}
                height={750}
                fetchPriority={sceneIdx === 0 ? 'high' : undefined}
                className="hero-scene-img"
              />
              <figcaption className="hero-scene-caption">
                <span>{activeScene.caption}</span>
                <div className="hero-scene-tabs" role="group" aria-label="Pilih foto area dealer">
                  {portraitScenes.map((scene, idx) => (
                    <button
                      key={scene.label}
                      type="button"
                      className={`hero-scene-dot ${idx === sceneIdx ? 'active' : ''}`}
                      aria-label={`Lihat ${scene.label}`}
                      aria-pressed={idx === sceneIdx}
                      onClick={() => setSceneIdx(idx)}
                    >
                      {scene.label}
                    </button>
                  ))}
                </div>
              </figcaption>
            </figure>

            {activeMoto && (
              <div
                ref={stageRef}
                className="hero-v2-unit hero-cyclorama-card"
                style={{ '--unit-tint': stageTint } as CSSProperties}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
              >
                <div className="hero-cyclorama-stage">
                  <div className="hero-v2-unit-top">
                    <span className="hero-v2-unit-cat">
                      {activeMoto.category} · {activeMoto.engineCc}
                    </span>
                    <div className="hero-v2-pager">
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

                  <button
                    type="button"
                    className="hero-v2-bike-btn hero-stage-bike-btn"
                    onClick={() => onSelectMotorcycle(activeMoto)}
                    aria-label={`Lihat spesifikasi Yamaha ${activeMoto.name}`}
                  >
                    <img
                      key={`${activeMoto.id}-${displayImage}`}
                      src={displayImage}
                      alt={`Yamaha ${activeMoto.name}${activeColor ? ` warna ${activeColor.name}` : ''}`}
                      width={520}
                      height={360}
                      className="hero-stage-bike-img"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.src !== activeMoto.image) img.src = activeMoto.image;
                      }}
                    />
                    <span className="hero-v2-floor-shadow hero-stage-shadow" aria-hidden="true" />
                  </button>
                </div>

                <div className="hero-stage-meta">
                  <div className="hero-v2-unit-info">
                    <div>
                      <h2 className="hero-v2-unit-name">{activeMoto.name}</h2>
                      <p className="hero-v2-unit-price tabular">
                        {activeMoto.priceLabel || 'Mulai'} {formatRupiah(activeMoto.otrPrice)}
                        {estMonthly > 0 && (
                          <span className="hero-stage-installment">
                            {' '}
                            · ± {formatRupiah(estMonthly)}/bln
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="hero-stage-links">
                      <button
                        type="button"
                        className="hero-stage-sim-btn"
                        onClick={() => onSimulateCredit(activeMoto)}
                      >
                        Simulasi
                      </button>
                      <button
                        type="button"
                        className="hero-v2-detail-link"
                        onClick={() => onSelectMotorcycle(activeMoto)}
                      >
                        Detail
                      </button>
                    </div>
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
                            onClick={() => {
                              setColorIdx(idx);
                              setCycleSeed((n) => n + 1);
                            }}
                          />
                        ))}
                      </div>
                      <span className="hero-v2-color-label">{activeColor?.name}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Full-width bottom interactive model rail with animated progress indicator */}
        {spotlight.length > 1 && (
          <nav className="hero-model-rail" aria-label="Pilih unit unggulan">
            {spotlight.map((moto, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={moto.id}
                  type="button"
                  className={`hero-rail-item ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => goTo(idx)}
                >
                  <span className="hero-rail-track" aria-hidden="true">
                    {isActive && (
                      <span
                        key={`${moto.id}-${cycleSeed}-${prefersReduced ? 'static' : 'run'}`}
                        className={`hero-rail-fill ${prefersReduced ? 'is-static' : ''}`}
                        style={{
                          animationDuration: `${AUTOPLAY_MS}ms`,
                          animationPlayState: autoActive ? 'running' : 'paused',
                        }}
                        onAnimationEnd={() => {
                          if (!prefersReduced) goNext();
                        }}
                      />
                    )}
                  </span>
                  <span className="hero-rail-num tabular">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="hero-rail-name">{moto.name}</span>
                  <span className="hero-rail-meta">{moto.category}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </section>
  );
}
