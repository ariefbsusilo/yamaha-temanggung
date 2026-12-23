import { ArrowRight, Calculator } from 'lucide-react';
import type { DealerSettings } from '../types';

interface HeroProps {
  settings: DealerSettings;
}

const HERO_OFFICIAL_UNIT =
  'https://www.yamaha-motor.co.id/uploads/products/featured_image/2025111019384188604L75511.png';

export default function Hero({ settings }: HeroProps) {
  return (
    <section id="beranda" className="hero">
      <div className="hero-media">
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 60% 70% at 74% 48%, rgba(184, 20, 39, 0.34) 0%, rgba(108, 12, 24, 0.14) 42%, rgba(9, 10, 13, 0) 72%), linear-gradient(180deg, #090a0d 0%, #0d0e13 56%, #090a0d 100%)',
          }}
        />
        <div className="hero-scrim" />
      </div>

      <div
        className="container hero-content"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          alignItems: 'center',
          gap: 32,
        }}
      >
        <div className="hero-copy">
          <div className="hero-kicker" style={{ color: '#e85466' }}>
            {settings.dealerSubtitle}
          </div>
          <h1 className="hero-title">{settings.heroTitle}</h1>
          <p className="hero-description">{settings.heroDescription}</p>
          <div className="hero-ctas">
            <a href="#katalog" id="hero-catalog-cta" className="btn btn-primary btn-lg">
              Jelajahi 29 Unit Resmi
              <ArrowRight size={17} />
            </a>
            <a href="#kredit" id="hero-credit-cta" className="btn btn-outline-light btn-lg">
              <Calculator size={17} />
              Simulasi Kredit
            </a>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          <img
            src={settings.heroImage || HERO_OFFICIAL_UNIT}
            alt="Yamaha NMAX Turbo — Unit Resmi Yamaha Sudirman Motor Temanggung"
            style={{
              width: '100%',
              maxWidth: 540,
              maxHeight: 410,
              objectFit: 'contain',
              filter: 'drop-shadow(0 28px 46px rgba(0, 0, 0, 0.72))',
            }}
          />
        </div>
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
