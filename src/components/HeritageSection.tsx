import type { HeritageItem } from '../types';

interface HeritageSectionProps {
  heritage: HeritageItem[];
}

export default function HeritageSection({ heritage }: HeritageSectionProps) {
  if (heritage.length === 0) return null;

  return (
    <section className="section section-dark section-compact">
      <div className="container">
        <div className="landing-head">
          <div>
            <h2 className="section-title">
              Warisan global Yamaha: presisi musik &amp; otomotif
            </h2>
            <p className="verified-note">
              Latar belakang merek Yamaha Motor secara global — bukan klaim tahun berdiri
              dealer lokal.
            </p>
          </div>
        </div>

        <div className="heritage-grid">
          {heritage.map((item) => (
            <article key={item.id} className="heritage-card">
              <div className="heritage-media">
                <img
                  src={item.image}
                  alt={item.alt}
                  width={748}
                  height={561}
                  loading="lazy"
                />
                <span className="heritage-year tabular">{item.year}</span>
              </div>
              <div className="heritage-body">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
