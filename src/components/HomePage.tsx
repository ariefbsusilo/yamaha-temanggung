import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Bike,
  Cog,
  Wrench,
} from 'lucide-react';
import Hero from './Hero';
import { formatRupiah } from '../lib/dataStore';
import type { DealerSettings, Motorcycle } from '../types';

interface HomePageProps {
  settings: DealerSettings;
  motorcycles: Motorcycle[];
  onSelectMotorcycle: (moto: Motorcycle) => void;
}

const FEATURED_IDS = ['nmax-turbo', 'aerox-alpha', 'grand-filano', 'r15'];

const EXPLORE_TILES = [
  {
    num: '01',
    title: 'Katalog Motor',
    desc: '29 unit resmi Yamaha 2026 lengkap dengan pilihan warna, spesifikasi, dan bandingkan unit.',
    href: '#/motor',
    cta: 'Buka Katalog',
    Icon: Bike,
  },
  {
    num: '02',
    title: 'Spare Part & Oli',
    desc: 'Yamaha Genuine Parts & oli Yamalube asli. Cek stok dan pesan cepat via WhatsApp.',
    href: '#/sparepart',
    cta: 'Lihat Suku Cadang',
    Icon: Cog,
  },
  {
    num: '03',
    title: 'Servis & Garansi',
    desc: 'Bengkel resmi bergaransi, klaim unit, dan layanan kunjung SKY tanpa antre lama.',
    href: '#/servis',
    cta: 'Booking Servis',
    Icon: Wrench,
  },
  {
    num: '04',
    title: 'Profil & Cabang',
    desc: 'Kenali 3 lokasi Sudirman Motor, galeri fasilitas asli, tim resmi, dan warisan Yamaha.',
    href: '#/profil',
    cta: 'Lihat Profil',
    Icon: Building2,
  },
];

export default function HomePage({
  settings,
  motorcycles,
  onSelectMotorcycle,
}: HomePageProps) {
  const [selectedColors, setSelectedColors] = useState<Record<string, number>>({});

  const featured = FEATURED_IDS.map((id) =>
    motorcycles.find((m) => m.id === id)
  ).filter((m): m is Motorcycle => Boolean(m));
  const displayFeatured = featured.length > 0 ? featured : motorcycles.slice(0, 4);

  return (
    <>
      <Hero
        settings={settings}
        motorcycles={motorcycles}
        onSelectMotorcycle={onSelectMotorcycle}
      />

      {/* Minimal Featured Showcase — 4 Flagships only */}
      <section className="section section-compact">
        <div className="container">
          <div className="section-head section-head-compact">
            <div>
              <span className="eyebrow">Pilihan Utama</span>
              <h2 className="section-title">Unit Unggulan 2026</h2>
            </div>
            <a href="#/motor" className="text-arrow-link">
              Lihat semua {motorcycles.length} unit
              <ArrowRight size={15} />
            </a>
          </div>

          <div className="home-featured-grid">
            {displayFeatured.map((moto) => {
              const colorIdx = selectedColors[moto.id] || 0;
              const activeColor = moto.colors[colorIdx] || moto.colors[0];

              return (
                <article key={moto.id} className="home-moto-card">
                  <button
                    type="button"
                    className="home-moto-media"
                    onClick={() => onSelectMotorcycle(moto)}
                    aria-label={`Lihat detail ${moto.name}`}
                  >
                    <img
                      key={activeColor?.image || moto.image}
                      src={activeColor?.image || moto.image}
                      alt={`Yamaha ${moto.name}${activeColor ? ` - ${activeColor.name}` : ''}`}
                      className="moto-color-fade"
                      loading="lazy"
                    />
                  </button>

                  <div className="home-moto-body">
                    <div className="home-moto-meta">
                      <span>{moto.category}</span>
                      <span>{moto.engineCc}</span>
                    </div>

                    <button
                      type="button"
                      className="home-moto-title"
                      onClick={() => onSelectMotorcycle(moto)}
                    >
                      {moto.name}
                    </button>

                    {moto.colors.length > 0 && (
                      <div className="swatches" style={{ marginTop: 8 }}>
                        {moto.colors.slice(0, 5).map((col, idx) => (
                          <button
                            key={col.name}
                            type="button"
                            className={`swatch ${idx === colorIdx ? 'active' : ''}`}
                            style={{ backgroundColor: col.hex }}
                            title={col.name}
                            aria-label={col.name}
                            onClick={() =>
                              setSelectedColors((prev) => ({
                                ...prev,
                                [moto.id]: idx,
                              }))
                            }
                          />
                        ))}
                      </div>
                    )}

                    <div className="home-moto-foot">
                      <span className="home-moto-price tabular">
                        {formatRupiah(moto.otrPrice)}
                      </span>
                      <button
                        type="button"
                        className="home-moto-detail-link"
                        onClick={() => onSelectMotorcycle(moto)}
                      >
                        Detail
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Clean Editorial Directory — directs straight to each dedicated page */}
      <section className="section section-white section-compact">
        <div className="container">
          <div className="section-head section-head-compact">
            <div>
              <span className="eyebrow">
                Satu Dealer · {settings.yacsCode || 'Official 3S'}
              </span>
              <h2 className="section-title">Semua Layanan dalam Satu Akses</h2>
            </div>
            <p className="section-subtitle">
              Dirancang ringkas agar Anda langsung menemukan motor, spare part, servis,
              atau profil dealer tanpa perlu menggulir panjang.
            </p>
          </div>

          <div className="home-explore-grid">
            {EXPLORE_TILES.map(({ num, title, desc, href, cta, Icon }) => (
              <a key={href} href={href} className="explore-tile">
                <div className="explore-tile-top">
                  <span className="explore-num mono">{num}</span>
                  <span className="explore-icon" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                </div>
                <div className="explore-tile-body">
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
                <span className="explore-cta">
                  {cta}
                  <ArrowRight size={14} />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
