import { ArrowRight, Calculator } from 'lucide-react';
import type { DealerSettings } from '../types';

interface HeroProps {
  settings: DealerSettings;
}

export default function Hero({ settings }: HeroProps) {
  return (
    <section id="beranda" className="hero">
      <div className="hero-media">
        <img
          src={settings.heroImage}
          alt="Showroom Dealer Resmi Yamaha Temanggung"
        />
        <div className="hero-scrim" />
      </div>

      <div className="container hero-content">
        <div className="hero-copy">
          <div className="hero-kicker">{settings.dealerSubtitle}</div>
          <h1 className="hero-title">{settings.heroTitle}</h1>
          <p className="hero-description">{settings.heroDescription}</p>
          <div className="hero-ctas">
            <a href="#katalog" id="hero-catalog-cta" className="btn btn-primary btn-lg">
              Jelajahi Katalog 2026
              <ArrowRight size={17} />
            </a>
            <a href="#kredit" id="hero-credit-cta" className="btn btn-outline-light btn-lg">
              <Calculator size={17} />
              Simulasi Kredit
            </a>
          </div>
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
