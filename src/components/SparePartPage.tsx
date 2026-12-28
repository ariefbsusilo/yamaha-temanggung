import { useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle, ShieldCheck } from 'lucide-react';
import { buildWhatsAppUrl, generateRefCode } from '../lib/dataStore';
import type { Branch, DealerSettings, Motorcycle, SavedInquiry } from '../types';

interface SparePartPageProps {
  settings: DealerSettings;
  branches: Branch[];
  motorcycles: Motorcycle[];
  onSaveInquiry: (inquiry: SavedInquiry) => void;
}

type PartCategory =
  | 'Oli Yamalube'
  | 'Fast Moving'
  | 'CVT & Transmisi'
  | 'Rem & Rantai'
  | 'Ban & Aki'
  | 'Aksesoris Resmi';

interface GenuinePartItem {
  id: string;
  category: PartCategory;
  name: string;
  compatibility: string;
  note: string;
}

const PART_CATEGORIES: PartCategory[] = [
  'Oli Yamalube',
  'Fast Moving',
  'CVT & Transmisi',
  'Rem & Rantai',
  'Ban & Aki',
  'Aksesoris Resmi',
];

const GENUINE_PARTS: GenuinePartItem[] = [
  {
    id: 'oil-super-matic',
    category: 'Oli Yamalube',
    name: 'Yamalube Super Matic',
    compatibility: 'MAXi Series (NMAX, Aerox, Lexi, XMAX)',
    note: 'Oli sintetik penuh 10W-40 untuk performa mesin matic premium.',
  },
  {
    id: 'oil-power-matic',
    category: 'Oli Yamalube',
    name: 'Yamalube Power Matic / Matic',
    compatibility: 'Grand Filano, Fazzio, Gear, Mio M3, FreeGo',
    note: 'Pelumas harian resmi untuk menjaga efisiensi Blue Core.',
  },
  {
    id: 'oil-sport',
    category: 'Oli Yamalube',
    name: 'Yamalube Super Sport & Sport',
    compatibility: 'R15, MT-15, XSR 155, Vixion, R25, MT-25',
    note: 'Formulasi khusus kopling basah dan putaran mesin tinggi.',
  },
  {
    id: 'oil-gear',
    category: 'Oli Yamalube',
    name: 'Yamalube Gear Motor Oil',
    compatibility: 'Seluruh Matic & MAXi Yamaha',
    note: 'Pelindung rasio gardan halus untuk penggantian berkala.',
  },
  {
    id: 'fm-busi',
    category: 'Fast Moving',
    name: 'Busi Original NGK / Denso YGP',
    compatibility: 'Semua lini matic, moped & sport Yamaha',
    note: 'Pengapian stabil dan irit bahan bakar sesuai standar pabrikan.',
  },
  {
    id: 'fm-filter-udara',
    category: 'Fast Moving',
    name: 'Filter Udara & Saringan Oli',
    compatibility: 'Tersedia sesuai kode rangka / tipe unit',
    note: 'Menjaga ruang bakar bersih dari debu jalanan.',
  },
  {
    id: 'cvt-vbelt',
    category: 'CVT & Transmisi',
    name: 'V-Belt & Roller Set Original',
    compatibility: 'NMAX, Aerox, Lexi, Filano, Fazzio, Mio, Gear',
    note: 'Paket tarikan halus dan usia pakai lebih tahan lama.',
  },
  {
    id: 'cvt-kampas-ganda',
    category: 'CVT & Transmisi',
    name: 'Kampas Ganda & Mangkok Kopling',
    compatibility: 'Seluruh lini matic Yamaha',
    note: 'Mengurangi getaran awal dan menjaga akselerasi responsif.',
  },
  {
    id: 'br-kampas-rem',
    category: 'Rem & Rantai',
    name: 'Kampas Rem Depan & Belakang YGP',
    compatibility: 'Cakram (dispad) & tromol semua model',
    note: 'Daya cengkeram presisi tanpa merusak piringan cakram.',
  },
  {
    id: 'br-rantai-gir',
    category: 'Rem & Rantai',
    name: 'Kit Rantai & Gir Set Original',
    compatibility: 'MX King, R15, Vixion, XSR 155, WR 155 R, Vega, Jupiter',
    note: 'Presisi baja pabrikan untuk berkendara harian maupun touring.',
  },
  {
    id: 'ba-ban',
    category: 'Ban & Aki',
    name: 'Ban Tubeless Standar Pabrikan',
    compatibility: 'Ring 12, 13, 14 & 17 sesuai tipe Yamaha',
    note: 'Pilihan profil resmi dengan pemasangan di bengkel.',
  },
  {
    id: 'ba-aki',
    category: 'Ban & Aki',
    name: 'Aki Kering (MF) Original',
    compatibility: 'Tipe GTZ4V, GTZ6V, YTZ7V & lainnya',
    note: 'Arus stabil untuk fitur Y-Connect, keyless, dan starter.',
  },
  {
    id: 'acc-aksesoris',
    category: 'Aksesoris Resmi',
    name: 'Aksesoris Resmi & Body Panel',
    compatibility: 'Windshield, rack, cover bodi original YGP',
    note: 'Tersedia pemesanan warna asli sesuai kode cat motor.',
  },
  {
    id: 'acc-helm',
    category: 'Aksesoris Resmi',
    name: 'Apparel & Helm Standar SNI Yamaha',
    compatibility: 'Berbagai ukuran M, L & XL',
    note: 'Stok mengikuti ketersediaan showroom pusat Temanggung.',
  },
];

export default function SparePartPage({
  settings,
  branches,
  motorcycles,
  onSaveInquiry,
}: SparePartPageProps) {
  const [activeCategory, setActiveCategory] = useState<'ALL' | PartCategory>('ALL');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [branchName, setBranchName] = useState(
    branches[0]?.name || 'Yamaha Sudirman Motor'
  );
  const [modelName, setModelName] = useState('');
  const [requestedPart, setRequestedPart] = useState('');
  const [notes, setNotes] = useState('');
  const [submittedRef, setSubmittedRef] = useState<{
    code: string;
    waUrl: string;
  } | null>(null);

  const visibleParts = useMemo(
    () =>
      activeCategory === 'ALL'
        ? GENUINE_PARTS
        : GENUINE_PARTS.filter((p) => p.category === activeCategory),
    [activeCategory]
  );

  function handleSelectPart(part: GenuinePartItem) {
    setRequestedPart(part.name);
    document.getElementById('part-form-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !requestedPart.trim()) return;

    const refCode = generateRefCode('PRT');
    const msg = [
      `Halo Bagian Spare Part ${settings.dealerName}, saya ingin cek stok & harga:`,
      ``,
      `Kode Permintaan: ${refCode}`,
      `Nama: ${fullName.trim()}`,
      `No. WhatsApp: ${phone.trim()}`,
      `Cabang Pengambilan: ${branchName}`,
      `Item Dicari: ${requestedPart.trim()}`,
      modelName.trim() ? `Tipe Motor: Yamaha ${modelName.trim()}` : null,
      notes.trim() ? `Catatan: ${notes.trim()}` : null,
      ``,
      `Mohon info ketersediaan stok & harga resmi. Terima kasih.`,
    ]
      .filter(Boolean)
      .join('\n');

    const waUrl = buildWhatsAppUrl(settings.whatsappService, msg);
    setSubmittedRef({ code: refCode, waUrl });

    onSaveInquiry({
      id: `${Date.now()}`,
      type: 'Spare Part',
      referenceCode: refCode,
      summary: requestedPart.trim(),
      detail: `${branchName}${modelName.trim() ? ` · ${modelName.trim()}` : ''}`,
      createdAt: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    });

    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">
            Yamaha Genuine Parts &amp; Yamalube · {settings.yacsCode || 'YACS 09059'}
          </span>
          <h1 className="page-hero-title">Suku Cadang &amp; Oli Asli</h1>
          <p className="page-hero-sub">
            Seluruh suku cadang original YGP dan pelumas resmi Yamalube tersedia langsung
            di counter bengkel Sudirman Motor Temanggung.
          </p>
        </div>
      </section>

      <section className="section section-compact">
        <div className="container sparepart-layout">
          {/* Left — Visual + Filterable Genuine Part List */}
          <div>
            <div className="sparepart-photo-pair">
              <figure className="sparepart-photo-card">
                <img
                  src="./images/dealer/sparepart-yamalube.jpg"
                  alt="Rak spare part original YGP dan oli Yamalube Yamaha Sudirman Motor"
                />
                <figcaption>Gudang Spare Part &amp; Yamalube</figcaption>
              </figure>
              <figure className="sparepart-photo-card">
                <img
                  src="./images/dealer/counter-servis-yacs.jpg"
                  alt="Counter layanan bengkel dan klaim garansi YACS 09059"
                />
                <figcaption>Counter Resmi · {settings.yacsCode || 'YACS 09059'}</figcaption>
              </figure>
            </div>

            <div className="sparepart-toolbar">
              <div
                className="category-tabs"
                role="tablist"
                aria-label="Filter kategori spare part"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === 'ALL'}
                  className={`cat-tab ${activeCategory === 'ALL' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('ALL')}
                >
                  Semua ({GENUINE_PARTS.length})
                </button>
                {PART_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === cat}
                    className={`cat-tab ${activeCategory === cat ? 'active' : ''}`}
                    onClick={() => setActiveCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="sparepart-list">
              {visibleParts.map((part) => (
                <article key={part.id} className="sparepart-item">
                  <div className="sparepart-item-main">
                    <span className="sparepart-item-cat">{part.category}</span>
                    <h3>{part.name}</h3>
                    <p>{part.note}</p>
                    <span className="sparepart-item-compat">{part.compatibility}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleSelectPart(part)}
                  >
                    Cek Stok
                  </button>
                </article>
              ))}
            </div>
          </div>

          {/* Right — Clean Order / Stock Inquiry Card */}
          <aside id="part-form-card" className="panel-card sparepart-form-card">
            <div className="sparepart-trust-line">
              <ShieldCheck size={15} />
              <span>100% Original Yamaha Genuine Parts</span>
            </div>
            <h2 style={{ fontSize: 21, marginBottom: 6 }}>Cek Stok &amp; Pesan Cepat</h2>
            <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', marginBottom: 20 }}>
              Harga &amp; ketersediaan dikonfirmasi langsung oleh counter spare part kami
              melalui WhatsApp.
            </p>

            <form onSubmit={handleSubmit} className="field-grid">
              <div className="field field-full">
                <label htmlFor="part-item" className="field-label">
                  Spare Part / Oli yang Dicari
                </label>
                <input
                  id="part-item"
                  type="text"
                  className="input"
                  required
                  placeholder="Contoh: Yamalube Super Matic, V-Belt NMAX..."
                  value={requestedPart}
                  onChange={(e) => setRequestedPart(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="part-name" className="field-label">
                  Nama Lengkap
                </label>
                <input
                  id="part-name"
                  type="text"
                  className="input"
                  required
                  placeholder="Nama Anda"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="part-phone" className="field-label">
                  No. WhatsApp
                </label>
                <input
                  id="part-phone"
                  type="tel"
                  className="input"
                  required
                  placeholder="0812xxxxxxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="field field-full">
                <label htmlFor="part-model" className="field-label">
                  Tipe Motor (Opsional)
                </label>
                <input
                  id="part-model"
                  type="text"
                  className="input"
                  list="sparepart-models-list"
                  placeholder="Contoh: Aerox Alpha / Grand Filano"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                />
                <datalist id="sparepart-models-list">
                  {motorcycles.map((m) => (
                    <option key={m.id} value={m.name} />
                  ))}
                </datalist>
              </div>

              <div className="field field-full">
                <label htmlFor="part-branch" className="field-label">
                  Cabang Pengambilan / Pasang
                </label>
                <select
                  id="part-branch"
                  className="select"
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.name}>
                      {b.name} ({b.district})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field field-full">
                <label htmlFor="part-notes" className="field-label">
                  Catatan / Kode Part (Opsional)
                </label>
                <textarea
                  id="part-notes"
                  className="textarea"
                  placeholder="Tahun motor, warna cover bodi, atau minta sekaligus pasang di bengkel."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {submittedRef && (
                <div className="field field-full">
                  <div className="status-box success">
                    <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <strong>Permintaan tercatat ({submittedRef.code}).</strong>{' '}
                      <a
                        href={submittedRef.waUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{ textDecoration: 'underline', fontWeight: 700 }}
                      >
                        Buka WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              )}

              <div className="field field-full">
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%' }}
                >
                  <MessageCircle size={17} />
                  Tanya Stok via WhatsApp
                </button>
              </div>
            </form>
          </aside>
        </div>
      </section>
    </>
  );
}
