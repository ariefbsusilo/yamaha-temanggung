import type { HeritageItem } from '../types';

interface HeritageSectionProps {
  heritage: HeritageItem[];
}

export default function HeritageSection({ heritage }: HeritageSectionProps) {
  if (heritage.length === 0) return null;

  return (
    <section id="warisan" className="section section-dark section-compact">
      <div className="container">
        <div className="section-head section-head-compact">
          <div>
            <span className="eyebrow">Two Yamahas, One Passion</span>
            <h2 className="section-title">
              Warisan Presisi Musik &amp; Otomotif Sejak 1887
            </h2>
          </div>
          <p className="section-subtitle">
            Setiap motor Yamaha lahir dari ketelitian perajin instrumen musik dan semangat
            juara lintasan — nilai yang terus kami jaga di Temanggung.
          </p>
        </div>

        <div className="heritage-grid">
          {heritage.map((item) => (
            <article key={item.id} className="heritage-card">
              <div className="heritage-media">
                <img src={item.image} alt={item.alt} loading="lazy" />
                <span className="heritage-year mono">{item.year}</span>
              </div>
              <div className="heritage-body">
                <span className="heritage-sub">{item.subtitle}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="heritage-timeline" aria-label="Tonggak sejarah Yamaha">
          <div className="heritage-milestone">
            <strong className="mono">1887</strong>
            <span>Berdiri sebagai perajin instrumen musik presisi (Nippon Gakki).</span>
          </div>
          <div className="heritage-milestone">
            <strong className="mono">1955</strong>
            <span>YA-1 “Capung Merah” lahir &amp; langsung menjuarai Mt. Fuji Ascent Race.</span>
          </div>
          <div className="heritage-milestone">
            <strong className="mono">1970</strong>
            <span>XS-650 menandai tonggak mesin 4-tak twin Yamaha yang legendaris.</span>
          </div>
          <div className="heritage-milestone">
            <strong className="mono">2026</strong>
            <span>Inovasi Blue Core Hybrid &amp; YECVT hadir resmi di Sudirman Motor.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
