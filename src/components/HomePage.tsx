import { useMemo, useState } from 'react';
import { MessageCircle, Star } from 'lucide-react';
import BranchRouteMap from './BranchRouteMap';
import Hero from './Hero';
import {
  buildWhatsAppUrl,
  calculateMonthlyInstallment,
  formatRupiah,
  getActivePromotions,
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
}: HomePageProps) {
  const [selectedCat, setSelectedCat] = useState<'ALL' | MotorcycleCategory>('ALL');
  const [budgetId, setBudgetId] = useState<BudgetRangeId>('all');

  const activePromotions = useMemo(
    () => getActivePromotions(promotions),
    [promotions]
  );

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

  // Strictly verifiable stats only — derived from live JSON or admin-entered verifiedStats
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

  return (
    <>
      {/* 1. Hero — concrete Temanggung message + real portrait & unstretched unit */}
      <Hero
        settings={settings}
        motorcycles={motorcycles}
        onSelectMotorcycle={onSelectMotorcycle}
      />

      {/* 2. Pencari Motor — kategori & budget cicilan/bulan */}
      <section id="pencari-motor" className="section landing-band">
        <div className="container">
          <div className="landing-head">
            <div>
              <h2 className="section-title">Cari motor sesuai kebutuhan &amp; cicilan</h2>
              <p className="landing-sub">
                Estimasi cicilan dihitung untuk tenor 35 bulan dengan DP minimum melalui{' '}
                {defaultLeasing.name}.
              </p>
            </div>
            <a href="#/motor" className="plain-link">
              Lihat katalog lengkap ({motorcycles.length})
            </a>
          </div>

          <div className="finder-controls">
            <div className="finder-group">
              <span className="finder-label">Kategori</span>
              <div className="finder-chips" role="tablist" aria-label="Pilih kategori motor">
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedCat === 'ALL'}
                  className={`finder-chip ${selectedCat === 'ALL' ? 'active' : ''}`}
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
                    className={`finder-chip ${selectedCat === cat ? 'active' : ''}`}
                    onClick={() => setSelectedCat(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="finder-group">
              <span className="finder-label">Budget cicilan / bulan</span>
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
            <div className="finder-results mobile-snap-row">
              {displayMotos.map(({ moto, estMonthly }) => (
                <article key={moto.id} className="finder-row-card">
                  <button
                    type="button"
                    className="finder-img-wrap"
                    onClick={() => onSelectMotorcycle(moto)}
                    aria-label={`Detail ${moto.name}`}
                  >
                    <img
                      src={moto.image}
                      alt={`Yamaha ${moto.name}`}
                      width={360}
                      height={240}
                      loading="lazy"
                    />
                  </button>
                  <div className="finder-body">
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
                    <div className="finder-prices tabular">
                      <strong>{formatRupiah(estMonthly)}/bln</strong>
                      <span>OTR {formatRupiah(moto.otrPrice)}</span>
                    </div>
                    <div className="finder-actions">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => onSelectMotorcycle(moto)}
                      >
                        Spesifikasi
                      </button>
                      <button
                        type="button"
                        className="btn btn-link-sm"
                        onClick={() => onSimulateCredit(moto)}
                      >
                        Hitung cicilan
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {filteredMotos.length > displayMotos.length && (
            <p className="finder-more-note">
              Menampilkan {displayMotos.length} dari {filteredMotos.length} unit yang cocok.{' '}
              <a href="#/motor" className="plain-link">
                Buka semua di halaman Motor
              </a>
            </p>
          )}
        </div>
      </section>

      {/* 3. Promo aktif — otomatis tersembunyi jika seluruh promo sudah kedaluwarsa */}
      {activePromotions.length > 0 && (
        <section id="promo-aktif" className="section section-white landing-band">
          <div className="container">
            <div className="landing-head">
              <div>
                <h2 className="section-title">Promo aktif saat ini</h2>
                <p className="landing-sub">
                  Program yang sudah melewati tanggal berlaku otomatis tidak ditampilkan.
                </p>
              </div>
              <a href="#/kredit/promo" className="plain-link">
                Semua promo ({activePromotions.length})
              </a>
            </div>

            <div className="promo-ledger">
              {activePromotions.map((promo) => (
                <article key={promo.id} className="promo-ledger-row">
                  <div className="promo-ledger-main">
                    <h3>{promo.title}</h3>
                    <p>{promo.subtitle}</p>
                    <span className="promo-ledger-meta tabular">
                      {promo.discountLabel} · Kode {promo.promoCode} · s/d {promo.validUntil}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => onUsePromo(promo)}
                  >
                    Pakai di simulasi
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Servis & spare part — foto bengkel asli */}
      <section id="servis-sparepart" className="section landing-band">
        <div className="container service-split-v2">
          <div className="service-split-photos">
            <figure className="service-main-photo">
              <img
                src={settings.workshopImage}
                alt={`Bengkel resmi ${settings.dealerName} Temanggung dengan mekanik berseragam`}
                width={640}
                height={480}
                loading="lazy"
              />
            </figure>
            <figure className="service-side-photo">
              <img
                src="./images/dealer/sparepart-yamalube.webp"
                alt="Rak suku cadang asli Yamaha Genuine Parts dan oli Yamalube"
                width={320}
                height={400}
                loading="lazy"
              />
            </figure>
          </div>

          <div className="service-split-copy">
            <h2 className="section-title">
              Servis resmi, klaim garansi, dan spare part asli
            </h2>
            <p className="landing-sub" style={{ maxWidth: '52ch' }}>
              {settings.yacsCode ? (
                <>
                  Bengkel kami terdaftar sebagai <strong>{settings.yacsCode}</strong>{' '}
                  (Yamaha Authorized Claim Shop). Ditangani mekanik resmi untuk servis
                  berkala, layanan kunjung SKY ke rumah, serta stok oli Yamalube dan
                  Yamaha Genuine Parts.
                </>
              ) : (
                'Ditangani mekanik resmi untuk servis berkala, layanan kunjung SKY ke rumah, serta stok oli Yamalube dan Yamaha Genuine Parts.'
              )}
            </p>

            <ul className="service-plain-list">
              <li>Servis berkala / KSG dengan booking jadwal agar tidak menunggu lama</li>
              <li>Klaim garansi resmi dan pengecekan injeksi di bengkel pusat</li>
              <li>Layanan kunjung SKY untuk area Kabupaten Temanggung</li>
              <li>Stok fast moving, CVT, kampas rem, ban, aki, dan oli Yamalube asli</li>
            </ul>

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

      {/* 5. Peta cabang — elemen khas interaktif Sindoro–Sumbing */}
      <section id="peta-cabang" className="section section-white landing-band">
        <div className="container">
          <BranchRouteMap branches={branches} settings={settings} />
        </div>
      </section>

      {/* 6. Ulasan & angka yang bisa diverifikasi */}
      <section id="ulasan-fakta" className="section section-dark landing-band">
        <div className="container">
          <div className="verified-strip">
            <div className="verified-lead">
              <h2 className="section-title">Fakta dealer &amp; cerita pelanggan</h2>
              <p className="verified-note">
                Hanya angka yang bersumber langsung dari data katalog, jaringan cabang, dan
                status resmi bengkel.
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

            <dl className="verified-metrics">
              {verifiedFacts.map((item, idx) => (
                <div key={`${item.label}-${idx}`}>
                  <dt className="tabular">{item.value}</dt>
                  <dd>{item.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {reviews.length > 0 && (
            <div className="reviews-editorial-row">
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

          <div className="closing-profile-link">
            <a href="#/profil" className="btn btn-outline-light">
              Baca profil lengkap dealer &amp; kenali tim kami
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
