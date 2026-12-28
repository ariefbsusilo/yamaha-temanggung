import { useState } from 'react';
import {
  ArrowRight,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Star,
} from 'lucide-react';
import Hero from './Hero';
import { buildWhatsAppUrl, formatRupiah } from '../lib/dataStore';
import type {
  Branch,
  DealerSettings,
  HeritageItem,
  Motorcycle,
  Promotion,
  Review,
  TeamMember,
} from '../types';

interface HomePageProps {
  settings: DealerSettings;
  motorcycles: Motorcycle[];
  promotions: Promotion[];
  branches: Branch[];
  team: TeamMember[];
  heritage: HeritageItem[];
  reviews: Review[];
  onSelectMotorcycle: (moto: Motorcycle) => void;
}

const FEATURED_IDS = ['nmax-turbo', 'aerox-alpha', 'grand-filano', 'r15'];

export default function HomePage({
  settings,
  motorcycles,
  promotions,
  branches,
  team,
  heritage,
  reviews,
  onSelectMotorcycle,
}: HomePageProps) {
  const [selectedColors, setSelectedColors] = useState<Record<string, number>>({});

  const featured = FEATURED_IDS.map((id) =>
    motorcycles.find((m) => m.id === id)
  ).filter((m): m is Motorcycle => Boolean(m));
  const displayFeatured = featured.length > 0 ? featured : motorcycles.slice(0, 4);

  const topPromo = promotions[0];
  const leadHeritage = heritage[0];
  const leadReview = reviews[0];

  return (
    <>
      <Hero
        settings={settings}
        motorcycles={motorcycles}
        onSelectMotorcycle={onSelectMotorcycle}
      />

      {/* 1. SPILL KATALOG MOTOR — 4 Flagship Units (Swipeable on Phone) */}
      <section className="section section-compact">
        <div className="container">
          <div className="section-head section-head-compact">
            <div>
              <span className="eyebrow">Lini Utama 2026</span>
              <h2 className="section-title">Unit Unggulan Yamaha</h2>
            </div>
            <a href="#/motor" className="text-arrow-link">
              Lihat {motorcycles.length} unit
              <ArrowRight size={15} />
            </a>
          </div>

          <div className="home-featured-grid mobile-snap-row">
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
                      <div className="swatches" style={{ marginTop: 10 }}>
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

      {/* 2. SPILL SPARE PART, SERVIS & PROMO — 3 Visual Editorial Highlights */}
      <section className="section section-white section-compact">
        <div className="container">
          <div className="section-head section-head-compact">
            <div>
              <span className="eyebrow">Purna Jual &amp; Pembiayaan</span>
              <h2 className="section-title">Layanan Resmi di Satu Tempat</h2>
            </div>
            <p className="section-subtitle">
              Cuplikan cepat suku cadang asli, bengkel garansi resmi, dan penawaran kredit
              aktif Temanggung.
            </p>
          </div>

          <div className="spill-trio-grid">
            <a href="#/sparepart" className="spill-photo-card">
              <div className="spill-photo-media">
                <img
                  src="./images/dealer/sparepart-yamalube.jpg"
                  alt="Rak spare part original YGP dan oli Yamalube Yamaha Sudirman Motor"
                  loading="lazy"
                />
              </div>
              <div className="spill-photo-body">
                <span className="spill-kicker">Yamaha Genuine Parts</span>
                <h3>Spare Part &amp; Oli Yamalube</h3>
                <p>Stok fast moving, CVT, rem, ban &amp; aki asli. Cek stok cepat via WhatsApp.</p>
                <span className="explore-cta">
                  Buka halaman Spare Part
                  <ArrowRight size={14} />
                </span>
              </div>
            </a>

            <a href="#/servis" className="spill-photo-card">
              <div className="spill-photo-media">
                <img
                  src={settings.workshopImage || './images/dealer/bengkel-pit.jpg'}
                  alt="Area bengkel resmi Yamaha Sudirman Motor Temanggung"
                  loading="lazy"
                />
              </div>
              <div className="spill-photo-body">
                <span className="spill-kicker">
                  After-Sales · {settings.yacsCode || 'YACS 09059'}
                </span>
                <h3>Servis Resmi, Garansi &amp; SKY</h3>
                <p>Klaim garansi resmi, servis berkala tanpa antre, atau teknisi datang ke rumah.</p>
                <span className="explore-cta">
                  Booking Servis
                  <ArrowRight size={14} />
                </span>
              </div>
            </a>

            <a href="#/kredit/promo" className="spill-promo-card">
              <div>
                <span className="spill-kicker spill-kicker-light">
                  {topPromo ? topPromo.badge : 'Kredit & Promo'}
                </span>
                <div className="spill-promo-figure tabular">
                  {topPromo ? topPromo.discountLabel : 'DP Ringan'}
                </div>
                <h3>{topPromo ? topPromo.title : 'Simulasi Kredit Transparan'}</h3>
                <p>
                  {topPromo
                    ? topPromo.subtitle
                    : 'Hitung DP & angsuran per bulan sesuai tenor dan leasing pilihan Anda.'}
                </p>
              </div>
              <div className="spill-promo-foot">
                {topPromo && <span className="promo-code">{topPromo.promoCode}</span>}
                <span className="explore-cta explore-cta-light">
                  {promotions.length} Promo &amp; Simulasi
                  <ArrowRight size={14} />
                </span>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* 3. SPILL PROFIL DEALER, CABANG & TIM RESMI (Swipeable Team on Phone) */}
      <section className="section section-compact">
        <div className="container">
          <div className="spill-profile-top">
            <a href="#/profil" className="spill-building-media">
              <img
                src={settings.buildingImage || './images/dealer/gedung-sudirman.jpg'}
                alt={`Gedung resmi ${settings.dealerName} Temanggung`}
                loading="lazy"
              />
              {settings.yacsCode && (
                <span className="spill-building-badge mono">
                  <ShieldCheck size={14} />
                  {settings.yacsCode}
                </span>
              )}
            </a>

            <div className="spill-profile-copy">
              <span className="eyebrow">Profil Dealer Resmi 3S</span>
              <h2 className="section-title">
                {settings.dealerStoryTitle || 'Nyaman Membeli, Tenang Merawat di Satu Atap.'}
              </h2>
              <p className="spill-profile-lead">
                {settings.dealerName} melayani penjualan, servis bergaransi, dan suku cadang
                asli di {branches.length} lokasi resmi Kabupaten Temanggung.
              </p>

              <div className="spill-branch-pills">
                {branches.map((b) => (
                  <a key={b.id} href="#/profil" className="spill-branch-pill">
                    <MapPin size={13} />
                    <span>{b.district.split(',')[0]}</span>
                  </a>
                ))}
              </div>

              <div className="spill-profile-actions">
                <a href="#/profil" className="btn btn-dark btn-sm">
                  Profil &amp; {branches.length} Cabang
                  <ArrowRight size={14} />
                </a>
                <a href="#/profil/galeri" className="text-arrow-link">
                  Lihat Galeri Asli
                  <ArrowRight size={14} />
                </a>
              </div>
            </div>
          </div>

          {team.length > 0 && (
            <div className="spill-team-wrap">
              <div className="spill-subrow-head">
                <div>
                  <span className="eyebrow" style={{ marginBottom: 4 }}>
                    Tim Resmi Kami
                  </span>
                  <h3 className="spill-subrow-title">
                    Siap Membantu Pembelian &amp; Servis
                  </h3>
                </div>
                <a href="#/profil/tim" className="text-arrow-link">
                  Kenali tim
                  <ArrowRight size={14} />
                </a>
              </div>

              <div className="spill-team-row mobile-snap-row">
                {team.map((member) => {
                  const isService = member.role.toLowerCase().includes('service');
                  const targetPhone =
                    member.whatsapp ||
                    (isService ? settings.whatsappService : settings.whatsappSales);
                  const waUrl = buildWhatsAppUrl(
                    targetPhone,
                    `Halo ${member.name || member.role} ${settings.dealerName}, saya ingin konsultasi mengenai layanan ${member.role}.`
                  );

                  return (
                    <article key={member.id} className="spill-team-card">
                      <a href="#/profil/tim" className="spill-team-photo">
                        <img
                          src={member.image}
                          alt={`${member.name || member.role} — ${settings.dealerName}`}
                          loading="lazy"
                        />
                      </a>
                      <div className="spill-team-meta">
                        <div>
                          <span className="spill-team-role">
                            {member.name ? member.role : 'Tim Resmi'}
                          </span>
                          <strong className="spill-team-name">
                            {member.name || member.role}
                          </strong>
                        </div>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="spill-team-wa"
                          aria-label={`Chat ${member.name || member.role} via WhatsApp`}
                          title="Chat WhatsApp"
                        >
                          <MessageCircle size={15} />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. SPILL WARISAN YAMAHA & ULASAN PELANGGAN (Dark Editorial Band) */}
      {(leadHeritage || leadReview) && (
        <section className="section section-dark section-compact">
          <div className="container spill-closing-grid">
            {leadHeritage && (
              <a href="#/profil/warisan" className="spill-heritage-card">
                <img
                  src={leadHeritage.image}
                  alt={leadHeritage.alt}
                  loading="lazy"
                />
                <div className="spill-heritage-body">
                  <span className="spill-kicker spill-kicker-light">
                    Two Yamahas, One Passion · 1887–2026
                  </span>
                  <h3>{leadHeritage.title}</h3>
                  <p>
                    Warisan presisi instrumen musik &amp; lintasan balap sejak 1887 hingga
                    teknologi modern hari ini.
                  </p>
                  <span className="explore-cta explore-cta-light">
                    Baca cerita warisan
                    <ArrowRight size={14} />
                  </span>
                </div>
              </a>
            )}

            {leadReview && (
              <div className="spill-review-card">
                <div>
                  <div className="review-stars" style={{ marginBottom: 14 }}>
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        size={15}
                        fill={idx < leadReview.rating ? 'currentColor' : 'none'}
                        strokeWidth={1.8}
                      />
                    ))}
                  </div>
                  <blockquote className="spill-quote">
                    “{leadReview.comment}”
                  </blockquote>
                </div>
                <div className="spill-review-foot">
                  <div>
                    <strong className="spill-review-author">
                      {leadReview.authorName}
                    </strong>
                    <span className="spill-review-sub">
                      {leadReview.district} · {leadReview.motorcycleModel}
                    </span>
                  </div>
                  <a href="#/profil/ulasan" className="explore-cta explore-cta-light">
                    {reviews.length} ulasan
                    <ArrowRight size={14} />
                  </a>
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
