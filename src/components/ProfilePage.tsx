import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Expand,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import HeritageSection from './HeritageSection';
import ReviewsSection from './ReviewsSection';
import { buildWhatsAppUrl } from '../lib/dataStore';
import {
  GALLERY_CATEGORIES,
  type Branch,
  type DealerSettings,
  type GalleryCategory,
  type GalleryItem,
  type HeritageItem,
  type Review,
  type TeamMember,
} from '../types';

export type ProfileTab = 'tentang' | 'galeri' | 'tim' | 'warisan' | 'ulasan';

interface ProfilePageProps {
  activeTab: ProfileTab;
  onChangeTab: (tab: ProfileTab) => void;
  settings: DealerSettings;
  branches: Branch[];
  gallery: GalleryItem[];
  team: TeamMember[];
  heritage: HeritageItem[];
  reviews: Review[];
}

export default function ProfilePage({
  activeTab,
  onChangeTab,
  settings,
  branches,
  gallery,
  team,
  heritage,
  reviews,
}: ProfilePageProps) {
  const [galleryCat, setGalleryCat] = useState<'ALL' | GalleryCategory>('ALL');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const filteredGallery = useMemo(
    () =>
      galleryCat === 'ALL'
        ? gallery
        : gallery.filter((item) => item.category === galleryCat),
    [gallery, galleryCat]
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % filteredGallery.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredGallery.length) % filteredGallery.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, filteredGallery.length]);

  const activePhoto =
    lightboxIdx !== null ? filteredGallery[lightboxIdx] || null : null;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">
            Profil Resmi 3S · {settings.yacsCode || 'YACS 09059'}
          </span>
          <h1 className="page-hero-title">{settings.dealerName}</h1>
          <p className="page-hero-sub">
            Jaringan dealer resmi di Kabupaten Temanggung — fasilitas lengkap, tim
            berseragam resmi, dan warisan presisi Yamaha.
          </p>

          <div
            className="page-hero-tabs"
            role="tablist"
            aria-label="Bagian profil dealer"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tentang'}
              className={`hero-pill-tab ${activeTab === 'tentang' ? 'active' : ''}`}
              onClick={() => onChangeTab('tentang')}
            >
              Tentang &amp; Cabang ({branches.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'galeri'}
              className={`hero-pill-tab ${activeTab === 'galeri' ? 'active' : ''}`}
              onClick={() => onChangeTab('galeri')}
            >
              Galeri ({gallery.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tim'}
              className={`hero-pill-tab ${activeTab === 'tim' ? 'active' : ''}`}
              onClick={() => onChangeTab('tim')}
            >
              Tim ({team.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'warisan'}
              className={`hero-pill-tab ${activeTab === 'warisan' ? 'active' : ''}`}
              onClick={() => onChangeTab('warisan')}
            >
              Warisan
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'ulasan'}
              className={`hero-pill-tab ${activeTab === 'ulasan' ? 'active' : ''}`}
              onClick={() => onChangeTab('ulasan')}
            >
              Ulasan ({reviews.length})
            </button>
          </div>
        </div>
      </section>

      {activeTab === 'tentang' && (
        <section className="section section-white section-compact">
          <div className="container">
            <div className="dealer-profile-grid">
              <div className="dealer-building-frame">
                <img
                  src={settings.buildingImage || './images/dealer/gedung-sudirman.jpg'}
                  alt={`Tampak depan gedung ${settings.dealerName} Temanggung`}
                />
                {settings.yacsCode && (
                  <div className="dealer-building-caption">
                    <ShieldCheck size={16} />
                    <span>
                      Bengkel Layanan Garansi Resmi ·{' '}
                      <strong className="mono">{settings.yacsCode}</strong>
                    </span>
                  </div>
                )}
              </div>

              <div className="dealer-profile-copy">
                <span className="eyebrow">Profil Dealer Resmi 3S</span>
                <h2 className="section-title">
                  {settings.dealerStoryTitle ||
                    'Nyaman Membeli, Tenang Merawat di Satu Atap.'}
                </h2>
                <p className="dealer-story-body">
                  {settings.dealerStoryBody ||
                    `${settings.dealerName} menghadirkan layanan lengkap 3S — penjualan unit resmi, bengkel bergaransi, dan suku cadang asli Yamaha Genuine Parts.`}
                </p>

                <div className="dealer-pillars">
                  <div className="dealer-pillar">
                    <strong>Sales Lengkap</strong>
                    <span>Stok siap kirim, tunai &amp; kredit transparan.</span>
                  </div>
                  <div className="dealer-pillar">
                    <strong>{settings.yacsCode || 'Bengkel Resmi'}</strong>
                    <span>Bengkel klaim garansi resmi &amp; layanan SKY.</span>
                  </div>
                  <div className="dealer-pillar">
                    <strong>Spare Part Asli</strong>
                    <span>Oli Yamalube &amp; suku cadang YGP lengkap.</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="dealer-subblock">
              <div className="dealer-subhead">
                <div>
                  <span className="eyebrow">Lokasi Resmi</span>
                  <h3 className="dealer-subtitle">
                    {branches.length} Jaringan Sudirman Motor Temanggung
                  </h3>
                </div>
              </div>

              <div className="branches-grid">
                {branches.map((branch) => {
                  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    branch.mapsQuery
                  )}`;
                  const telHref = `tel:${branch.phone.replace(/[^\d+]/g, '')}`;

                  return (
                    <article key={branch.id} className="branch-card">
                      <div>
                        <span className="branch-role">{branch.role}</span>
                        <h4 className="branch-name" style={{ marginTop: 4 }}>
                          {branch.name}
                        </h4>
                      </div>
                      <div className="branch-info-line">
                        <MapPin size={15} />
                        <span>
                          {branch.address}, {branch.district}
                        </span>
                      </div>
                      <div className="branch-info-line">
                        <Clock size={15} />
                        <span>{branch.hours}</span>
                      </div>
                      <div className="branch-info-line">
                        <Phone size={15} />
                        <span className="tabular">{branch.phone}</span>
                      </div>
                      <div className="branch-services">
                        {branch.services.map((srv) => (
                          <span key={srv} className="service-tag">
                            {srv}
                          </span>
                        ))}
                      </div>
                      <div className="branch-actions">
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-dark btn-sm"
                          style={{ flex: 1 }}
                        >
                          Petunjuk Arah
                          <ExternalLink size={13} />
                        </a>
                        <a href={telHref} className="btn btn-outline btn-sm">
                          Telepon
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {activeTab === 'galeri' && (
        <section className="section section-white section-compact">
          <div className="container">
            <div className="dealer-subhead">
              <div>
                <span className="eyebrow">Dokumentasi Asli</span>
                <h2 className="dealer-subtitle">
                  Showroom, Ruang Tunggu &amp; Bengkel
                </h2>
              </div>
              <div
                className="gallery-tabs"
                role="tablist"
                aria-label="Filter galeri fasilitas"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={galleryCat === 'ALL'}
                  className={`cat-tab ${galleryCat === 'ALL' ? 'active' : ''}`}
                  onClick={() => {
                    setGalleryCat('ALL');
                    setLightboxIdx(null);
                  }}
                >
                  Semua ({gallery.length})
                </button>
                {GALLERY_CATEGORIES.map((cat) => {
                  const count = gallery.filter((g) => g.category === cat).length;
                  if (count === 0) return null;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={galleryCat === cat}
                      className={`cat-tab ${galleryCat === cat ? 'active' : ''}`}
                      onClick={() => {
                        setGalleryCat(cat);
                        setLightboxIdx(null);
                      }}
                    >
                      {cat} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="gallery-grid">
              {filteredGallery.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className="gallery-card"
                  onClick={() => setLightboxIdx(idx)}
                  aria-label={`Perbesar foto ${item.title}`}
                >
                  <div className="gallery-img-wrap">
                    <img src={item.image} alt={item.title} loading="lazy" />
                    <span className="gallery-zoom-icon" aria-hidden="true">
                      <Expand size={15} />
                    </span>
                  </div>
                  <div className="gallery-meta">
                    <span className="gallery-cat">{item.category}</span>
                    <strong>{item.title}</strong>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {activeTab === 'tim' && (
        <section className="section section-white section-compact">
          <div className="container">
            <div className="dealer-subhead">
              <div>
                <span className="eyebrow">Tim Resmi</span>
                <h2 className="dealer-subtitle">
                  Melayani dengan Ramah, Cepat &amp; Transparan
                </h2>
              </div>
              <p className="section-subtitle">
                Hubungi langsung bagian penjualan, digital marketing, atau servis sesuai
                kebutuhan Anda.
              </p>
            </div>

            <div className="team-grid">
              {team.map((member) => {
                const isServiceRole = member.role.toLowerCase().includes('service');
                const targetPhone =
                  member.whatsapp ||
                  (isServiceRole ? settings.whatsappService : settings.whatsappSales);
                const waUrl = buildWhatsAppUrl(
                  targetPhone,
                  `Halo ${member.name || member.role} ${settings.dealerName}, saya ingin konsultasi mengenai layanan ${member.role}.`
                );

                return (
                  <article key={member.id} className="team-card">
                    <div className="team-photo-wrap">
                      <img
                        src={member.image}
                        alt={`${member.name || member.role} — ${settings.dealerName}`}
                      />
                    </div>
                    <div className="team-body">
                      <span className="team-role">
                        {member.name ? member.role : 'Tim Resmi'}
                      </span>
                      <h3 className="team-name">{member.name || member.role}</h3>
                      <p className="team-bio">{member.bio}</p>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="team-wa-link"
                      >
                        <MessageCircle size={14} />
                        <span>Hubungi {member.role.split(' ')[0]}</span>
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {activeTab === 'warisan' && <HeritageSection heritage={heritage} />}

      {activeTab === 'ulasan' && <ReviewsSection reviews={reviews} />}

      {/* Lightbox Modal for Gallery */}
      {activePhoto && lightboxIdx !== null && (
        <div
          className="modal-backdrop lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={() => setLightboxIdx(null)}
        >
          <div className="lightbox-shell" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              aria-label="Tutup foto"
              onClick={() => setLightboxIdx(null)}
            >
              <X size={20} />
            </button>

            <div className="lightbox-media">
              <button
                type="button"
                className="lightbox-nav prev"
                aria-label="Foto sebelumnya"
                onClick={() =>
                  setLightboxIdx(
                    (lightboxIdx - 1 + filteredGallery.length) %
                      filteredGallery.length
                  )
                }
              >
                <ChevronLeft size={22} />
              </button>
              <img src={activePhoto.image} alt={activePhoto.title} />
              <button
                type="button"
                className="lightbox-nav next"
                aria-label="Foto berikutnya"
                onClick={() =>
                  setLightboxIdx((lightboxIdx + 1) % filteredGallery.length)
                }
              >
                <ChevronRight size={22} />
              </button>
            </div>

            <div className="lightbox-info">
              <span className="eyebrow" style={{ marginBottom: 4 }}>
                {activePhoto.category} · {lightboxIdx + 1}/{filteredGallery.length}
              </span>
              <h4>{activePhoto.title}</h4>
              <p>{activePhoto.caption}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
