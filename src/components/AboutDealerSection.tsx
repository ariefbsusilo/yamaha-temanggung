import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  MessageCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/dataStore';
import {
  GALLERY_CATEGORIES,
  type DealerSettings,
  type GalleryCategory,
  type GalleryItem,
  type TeamMember,
} from '../types';

interface AboutDealerSectionProps {
  settings: DealerSettings;
  gallery: GalleryItem[];
  team: TeamMember[];
}

export default function AboutDealerSection({
  settings,
  gallery,
  team,
}: AboutDealerSectionProps) {
  const [activeCat, setActiveCat] = useState<'ALL' | GalleryCategory>('ALL');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const filteredGallery = useMemo(
    () =>
      activeCat === 'ALL'
        ? gallery
        : gallery.filter((item) => item.category === activeCat),
    [gallery, activeCat]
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
    <section id="tentang" className="section section-white">
      <div className="container">
        {/* Chapter A — Profil Gedung & Identitas Dealer Resmi 3S */}
        <div className="dealer-profile-grid">
          <div className="dealer-building-frame">
            <img
              src={settings.buildingImage || './images/dealer/gedung-sudirman.jpg'}
              alt={`Tampak depan gedung ${settings.dealerName} Temanggung`}
              loading="lazy"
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
                `${settings.dealerName} di Jl. Jenderal Sudirman No. 65 Temanggung menghadirkan layanan lengkap 3S — penjualan unit resmi, bengkel bergaransi, dan suku cadang asli Yamaha Genuine Parts.`}
            </p>

            <div className="dealer-pillars">
              <div className="dealer-pillar">
                <strong>Sales Lengkap</strong>
                <span>Stok siap kirim, konsultasi tunai &amp; kredit transparan tanpa biaya tersembunyi.</span>
              </div>
              <div className="dealer-pillar">
                <strong>{settings.yacsCode || 'Bengkel Resmi'}</strong>
                <span>Yamaha Authorized Claim Shop untuk servis berkala, garansi resmi, dan layanan SKY.</span>
              </div>
              <div className="dealer-pillar">
                <strong>Spare Part Asli</strong>
                <span>Ketersediaan oli Yamalube, ban, dan suku cadang original YGP lengkap di lokasi.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Chapter B — Galeri Fasilitas Nyata */}
        {gallery.length > 0 && (
          <div className="dealer-subblock">
            <div className="dealer-subhead">
              <div>
                <span className="eyebrow">Kunjungan Virtual</span>
                <h3 className="dealer-subtitle">
                  Suasana Showroom, Ruang Tunggu &amp; Bengkel Kami
                </h3>
              </div>
              <div
                className="gallery-tabs"
                role="tablist"
                aria-label="Filter galeri fasilitas"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeCat === 'ALL'}
                  className={`cat-tab ${activeCat === 'ALL' ? 'active' : ''}`}
                  onClick={() => {
                    setActiveCat('ALL');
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
                      aria-selected={activeCat === cat}
                      className={`cat-tab ${activeCat === cat ? 'active' : ''}`}
                      onClick={() => {
                        setActiveCat(cat);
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
                    <p>{item.caption}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Chapter C — Tim Resmi Yamaha Sudirman Motor */}
        {team.length > 0 && (
          <div id="tim" className="dealer-subblock">
            <div className="dealer-subhead">
              <div>
                <span className="eyebrow">Tim Resmi Kami</span>
                <h3 className="dealer-subtitle">
                  Melayani dengan Ramah, Cepat &amp; Transparan
                </h3>
              </div>
              <p className="section-subtitle">
                Setiap kebutuhan pembelian, konsultasi kredit, booking servis, hingga klaim
                garansi ditangani langsung oleh tim resmi berseragam Yamaha Sudirman Motor.
              </p>
            </div>

            <div className="team-grid">
              {team.map((member) => {
                const isServiceRole = member.role.toLowerCase().includes('service');
                const targetPhone =
                  member.whatsapp ||
                  (isServiceRole
                    ? settings.whatsappService
                    : settings.whatsappSales);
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
                        loading="lazy"
                      />
                    </div>
                    <div className="team-body">
                      <span className="team-role">{member.role}</span>
                      <h4 className="team-name">{member.name || member.role}</h4>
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
        )}
      </div>

      {/* Lightbox Modal */}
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
    </section>
  );
}
