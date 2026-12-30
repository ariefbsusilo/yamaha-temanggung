import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, Mail, MessageCircle, Star, X } from 'lucide-react';
import BranchRouteMap from './BranchRouteMap';
import HeritageSection from './HeritageSection';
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

export type ProfileSectionId =
  | 'tentang'
  | 'galeri'
  | 'tim'
  | 'cabang'
  | 'sertifikasi'
  | 'warisan'
  | 'armada'
  | 'ulasan';

interface ProfilePageProps {
  scrollTarget?: ProfileSectionId;
  settings: DealerSettings;
  branches: Branch[];
  gallery: GalleryItem[];
  team: TeamMember[];
  heritage: HeritageItem[];
  reviews: Review[];
}

export default function ProfilePage({
  scrollTarget,
  settings,
  branches,
  gallery,
  team,
  heritage,
  reviews,
}: ProfilePageProps) {
  const [galleryCat, setGalleryCat] = useState<'ALL' | GalleryCategory>('ALL');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [activeChapter, setActiveChapter] = useState<ProfileSectionId>(
    scrollTarget || 'tentang'
  );
  const lightboxTouchX = useRef<number | null>(null);

  const hasHistory = Boolean(
    settings.foundedYear?.trim() ||
      settings.dealerHistory?.trim() ||
      settings.vision?.trim() ||
      settings.mission?.trim()
  );

  const fleet = settings.fleetContact;
  const hasFleet = Boolean(
    fleet && (fleet.contactName?.trim() || fleet.whatsapp?.trim() || fleet.email?.trim())
  );

  const extraCerts = (settings.certifications || []).filter((c) => c.title?.trim());
  const hasCertifications = Boolean(settings.yacsCode?.trim() || extraCerts.length > 0);

  const filteredGallery = useMemo(
    () =>
      galleryCat === 'ALL'
        ? gallery
        : gallery.filter((item) => item.category === galleryCat),
    [gallery, galleryCat]
  );

  useEffect(() => {
    if (scrollTarget) setActiveChapter(scrollTarget);
  }, [scrollTarget]);

  useEffect(() => {
    const ids: ProfileSectionId[] = [
      'tentang',
      'galeri',
      'tim',
      'cabang',
      'sertifikasi',
      'warisan',
      'armada',
      'ulasan',
    ];
    const elements = ids
      .map((id) => ({ id, el: document.getElementById(`profil-${id}`) }))
      .filter((item): item is { id: ProfileSectionId; el: HTMLElement } => Boolean(item.el));

    if (elements.length === 0 || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const hit = visible[0].target.id.replace('profil-', '') as ProfileSectionId;
          setActiveChapter(hit);
        }
      },
      { rootMargin: '-130px 0px -55% 0px', threshold: 0.05 }
    );

    elements.forEach(({ el }) => observer.observe(el));
    return () => observer.disconnect();
  }, [gallery.length, team.length, branches.length, heritage.length, reviews.length, hasFleet]);

  // Smoothly scroll to section when legacy hash routes (#/cabang, #/galeri, #/tim, etc.) open #/profil
  useEffect(() => {
    if (!scrollTarget || scrollTarget === 'tentang') return;
    const el = document.getElementById(`profil-${scrollTarget}`);
    if (!el) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scrollNow = (instant: boolean) => {
      el.scrollIntoView({
        behavior: instant || prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    };
    const t1 = window.setTimeout(() => scrollNow(false), 60);
    const t2 = window.setTimeout(() => scrollNow(true), 320);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [scrollTarget]);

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

  const jumpLinks: { id: ProfileSectionId; label: string; show: boolean }[] = [
    { id: 'tentang', label: 'Siapa kami', show: true },
    { id: 'galeri', label: 'Fasilitas', show: gallery.length > 0 },
    { id: 'tim', label: 'Tim', show: team.length > 0 },
    { id: 'cabang', label: 'Cabang', show: branches.length > 0 },
    { id: 'sertifikasi', label: 'Sertifikasi', show: hasCertifications },
    { id: 'warisan', label: 'Warisan Yamaha', show: heritage.length > 0 },
    { id: 'armada', label: 'Armada & Instansi', show: hasFleet },
    { id: 'ulasan', label: 'Ulasan', show: reviews.length > 0 },
  ];

  function scrollToSection(id: ProfileSectionId) {
    const el = document.getElementById(`profil-${id}`);
    if (!el) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1 className="page-hero-title">{settings.dealerName}</h1>
          <p className="page-hero-sub">
            Dealer resmi 3S Yamaha di Kabupaten Temanggung — penjualan unit, bengkel
            garansi {settings.yacsCode || ''}, layanan SKY, dan suku cadang asli.
          </p>
        </div>
      </section>

      {/* Sticky chapter jump navigation for the single scrolling story */}
      <nav className="profile-jump-bar" aria-label="Navigasi bagian profil">
        <div className="container profile-jump-inner">
          {jumpLinks
            .filter((item) => item.show)
            .map((item) => (
              <button
                key={item.id}
                type="button"
                className={`profile-jump-btn ${activeChapter === item.id ? 'active' : ''}`}
                aria-current={activeChapter === item.id ? 'true' : undefined}
                onClick={() => {
                  setActiveChapter(item.id);
                  scrollToSection(item.id);
                }}
              >
                {item.label}
              </button>
            ))}
        </div>
      </nav>

      {/* 1. Siapa Kami — tanpa sejarah/tahun/visi-misi fiktif */}
      <section id="profil-tentang" className="section section-white profile-chapter">
        <div className="container">
          <div className="profile-story-grid">
            <div className="profile-story-copy">
              <h2 className="section-title">
                {settings.dealerStoryTitle || 'Nyaman membeli, tenang merawat di satu atap.'}
              </h2>
              <p className="profile-story-text">
                {settings.dealerStoryBody ||
                  `${settings.dealerName} melayani penjualan motor baru, bengkel resmi bergaransi, dan suku cadang asli di wilayah Kabupaten Temanggung.`}
              </p>

              {hasHistory && (
                <div className="profile-optional-facts">
                  {settings.foundedYear?.trim() && (
                    <div className="profile-fact-row">
                      <span>Berdiri</span>
                      <strong className="tabular">{settings.foundedYear}</strong>
                    </div>
                  )}
                  {settings.dealerHistory?.trim() && (
                    <p className="profile-story-text">{settings.dealerHistory}</p>
                  )}
                  {(settings.vision?.trim() || settings.mission?.trim()) && (
                    <div className="profile-vision-grid">
                      {settings.vision?.trim() && (
                        <div>
                          <h3>Visi</h3>
                          <p>{settings.vision}</p>
                        </div>
                      )}
                      {settings.mission?.trim() && (
                        <div>
                          <h3>Misi</h3>
                          <p>{settings.mission}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              <dl className="profile-inline-facts">
                <div>
                  <dt>Jaringan</dt>
                  <dd className="tabular">{branches.length} cabang Temanggung</dd>
                </div>
                {settings.yacsCode && (
                  <div>
                    <dt>Status bengkel</dt>
                    <dd className="tabular">{settings.yacsCode}</dd>
                  </div>
                )}
              </dl>
            </div>

            <figure className="profile-building-figure">
              <img
                src={settings.buildingImage || './images/dealer/gedung-sudirman.webp'}
                alt={`Tampak depan gedung ${settings.dealerName} Temanggung`}
                width={800}
                height={450}
              />
              <figcaption>
                {settings.headquartersAddress}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 2. Fasilitas — galeri editorial asimetris */}
      {gallery.length > 0 && (
        <section id="profil-galeri" className="section profile-chapter">
          <div className="container">
            <div className="landing-head">
              <div>
                <h2 className="section-title">Fasilitas showroom &amp; bengkel</h2>
                <p className="landing-sub">
                  Dokumentasi asli ruang pamer, ruang tunggu konsumen, area servis, dan
                  gudang suku cadang kami.
                </p>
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

            <div className="editorial-gallery">
              {filteredGallery.map((item, idx) => {
                const isLead = galleryCat === 'ALL' && (idx === 0 || idx === 5);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`editorial-photo-tile ${isLead ? 'is-lead' : ''}`}
                    onClick={() => setLightboxIdx(idx)}
                    aria-label={`Perbesar foto ${item.title}`}
                  >
                    <div className="editorial-photo-wrap">
                      <img
                        src={item.image}
                        alt={item.title}
                        width={600}
                        height={750}
                        loading="lazy"
                      />
                      <span className="editorial-zoom" aria-hidden="true">
                        <Expand size={14} />
                      </span>
                    </div>
                    <div className="editorial-photo-meta">
                      <strong>{item.title}</strong>
                      <span>{item.category}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 3. Tim Resmi */}
      {team.length > 0 && (
        <section id="profil-tim" className="section section-white profile-chapter">
          <div className="container">
            <div className="landing-head">
              <div>
                <h2 className="section-title">Tim resmi yang melayani Anda</h2>
                <p className="landing-sub">
                  Konsultasi unit, simulasi cicilan, booking servis, dan klaim garansi
                  ditangani langsung oleh staf berseragam resmi kami.
                </p>
              </div>
            </div>

            <div className="team-editorial-grid mobile-snap-row">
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
                  <article key={member.id} className="team-editorial-card">
                    <div className="team-photo-wrap">
                      <img
                        src={member.image}
                        alt={`${member.name || member.role} — ${settings.dealerName}`}
                        width={450}
                        height={600}
                        loading="lazy"
                      />
                    </div>
                    <div className="team-editorial-body">
                      {member.name && <span className="team-role-sub">{member.role}</span>}
                      <h3>{member.name || member.role}</h3>
                      <p>{member.bio}</p>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="team-wa-action"
                      >
                        <MessageCircle size={15} aria-hidden="true" />
                        Chat {member.role.split(' ')[0]}
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 4. Cabang — Peta Sindoro–Sumbing interaktif */}
      {branches.length > 0 && (
        <section id="profil-cabang" className="section profile-chapter">
          <div className="container">
            <BranchRouteMap
              branches={branches}
              settings={settings}
              title="Jaringan 3 cabang Temanggung"
              description="Seluruh cabang melayani penjualan unit, servis berkala, dan suku cadang resmi Yamaha."
            />
          </div>
        </section>
      )}

      {/* 5. Sertifikasi Resmi */}
      {hasCertifications && (
        <section id="profil-sertifikasi" className="section section-white profile-chapter">
          <div className="container">
            <div className="cert-grid">
              {settings.yacsCode && (
                <div className="cert-primary">
                  <figure className="cert-photo">
                    <img
                      src="./images/dealer/counter-servis-yacs.webp"
                      alt={`Papan tanda resmi bengkel layanan garansi ${settings.yacsCode}`}
                      width={600}
                      height={750}
                      loading="lazy"
                    />
                  </figure>
                  <div className="cert-copy">
                    <h2 className="section-title">Sertifikasi &amp; layanan resmi</h2>
                    <h3 className="cert-code tabular">{settings.yacsCode}</h3>
                    <p>
                      Bengkel pusat Yamaha Sudirman Motor Temanggung berstatus resmi Yamaha
                      Authorized Claim Shop (Bengkel Layanan Garansi) untuk penanganan
                      servis berkala dan klaim garansi resmi sesuai standar pabrikan.
                    </p>
                  </div>
                </div>
              )}

              {extraCerts.length > 0 && (
                <div className="cert-list">
                  {extraCerts.map((cert) => (
                    <article key={cert.id} className="cert-row">
                      <div>
                        <h3>{cert.title}</h3>
                        {(cert.issuer || cert.year) && (
                          <p>
                            {[cert.issuer, cert.year].filter(Boolean).join(' · ')}
                          </p>
                        )}
                      </div>
                      {cert.code && <span className="tabular">{cert.code}</span>}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 6. Warisan Yamaha (global heritage — explicitly contextualized) */}
      {heritage.length > 0 && (
        <div id="profil-warisan" className="profile-chapter">
          <HeritageSection heritage={heritage} />
        </div>
      )}

      {/* 7. Kontak pembelian armada / instansi — hanya tampil jika diisi di Admin */}
      {hasFleet && fleet && (
        <section id="profil-armada" className="section section-white profile-chapter">
          <div className="container fleet-box">
            <div>
              <h2 className="section-title">
                {fleet.title || 'Pembelian armada & instansi'}
              </h2>
              <p className="landing-sub" style={{ maxWidth: '58ch', marginTop: 10 }}>
                {fleet.description ||
                  'Konsultasikan pengadaan unit operasional untuk instansi, perusahaan, atau koperasi di Kabupaten Temanggung.'}
              </p>
              {fleet.contactName && (
                <p className="fleet-pic">Penanggung jawab: {fleet.contactName}</p>
              )}
            </div>
            <div className="fleet-actions">
              {fleet.whatsapp && (
                <a
                  href={buildWhatsAppUrl(
                    fleet.whatsapp,
                    `Halo ${fleet.contactName || settings.dealerName}, saya ingin konsultasi pengadaan armada/instansi motor Yamaha.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  WhatsApp Armada
                </a>
              )}
              {fleet.email && (
                <a href={`mailto:${fleet.email}`} className="btn btn-outline">
                  <Mail size={16} aria-hidden="true" />
                  {fleet.email}
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 8. Ulasan Pelanggan */}
      {reviews.length > 0 && (
        <section id="profil-ulasan" className="section profile-chapter">
          <div className="container">
            <div className="landing-head">
              <div>
                <h2 className="section-title">Ulasan pelanggan Temanggung</h2>
                <p className="landing-sub">
                  Pengalaman pembelian dan servis di jaringan Sudirman Motor.
                </p>
              </div>
              {settings.googleReviewsUrl && (
                <a
                  href={settings.googleReviewsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="plain-link"
                >
                  Lihat di Google Maps
                </a>
              )}
            </div>

            <div className="reviews-plain-grid">
              {reviews.map((rev) => (
                <article key={rev.id} className="review-plain-item">
                  <div
                    className="review-stars-dark"
                    role="img"
                    aria-label={`Nilai ${rev.rating} dari 5`}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        fill={i < rev.rating ? 'currentColor' : 'none'}
                        strokeWidth={1.8}
                      />
                    ))}
                  </div>
                  <p>“{rev.comment}”</p>
                  <div className="review-plain-meta">
                    <strong>{rev.authorName}</strong>
                    <span>
                      {rev.district} · {rev.motorcycleModel} · {rev.dateLabel}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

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

            <div
              className="lightbox-media"
              onTouchStart={(e) => {
                lightboxTouchX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (lightboxTouchX.current === null) return;
                const delta =
                  (e.changedTouches[0]?.clientX ?? lightboxTouchX.current) -
                  lightboxTouchX.current;
                lightboxTouchX.current = null;
                if (Math.abs(delta) < 42) return;
                setLightboxIdx(
                  delta < 0
                    ? (lightboxIdx + 1) % filteredGallery.length
                    : (lightboxIdx - 1 + filteredGallery.length) % filteredGallery.length
                );
              }}
            >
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
              <span className="lightbox-cat">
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
