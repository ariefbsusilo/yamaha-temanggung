import { useMemo, useState, type CSSProperties } from 'react';
import { Check, Copy, MessageCircle, Star } from 'lucide-react';
import BranchRouteMap from './BranchRouteMap';
import Hero from './Hero';
import {
  buildWhatsAppUrl,
  calculateMonthlyInstallment,
  formatRupiah,
  getActivePromotions,
  getPromoDaysRemaining,
} from '../lib/dataStore';
import {
  CATEGORY_OPTIONS,
  type Branch,
  type DealerSettings,
  type LeasingPartner,
  type Motorcycle,
  type MotorcycleCategory,
  type Promotion,
  type Review,
} from '../types';

interface HomePageProps {
  settings: DealerSettings;
  motorcycles: Motorcycle[];
  promotions: Promotion[];
  branches: Branch[];
  reviews: Review[];
  defaultLeasing: LeasingPartner;
  onSelectMotorcycle: (moto: Motorcycle) => void;
  onUsePromo: (promo: Promotion) => void;
  onSimulateCredit: (moto: Motorcycle) => void;
  onOpenMatcher: () => void;
  onNotify: (message: string) => void;
}

type BudgetRangeId = 'all' | 'under-800' | '800-1200' | '1200-1800' | 'over-1800';

const BUDGET_RANGES: {
  id: BudgetRangeId;
  label: string;
  min: number;
  max: number;
}[] = [
  { id: 'all', label: 'Semua cicilan', min: 0, max: Infinity },
  { id: 'under-800', label: '< Rp 800 rb', min: 0, max: 800_000 },
  { id: '800-1200', label: 'Rp 800 rb – 1,2 jt', min: 800_000, max: 1_200_000 },
  { id: '1200-1800', label: 'Rp 1,2 – 1,8 jt', min: 1_200_000, max: 1_800_000 },
  { id: 'over-1800', label: '> Rp 1,8 jt', min: 1_800_000, max: Infinity },
];

export default function HomePage({
  settings,
  motorcycles,
  promotions,
  branches,
  reviews,
  defaultLeasing,
  onSelectMotorcycle,
  onUsePromo,
  onSimulateCredit,
  onOpenMatcher,
  onNotify,
}: HomePageProps) {
  const [selectedCat, setSelectedCat] = useState<'ALL' | MotorcycleCategory>('ALL');
  const [budgetId, setBudgetId] = useState<BudgetRangeId>('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [activeColors, setActiveColors] = useState<Record<string, number>>({});
  const [serviceStoryIdx, setServiceStoryIdx] = useState(0);

  const activePromotions = useMemo(
    () => getActivePromotions(promotions),
    [promotions]
  );

  const serviceStories = useMemo(
    () => [
      {
        title: 'Servis berkala & KSG dengan booking jadwal tanpa antre panjang',
        caption: 'Area servis & pit resmi pusat Temanggung',
        image: settings.workshopImage || './images/dealer/bengkel-pit.webp',
        sideImage: './images/dealer/sparepart-yamalube.webp',
        sideCaption: 'Oli Yamalube & YGP',
        alt: `Bengkel resmi ${settings.dealerName} Temanggung dengan mekanik berseragam`,
      },
      {
        title: 'Klaim garansi resmi dan pengecekan injeksi di bengkel pusat',
        caption: settings.yacsCode
          ? `Counter layanan & klaim garansi ${settings.yacsCode}`
          : 'Counter layanan bengkel & klaim garansi resmi',
        image: './images/dealer/counter-servis-yacs.webp',
        sideImage: './images/dealer/ruang-tunggu-utama.webp',
        sideCaption: 'Ruang tunggu pelanggan',
        alt: `Counter servis dan klaim garansi ${settings.dealerName}`,
      },
      {
        title: 'Layanan kunjung SKY ke rumah atau kantor wilayah Temanggung',
        caption: 'Deretan pit servis siap melayani perawatan harian',
        image: './images/dealer/bengkel-wide.webp',
        sideImage: './images/dealer/bengkel-pit.webp',
        sideCaption: 'Mekanik bersertifikat',
        alt: `Area pit bengkel resmi ${settings.dealerName}`,
      },
      {
        title: 'Stok fast moving, CVT, kampas rem, ban, aki, dan oli Yamalube asli',
        caption: 'Rak suku cadang asli Yamaha Genuine Parts & Yamalube',
        image: './images/dealer/sparepart-yamalube.webp',
        sideImage: './images/dealer/counter-servis-yacs.webp',
        sideCaption: 'Layanan suku cadang',
        alt: 'Rak suku cadang asli Yamaha Genuine Parts dan oli Yamalube',
      },
    ],
    [settings.workshopImage, settings.dealerName, settings.yacsCode]
  );

  const activeServiceStory = serviceStories[serviceStoryIdx] || serviceStories[0];

  const motosWithEst = useMemo(
    () =>
      motorcycles.map((moto) => ({
        moto,
        estMonthly: calculateMonthlyInstallment(
          moto.otrPrice,
          moto.minDp,
          35,
          defaultLeasing.flatRateMonthly
        ),
      })),
    [motorcycles, defaultLeasing.flatRateMonthly]
  );

  const filteredMotos = useMemo(() => {
    const range = BUDGET_RANGES.find((r) => r.id === budgetId) || BUDGET_RANGES[0];
    return motosWithEst.filter(({ moto, estMonthly }) => {
      const catOk = selectedCat === 'ALL' || moto.category === selectedCat;
      const budgetOk =
        range.id === 'all' || (estMonthly >= range.min && estMonthly < range.max);
      return catOk && budgetOk;
    });
  }, [motosWithEst, selectedCat, budgetId]);

  const serviceWaUrl = buildWhatsAppUrl(
    settings.whatsappService,
    `Halo Bengkel Resmi ${settings.dealerName} (${settings.yacsCode || 'YACS 09059'}), saya ingin tanya jadwal servis, layanan SKY, atau stok spare part Yamaha.`
  );

  const verifiedFacts = useMemo(() => {
    if (settings.verifiedStats && settings.verifiedStats.length > 0) {
      return settings.verifiedStats;
    }
    const items: { value: string; label: string; source?: string }[] = [
      { value: `${motorcycles.length}`, label: 'Model Yamaha di katalog' },
      { value: `${branches.length}`, label: 'Cabang resmi di Temanggung' },
    ];
    if (settings.yacsCode) {
      items.push({ value: settings.yacsCode, label: 'Bengkel layanan garansi resmi' });
    }
    return items;
  }, [settings.verifiedStats, settings.yacsCode, motorcycles.length, branches.length]);

  const displayMotos = filteredMotos.slice(0, 6);

  function handleCopyCode(code: string) {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    onNotify(`Kode promo ${code} disalin`);
    window.setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev));
    }, 1800);
  }

  return (
    <>
      {/* 1. Hero — immersive studio stage + real portrait switcher + model rail */}
      <Hero
        settings={settings}
        motorcycles={motorcycles}
        defaultLeasing={defaultLeasing}
        onSelectMotorcycle={onSelectMotorcycle}
        onSimulateCredit={onSimulateCredit}
      />

      {/* 2. Pencari Motor — underline category tabs + live color-switching gallery cards */}
      <section id="pencari-motor" className="section landing-band">
        <div className="container">
          <div className="landing-head">
            <div>
              <h2 className="section-title">Cari motor sesuai kebutuhan &amp; cicilan</h2>
              <p className="landing-sub">
                Estimasi cicilan tenor 35 bulan dengan DP minimum melalui{' '}
                {defaultLeasing.name}. Klik titik warna untuk melihat varian langsung.
              </p>
            </div>
            <div className="finder-head-actions">
              <button
                type="button"
                id="open-matcher-btn"
                className="btn btn-dark btn-sm"
                onClick={onOpenMatcher}
              >
                Bantu saya pilih
              </button>
              <a href="#/motor" className="plain-link">
                Semua model ({motorcycles.length})
              </a>
            </div>
          </div>

          <div className="finder-controls finder-controls-v3">
            <div className="finder-underline-bar" role="tablist" aria-label="Pilih kategori motor">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCat === 'ALL'}
                className={`finder-tab-line ${selectedCat === 'ALL' ? 'active' : ''}`}
                onClick={() => setSelectedCat('ALL')}
              >
                Semua
              </button>
              {CATEGORY_OPTIONS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCat === cat}
                  className={`finder-tab-line ${selectedCat === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCat(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="finder-budget-row">
              <span className="finder-label">Budget per bulan</span>
              <div className="finder-chips" role="tablist" aria-label="Pilih kisaran cicilan">
                {BUDGET_RANGES.map((range) => (
                  <button
                    key={range.id}
                    type="button"
                    role="tab"
                    aria-selected={budgetId === range.id}
                    className={`finder-chip budget ${budgetId === range.id ? 'active' : ''}`}
                    onClick={() => setBudgetId(range.id)}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
              <span className="finder-result-count tabular">
                {filteredMotos.length} unit cocok
              </span>
            </div>
          </div>

          {displayMotos.length === 0 ? (
            <div className="finder-empty">
              <p>Belum ada model pada kombinasi kategori dan cicilan ini.</p>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setSelectedCat('ALL');
                  setBudgetId('all');
                }}
              >
                Reset filter
              </button>
            </div>
          ) : (
            <div
              key={`${selectedCat}-${budgetId}`}
              className="finder-results finder-results-anim mobile-snap-row"
            >
              {displayMotos.map(({ moto, estMonthly }) => {
                const miniColors = (moto.colors || []).slice(0, 5);
                const selectedColorIdx = activeColors[moto.id] ?? 0;
                const chosenColor = miniColors[selectedColorIdx] || miniColors[0];
                const cardImg =
                  selectedColorIdx === 0 ? moto.image : chosenColor?.image || moto.image;

                return (
                  <article key={moto.id} className="finder-gallery-card">
                    <button
                      type="button"
                      className="finder-img-wrap finder-img-stage"
                      onClick={() => onSelectMotorcycle(moto)}
                      aria-label={`Detail ${moto.name}`}
                    >
                      <img
                        src={cardImg}
                        alt={`Yamaha ${moto.name}${chosenColor ? ` warna ${chosenColor.name}` : ''}`}
                        width={360}
                        height={240}
                        loading="lazy"
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (img.src !== moto.image) img.src = moto.image;
                        }}
                      />
                      <span className="finder-floor-shadow" aria-hidden="true" />
                    </button>
                    <div className="finder-gallery-body">
                      <div className="finder-title-line">
                        <h3>
                          <button
                            type="button"
                            className="finder-name-btn"
                            onClick={() => onSelectMotorcycle(moto)}
                          >
                            {moto.name}
                          </button>
                        </h3>
                        <span className="finder-cat-text">{moto.category}</span>
                      </div>

                      {miniColors.length > 1 && (
                        <div className="finder-swatches-row">
                          <div
                            className="finder-swatches"
                            role="group"
                            aria-label={`Pilihan warna ${moto.name}`}
                          >
                            {miniColors.map((col, idx) => (
                              <button
                                key={`${moto.id}-${col.name}-${idx}`}
                                type="button"
                                className={`mini-swatch ${idx === selectedColorIdx ? 'active' : ''}`}
                                style={{ '--swatch-hex': col.hex } as CSSProperties}
                                title={col.name}
                                aria-label={`Warna ${col.name}`}
                                aria-pressed={idx === selectedColorIdx}
                                onClick={() =>
                                  setActiveColors((prev) => ({ ...prev, [moto.id]: idx }))
                                }
                              />
                            ))}
                          </div>
                          {chosenColor?.name && (
                            <span className="finder-swatch-name">{chosenColor.name}</span>
                          )}
                        </div>
                      )}

                      <div className="finder-prices tabular">
                        <strong>{formatRupiah(estMonthly)}/bln</strong>
                        <span>OTR {formatRupiah(moto.otrPrice)}</span>
                      </div>
                      <div className="finder-actions">
                        <button
                          type="button"
                          className="plain-link-subtle"
                          onClick={() => onSelectMotorcycle(moto)}
                        >
                          Spesifikasi
                        </button>
                        <button
                          type="button"
                          className="btn-link-sm"
                          onClick={() => onSimulateCredit(moto)}
                        >
                          Hitung cicilan
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {filteredMotos.length > displayMotos.length && (
            <p className="finder-more-note">
              Menampilkan {displayMotos.length} dari {filteredMotos.length} unit yang cocok.{' '}
              <a href="#/motor" className="plain-link">
                Buka katalog lengkap
              </a>
            </p>
          )}
        </div>
      </section>

      {/* 3. Promo aktif — 3-column architectural ledger with honest days-remaining & copy code */}
      {activePromotions.length > 0 && (
        <section id="promo-aktif" className="section section-white landing-band">
          <div className="container">
            <div className="landing-head">
              <div>
                <h2 className="section-title">Promo aktif saat ini</h2>
                <p className="landing-sub">
                  Program yang sudah melewati masa berlaku otomatis disembunyikan.
                </p>
              </div>
              <a href="#/kredit/promo" className="plain-link">
                Semua promo ({activePromotions.length})
              </a>
            </div>

            <div className="promo-ledger">
              {activePromotions.map((promo) => {
                const isCopied = copiedCode === promo.promoCode;
                const daysLeft = getPromoDaysRemaining(promo);
                const urgencyLabel =
                  daysLeft === null
                    ? null
                    : daysLeft === 0
                      ? 'Berakhir hari ini'
                      : `Sisa ${daysLeft} hari`;

                return (
                  <article key={promo.id} className="promo-ledger-row promo-ledger-v3 promo-ledger-interactive">
                    <div className="promo-ledger-figure tabular">
                      {promo.discountLabel}
                      {urgencyLabel && (
                        <span className="promo-days-left tabular">{urgencyLabel}</span>
                      )}
                    </div>
                    <div className="promo-ledger-main">
                      <h3>{promo.title}</h3>
                      <p>{promo.subtitle}</p>
                      <div className="promo-ledger-meta-row">
                        <span className="promo-ledger-valid tabular">
                          Berlaku s/d {promo.validUntil}
                        </span>
                        <button
                          type="button"
                          className={`promo-copy-btn ${isCopied ? 'copied' : ''}`}
                          onClick={() => handleCopyCode(promo.promoCode)}
                          aria-label={`Salin kode promo ${promo.promoCode}`}
                        >
                          {isCopied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                          <span className="tabular">{isCopied ? 'Tersalin' : promo.promoCode}</span>
                        </button>
                      </div>
                    </div>
                    <div className="promo-ledger-cta">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => onUsePromo(promo)}
                      >
                        Pakai di simulasi
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 4. Servis & spare part — interactive real-photo story switcher */}
      <section id="servis-sparepart" className="section landing-band">
        <div className="container service-split-v2 service-split-v3">
          <div className="service-split-photos service-photos-stagger">
            <figure className="service-main-photo service-photo-portrait">
              <img
                key={activeServiceStory.image}
                src={activeServiceStory.image}
                alt={activeServiceStory.alt}
                width={640}
                height={800}
                loading="lazy"
                className="service-swap-img"
              />
              <figcaption>{activeServiceStory.caption}</figcaption>
            </figure>
            <figure className="service-side-photo">
              <img
                key={activeServiceStory.sideImage}
                src={activeServiceStory.sideImage}
                alt={activeServiceStory.sideCaption}
                width={320}
                height={400}
                loading="lazy"
                className="service-swap-img"
              />
              <figcaption>{activeServiceStory.sideCaption}</figcaption>
            </figure>
          </div>

          <div className="service-split-copy">
            <h2 className="section-title">
              Servis resmi, klaim garansi, dan spare part asli
            </h2>
            <p className="landing-sub" style={{ maxWidth: '50ch' }}>
              {settings.yacsCode ? (
                <>
                  Terdaftar resmi sebagai <strong>{settings.yacsCode}</strong> (Yamaha
                  Authorized Claim Shop). Pilih layanan di bawah untuk melihat foto area
                  bengkel kami.
                </>
              ) : (
                'Pilih layanan di bawah untuk melihat foto area bengkel dan suku cadang resmi kami.'
              )}
            </p>

            <div className="service-ruled-list service-story-list" role="tablist" aria-label="Pilih sorotan layanan bengkel">
              {serviceStories.map((story, idx) => {
                const isActive = idx === serviceStoryIdx;
                return (
                  <button
                    key={story.title}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`service-story-row ${isActive ? 'active' : ''}`}
                    onClick={() => setServiceStoryIdx(idx)}
                    onMouseEnter={() => setServiceStoryIdx(idx)}
                  >
                    <span className="service-story-num tabular">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="service-story-text">{story.title}</span>
                  </button>
                );
              })}
            </div>

            <div className="service-split-actions">
              <a href="#/servis" className="btn btn-team">
                Booking servis
              </a>
              <a href="#/sparepart" className="btn btn-outline">
                Cek spare part
              </a>
              <a
                href={serviceWaUrl}
                target="_blank"
                rel="noreferrer"
                className="plain-link"
              >
                <MessageCircle size={15} aria-hidden="true" />
                Chat bengkel
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Peta cabang — Sindoro–Sumbing topographic interactive map */}
      <section id="peta-cabang" className="section section-white landing-band">
        <div className="container">
          <BranchRouteMap branches={branches} settings={settings} />
        </div>
      </section>

      {/* 6. Fakta terverifikasi & ulasan — sculptural dark editorial closing band */}
      <section id="ulasan-fakta" className="section section-dark landing-band">
        <div className="container">
          <div className="verified-strip verified-strip-v3">
            <div className="verified-lead">
              <h2 className="section-title">Fakta dealer &amp; cerita pelanggan</h2>
              <p className="verified-note">
                Angka di samping ditarik langsung dari katalog aktif, daftar cabang resmi,
                dan status bengkel terverifikasi.
              </p>
              {settings.googleReviewsUrl && (
                <a
                  href={settings.googleReviewsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="plain-link-light"
                >
                  Lihat ulasan di Google Maps
                </a>
              )}
            </div>

            <dl className="verified-metrics verified-metrics-v3">
              {verifiedFacts.map((item, idx) => (
                <div key={`${item.label}-${idx}`}>
                  <dt className="tabular">{item.value}</dt>
                  <dd>{item.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {reviews.length > 0 && (
            <div className="reviews-editorial-row reviews-editorial-v3">
              {reviews.slice(0, 3).map((rev) => (
                <article key={rev.id} className="review-editorial-item">
                  <div
                    className="review-stars-v2"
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
                  <blockquote>“{rev.comment}”</blockquote>
                  <footer>
                    <strong>{rev.authorName}</strong>
                    <span>
                      {rev.district} · {rev.motorcycleModel}
                    </span>
                  </footer>
                </article>
              ))}
            </div>
          )}

          <div className="closing-profile-link closing-dock">
            <a href="#/profil" className="btn btn-outline-light">
              Baca profil lengkap dealer &amp; kenali tim kami
            </a>
            <nav className="closing-quick-nav" aria-label="Akses cepat halaman">
              <a href="#/motor">Katalog motor</a>
              <a href="#/servis">Booking servis</a>
              <a href="#/sparepart">Spare part</a>
              <a href="#/kredit">Simulasi kredit</a>
            </nav>
          </div>
        </div>
      </section>
    </>
  );
}
