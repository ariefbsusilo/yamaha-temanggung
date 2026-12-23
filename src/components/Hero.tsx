import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { formatRupiah } from '../lib/dataStore';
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
  const [paused, setPaused] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const stageRef = useRef<HTMLDivElement | null>(null);

  const activeMoto = spotlight[activeIdx] || spotlight[0];
  const heroColors = useMemo(
    () => (activeMoto?.colors || []).slice(0, 6),
    [activeMoto]
  );
  const activeColor = heroColors[colorIdx] || heroColors[0];
  const displayImage = activeColor?.image || activeMoto?.image || settings.heroImage;

  useEffect(() => {
    setColorIdx(0);
  }, [activeIdx]);

  useEffect(() => {
    if (paused || spotlight.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % spotlight.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, spotlight.length]);

  function handlePointerMove(e: React.MouseEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx * -16, y: ny * -10 });
  }

  function handlePointerLeave() {
    setParallax({ x: 0, y: 0 });
    setPaused(false);
  }

  function goPrev() {
    setActiveIdx((prev) => (prev - 1 + spotlight.length) % spotlight.length);
  }

  function goNext() {
    setActiveIdx((prev) => (prev + 1) % spotlight.length);
  }

  const watermarkMap: Record<string, string> = {
    'nmax-turbo': 'NMAX',
    'aerox-alpha': 'AEROX',
    'grand-filano': 'FILANO',
    r15: 'R15',
  };
  const watermark = activeMoto
    ? watermarkMap[activeMoto.id] || activeMoto.name.replace(/["']/g, '').split(' ')[0].toUpperCase()
    : 'YAMAHA';

  return (
    <section
      id="beranda"
      className="hero hero-immersive"
      onMouseMove={handlePointerMove}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={handlePointerLeave}
    >
      {/* Dynamic layered dark obsidian & ruby-crimson ambient stage */}
      <div className="hero-media" aria-hidden="true">
        <div className="hero-ambient-base" />
        <div
          className="hero-ambient-glow"
          style={{
            transform: `translate3d(${parallax.x * -1.1}px, ${parallax.y * -1.1}px, 0)`,
          }}
        />
        <div className="hero-floor-line" />
        <div
          className="hero-watermark"
          style={{
            transform: `translate3d(${parallax.x * 0.6}px, ${parallax.y * 0.4}px, 0)`,
          }}
        >
          {watermark}
        </div>
      </div>

      <div className="container hero-immersive-grid">
        {/* Left editorial column */}
        <div className="hero-copy">
          <div className="hero-kicker">{settings.dealerSubtitle}</div>
          <h1 className="hero-title">{settings.heroTitle}</h1>
          <p className="hero-description">{settings.heroDescription}</p>

          <div className="hero-ctas">
            <a href="#katalog" id="hero-catalog-cta" className="btn btn-primary btn-lg">
              Jelajahi {motorcycles.length} Unit Resmi
              <ArrowRight size={17} />
            </a>
            <a href="#kredit" id="hero-credit-cta" className="btn btn-outline-light btn-lg">
              <Calculator size={17} />
              Simulasi Kredit
            </a>
          </div>

          {/* Interactive model switcher */}
          {spotlight.length > 1 && (
            <div className="hero-switcher" role="tablist" aria-label="Unit unggulan">
              {spotlight.map((moto, idx) => (
                <button
                  key={moto.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIdx}
                  className={`hero-switch-tab ${idx === activeIdx ? 'active' : ''}`}
                  onClick={() => setActiveIdx(idx)}
                >
                  <span className="hero-switch-num mono">0{idx + 1}</span>
                  <span className="hero-switch-name">{moto.name}</span>
                  {idx === activeIdx && (
                    <span
                      key={`bar-${activeIdx}-${paused}`}
                      className={`hero-switch-progress ${paused ? 'paused' : ''}`}
                    />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right interactive showcase stage */}
        {activeMoto && (
          <div className="hero-stage" ref={stageRef}>
            <div
              className="hero-bike-wrap"
              style={{
                transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
              }}
            >
              <img
                key={displayImage}
                src={displayImage}
                alt={`Yamaha ${activeMoto.name}${activeColor ? ` - ${activeColor.name}` : ''}`}
                className="hero-bike-img"
              />
              <div className="hero-bike-shadow" aria-hidden="true" />
            </div>

            <div className="hero-spec-dock">
              <div className="hero-dock-top">
                <div>
                  <div className="hero-dock-cat">
                    <Sparkles size={12} />
                    <span>{activeMoto.category}</span>
                    <span>·</span>
                    <span>{activeMoto.engineCc}</span>
                  </div>
                  <div className="hero-dock-name">{activeMoto.name}</div>
                </div>
                <div className="hero-dock-price">
                  <small>{activeMoto.priceLabel || 'Mulai dari'}</small>
                  <strong className="tabular">{formatRupiah(activeMoto.otrPrice)}</strong>
                </div>
              </div>

              <div className="hero-dock-bottom">
                <div className="hero-dock-colors">
                  <div className="swatches" role="group" aria-label={`Pilih warna ${activeMoto.name}`}>
                    {heroColors.map((col, idx) => (
                      <button
                        key={`${activeMoto.id}-${col.name}-${idx}`}
                        type="button"
                        className={`swatch hero-swatch ${idx === colorIdx ? 'active' : ''}`}
                        style={{ backgroundColor: col.hex }}
                        title={col.name}
                        aria-label={col.name}
                        onClick={() => {
                          setColorIdx(idx);
                          setPaused(true);
                        }}
                      />
                    ))}
                  </div>
                  <span className="hero-dock-color-name">{activeColor?.name}</span>
                </div>

                <div className="hero-dock-controls">
                  <button
                    type="button"
                    className="hero-nav-arrow"
                    aria-label="Unit sebelumnya"
                    onClick={goPrev}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="hero-nav-arrow"
                    aria-label="Unit berikutnya"
                    onClick={goNext}
                  >
                    <ChevronRight size={16} />
                  </button>
                  <button
                    type="button"
                    className="hero-detail-btn"
                    onClick={() => onSelectMotorcycle(activeMoto)}
                  >
                    Detail
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="hero-stats-bar">
        <div className="container hero-stats-grid">
          {settings.stats.map((stat, idx) => (
            <div key={idx} className="hero-stat">
              <div className="hero-stat-value tabular">{stat.value}</div>
              <div className="hero-stat-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
