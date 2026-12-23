import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import {
  buildWhatsAppUrl,
  calculateMonthlyInstallment,
  formatRupiah,
  generateRefCode,
} from '../lib/dataStore';
import {
  TEMANGGUNG_DISTRICTS,
  TENOR_OPTIONS,
  type DealerSettings,
  type Motorcycle,
  type SavedInquiry,
} from '../types';

interface CreditCalculatorProps {
  motorcycles: Motorcycle[];
  settings: DealerSettings;
  selectedMotoId?: string;
  selectedVariantName?: string;
  promoCode?: string;
  onSaveInquiry: (inquiry: SavedInquiry) => void;
}

export default function CreditCalculator({
  motorcycles,
  settings,
  selectedMotoId,
  selectedVariantName,
  promoCode: incomingPromo,
  onSaveInquiry,
}: CreditCalculatorProps) {
  const [motoId, setMotoId] = useState(
    selectedMotoId || motorcycles[0]?.id || ''
  );
  const [variantName, setVariantName] = useState(selectedVariantName || '');
  const [dpAmount, setDpAmount] = useState(5000000);
  const [tenor, setTenor] = useState<number>(35);
  const [leasingId, setLeasingId] = useState(
    settings.leasingPartners[0]?.id || ''
  );

  // Application form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState(TEMANGGUNG_DISTRICTS[0]);
  const [promoCode, setPromoCode] = useState(incomingPromo || '');
  const [notes, setNotes] = useState('');
  const [submittedRef, setSubmittedRef] = useState<{
    code: string;
    waUrl: string;
  } | null>(null);

  const selectedMoto = useMemo(
    () => motorcycles.find((m) => m.id === motoId) || motorcycles[0],
    [motorcycles, motoId]
  );

  const activeVariant = useMemo(() => {
    if (!selectedMoto) return { name: '-', price: 0 };
    const found = selectedMoto.variants.find((v) => v.name === variantName);
    return found || selectedMoto.variants[0] || {
      name: selectedMoto.name,
      price: selectedMoto.otrPrice,
    };
  }, [selectedMoto, variantName]);

  const activeLeasing = useMemo(
    () =>
      settings.leasingPartners.find((l) => l.id === leasingId) ||
      settings.leasingPartners[0] || {
        id: 'default',
        name: 'BAF Finance',
        flatRateMonthly: 0.0175,
      },
    [settings.leasingPartners, leasingId]
  );

  useEffect(() => {
    if (selectedMotoId) {
      setMotoId(selectedMotoId);
      if (selectedVariantName) {
        setVariantName(selectedVariantName);
      } else {
        const m = motorcycles.find((x) => x.id === selectedMotoId);
        if (m) setVariantName(m.variants[0]?.name || m.name);
      }
    }
  }, [selectedMotoId, selectedVariantName, motorcycles]);

  useEffect(() => {
    if (incomingPromo) setPromoCode(incomingPromo);
  }, [incomingPromo]);

  useEffect(() => {
    if (!selectedMoto) return;
    const min = Math.max(1000000, Math.round(selectedMoto.minDp / 100000) * 100000);
    const max = Math.round((activeVariant.price * 0.65) / 100000) * 100000;
    setDpAmount((prev) => {
      if (prev < min) return min;
      if (prev > max) return max;
      return prev;
    });
  }, [selectedMoto, activeVariant.price]);

  const minDp = selectedMoto ? selectedMoto.minDp : 2000000;
  const maxDp = Math.max(minDp + 1000000, Math.round((activeVariant.price * 0.65) / 100000) * 100000);
  const principal = Math.max(0, activeVariant.price - dpAmount);
  const monthlyInstallment = calculateMonthlyInstallment(
    activeVariant.price,
    dpAmount,
    tenor,
    activeLeasing.flatRateMonthly
  );
  const dpPercent = activeVariant.price > 0 ? Math.round((dpAmount / activeVariant.price) * 100) : 0;

  function handlePresetDp(percent: number) {
    const raw = Math.round((activeVariant.price * percent) / 100000) * 100000;
    setDpAmount(Math.min(maxDp, Math.max(minDp, raw)));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedMoto || !fullName.trim() || !phone.trim()) return;

    const refCode = generateRefCode('KRD');
    const message = [
      `Halo ${settings.dealerName}, saya ingin mengajukan kredit motor Yamaha:`,
      ``,
      `Kode Pengajuan: ${refCode}`,
      `Nama: ${fullName.trim()}`,
      `No. WhatsApp: ${phone.trim()}`,
      `Kecamatan: ${district}`,
      ``,
      `Unit: Yamaha ${selectedMoto.name} — ${activeVariant.name}`,
      `Harga OTR: ${formatRupiah(activeVariant.price)}`,
      `Uang Muka (DP): ${formatRupiah(dpAmount)} (${dpPercent}%)`,
      `Tenor: ${tenor} bulan`,
      `Estimasi Cicilan: ${formatRupiah(monthlyInstallment)}/bln`,
      `Leasing Pilihan: ${activeLeasing.name}`,
      promoCode.trim() ? `Kode Promo: ${promoCode.trim().toUpperCase()}` : null,
      notes.trim() ? `Catatan: ${notes.trim()}` : null,
      ``,
      `Mohon dibantu perhitungan resmi dan proses survei di Temanggung. Terima kasih.`,
    ]
      .filter(Boolean)
      .join('\n');

    const waUrl = buildWhatsAppUrl(settings.whatsappSales, message);
    setSubmittedRef({ code: refCode, waUrl });

    onSaveInquiry({
      id: `${Date.now()}`,
      type: 'Kredit',
      referenceCode: refCode,
      summary: `${selectedMoto.name} — ${activeVariant.name}`,
      detail: `DP ${formatRupiah(dpAmount)} · ${tenor} bln · Est. ${formatRupiah(monthlyInstallment)}/bln`,
      createdAt: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    });

    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }

  if (!selectedMoto) return null;

  return (
    <section id="kredit" className="section section-white">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">Simulasi Kredit Transparan</span>
            <h2 className="section-title">Hitung Angsuran Sesuai Budget Anda</h2>
          </div>
          <p className="section-subtitle">
            Pilih unit, varian, DP, dan tenor secara real-time. Angka merupakan estimasi;
            tim sales kami siap membantu hitungan promo terbaik lewat WhatsApp.
          </p>
        </div>

        <div className="credit-grid">
          <div className="panel-card">
            <div className="field-grid">
              <div className="field">
                <label htmlFor="credit-moto-select" className="field-label">
                  Model Motor Yamaha
                </label>
                <select
                  id="credit-moto-select"
                  className="select"
                  value={motoId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setMotoId(nextId);
                    const nextMoto = motorcycles.find((m) => m.id === nextId);
                    if (nextMoto) {
                      setVariantName(nextMoto.variants[0]?.name || nextMoto.name);
                      setDpAmount(nextMoto.minDp);
                    }
                  }}
                >
                  {motorcycles.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="credit-variant-select" className="field-label">
                  Varian / Tipe
                </label>
                <select
                  id="credit-variant-select"
                  className="select"
                  value={activeVariant.name}
                  onChange={(e) => setVariantName(e.target.value)}
                >
                  {selectedMoto.variants.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.name} — {formatRupiah(v.price)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field field-full">
                <label htmlFor="credit-dp-slider" className="field-label">
                  <span>Uang Muka (DP)</span>
                  <strong className="tabular" style={{ color: 'var(--ink-primary)' }}>
                    {formatRupiah(dpAmount)} ({dpPercent}%)
                  </strong>
                </label>
                <input
                  id="credit-dp-slider"
                  type="range"
                  className="range-slider"
                  min={minDp}
                  max={maxDp}
                  step={100000}
                  value={dpAmount}
                  onChange={(e) => setDpAmount(Number(e.target.value))}
                />
                <div className="dp-presets">
                  {[0.1, 0.15, 0.2, 0.3, 0.4].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      className="pill-btn"
                      onClick={() => handlePresetDp(pct)}
                    >
                      DP {Math.round(pct * 100)}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="field field-full">
                <div className="field-label">Pilihan Tenor (Bulan)</div>
                <div className="dp-presets" style={{ marginTop: 2 }}>
                  {TENOR_OPTIONS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      id={`tenor-btn-${t}`}
                      className={`pill-btn ${tenor === t ? 'active' : ''}`}
                      onClick={() => setTenor(t)}
                    >
                      {t} Bln
                    </button>
                  ))}
                </div>
              </div>

              <div className="field field-full">
                <label htmlFor="credit-leasing-select" className="field-label">
                  Mitra Pembiayaan (Leasing)
                </label>
                <select
                  id="credit-leasing-select"
                  className="select"
                  value={activeLeasing.id}
                  onChange={(e) => setLeasingId(e.target.value)}
                >
                  {settings.leasingPartners.map((lp) => (
                    <option key={lp.id} value={lp.id}>
                      {lp.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <table className="tenor-table" aria-label="Perbandingan cicilan semua tenor">
              <thead>
                <tr>
                  <th>Tenor</th>
                  <th>Estimasi Cicilan / Bln</th>
                  <th>Total Pembayaran</th>
                </tr>
              </thead>
              <tbody>
                {TENOR_OPTIONS.map((t) => {
                  const monthly = calculateMonthlyInstallment(
                    activeVariant.price,
                    dpAmount,
                    t,
                    activeLeasing.flatRateMonthly
                  );
                  return (
                    <tr
                      key={t}
                      className={t === tenor ? 'selected-row' : ''}
                      onClick={() => setTenor(t)}
                    >
                      <td>{t} bulan</td>
                      <td>{formatRupiah(monthly)}</td>
                      <td>{formatRupiah(dpAmount + monthly * t)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="panel-card">
            <div className="credit-result-header">
              <div className="credit-result-caption">
                Estimasi Angsuran — {activeLeasing.name}
              </div>
              <div id="credit-monthly-output" className="credit-result-amount">
                {formatRupiah(monthlyInstallment)} <span>/ bulan</span>
              </div>
              <div className="credit-summary-meta">
                <div>
                  <small>Harga OTR</small>
                  <strong>{formatRupiah(activeVariant.price)}</strong>
                </div>
                <div>
                  <small>Pokok Pinjaman</small>
                  <strong>{formatRupiah(principal)}</strong>
                </div>
                <div>
                  <small>Tenor Dipilih</small>
                  <strong>{tenor} Bulan</strong>
                </div>
              </div>
            </div>

            <h3 style={{ fontSize: 19, marginBottom: 4 }}>Ajukan Kredit Resmi</h3>
            <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', marginBottom: 18 }}>
              Isi data singkat di bawah. Rincian simulasi otomatis terkirim ke tim sales
              WhatsApp resmi {settings.dealerName}.
            </p>

            <form onSubmit={handleSubmit} className="field-grid">
              <div className="field">
                <label htmlFor="credit-name" className="field-label">
                  Nama Lengkap
                </label>
                <input
                  id="credit-name"
                  type="text"
                  className="input"
                  required
                  placeholder="Contoh: Hendra Wijaya"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="credit-phone" className="field-label">
                  Nomor WhatsApp
                </label>
                <input
                  id="credit-phone"
                  type="tel"
                  className="input"
                  required
                  placeholder="0812xxxxxxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="credit-district" className="field-label">
                  Kecamatan (Temanggung)
                </label>
                <select
                  id="credit-district"
                  className="select"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                >
                  {TEMANGGUNG_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="credit-promo" className="field-label">
                  Kode Promo (Opsional)
                </label>
                <input
                  id="credit-promo"
                  type="text"
                  className="input mono"
                  placeholder="YSM-MAXI3X"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                />
              </div>

              <div className="field field-full">
                <label htmlFor="credit-notes" className="field-label">
                  Catatan Tambahan (Opsional)
                </label>
                <textarea
                  id="credit-notes"
                  className="textarea"
                  placeholder="Misalnya: ingin warna Magma Black atau tukar tambah motor lama..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {submittedRef && (
                <div className="field field-full">
                  <div className="status-box success">
                    <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <strong>Pengajuan tersimpan ({submittedRef.code}).</strong>{' '}
                      Jika WhatsApp belum terbuka otomatis,{' '}
                      <a
                        href={submittedRef.waUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{ textDecoration: 'underline', fontWeight: 700 }}
                      >
                        klik di sini untuk mengirim pesan
                      </a>
                      .
                    </div>
                  </div>
                </div>
              )}

              <div className="field field-full">
                <button
                  type="submit"
                  id="credit-submit-btn"
                  className="btn btn-whatsapp btn-lg"
                  style={{ width: '100%' }}
                >
                  <MessageCircle size={18} />
                  Kirim Pengajuan Kredit via WhatsApp
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
