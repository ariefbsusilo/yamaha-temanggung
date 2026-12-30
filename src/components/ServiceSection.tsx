import { useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, generateRefCode } from '../lib/dataStore';
import {
  DEFAULT_SERVICE_CONFIG,
  type Branch,
  type DealerSettings,
  type Motorcycle,
  type SavedInquiry,
  type ServiceConfig,
} from '../types';

interface ServiceSectionProps {
  settings: DealerSettings;
  branches: Branch[];
  motorcycles: Motorcycle[];
  serviceConfig?: ServiceConfig;
  hideHeader?: boolean;
  onSaveInquiry: (inquiry: SavedInquiry) => void;
}

export default function ServiceSection({
  settings,
  branches,
  motorcycles,
  serviceConfig,
  hideHeader,
  onSaveInquiry,
}: ServiceSectionProps) {
  const serviceTypes =
    serviceConfig?.serviceTypes && serviceConfig.serviceTypes.length > 0
      ? serviceConfig.serviceTypes
      : DEFAULT_SERVICE_CONFIG.serviceTypes;
  const timeSlots =
    serviceConfig?.timeSlots && serviceConfig.timeSlots.length > 0
      ? serviceConfig.timeSlots
      : DEFAULT_SERVICE_CONFIG.timeSlots;

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceType, setServiceType] = useState(serviceTypes[0] || '');
  const [branchName, setBranchName] = useState(branches[0]?.name || 'Yamaha Sudirman Motor');
  const [modelName, setModelName] = useState(motorcycles[0]?.name || 'NMAX "TURBO"');
  const [plateNumber, setPlateNumber] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(timeSlots[1] || timeSlots[0] || '');
  const [skyAddress, setSkyAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submittedRef, setSubmittedRef] = useState<{
    code: string;
    waUrl: string;
  } | null>(null);

  const isSky = serviceType.toLowerCase().includes('sky');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !preferredDate) return;

    const refCode = generateRefCode('SRV');
    const msg = [
      `Halo Bengkel Resmi ${settings.dealerName}, saya ingin booking servis:`,
      ``,
      `Kode Booking: ${refCode}`,
      `Nama: ${fullName.trim()}`,
      `No. WhatsApp: ${phone.trim()}`,
      `Jenis Layanan: ${serviceType}`,
      `Cabang: ${branchName}`,
      `Tipe Motor: Yamaha ${modelName}`,
      plateNumber.trim() ? `Plat Nomor: ${plateNumber.trim().toUpperCase()}` : null,
      `Jadwal: ${preferredDate} pukul ${timeSlot}`,
      isSky && skyAddress.trim() ? `Alamat Kunjungan SKY: ${skyAddress.trim()}` : null,
      notes.trim() ? `Keluhan/Catatan: ${notes.trim()}` : null,
      ``,
      `Mohon konfirmasi ketersediaan slot mekanik. Terima kasih.`,
    ]
      .filter(Boolean)
      .join('\n');

    const waUrl = buildWhatsAppUrl(settings.whatsappService, msg);
    setSubmittedRef({ code: refCode, waUrl });

    onSaveInquiry({
      id: `${Date.now()}`,
      type: 'Servis',
      referenceCode: refCode,
      summary: `${serviceType} — ${modelName}`,
      detail: `${branchName} · ${preferredDate} ${timeSlot}`,
      createdAt: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    });

    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }

  return (
    <section id="servis" className={`section ${hideHeader ? 'section-compact' : ''}`}>
      <div className="container">
        <div className="service-grid">
          <div>
            {!hideHeader && (
              <>
                <span className="eyebrow">
                  After-Sales 3S Resmi · {settings.yacsCode || 'YACS 09059'}
                </span>
                <h2 className="section-title" style={{ marginBottom: 16 }}>
                  Bengkel Resmi, Garansi &amp; Service Kunjung Yamaha (SKY)
                </h2>
                <p style={{ color: 'var(--ink-secondary)', marginBottom: 26, fontSize: 15.5 }}>
                  Berstatus resmi <strong>Yamaha Authorized Claim Shop ({settings.yacsCode || 'YACS 09059'})</strong>,
                  ditangani teknisi berseragam resmi dengan bike lift modern, diagnosa presisi,
                  serta jaminan suku cadang asli Yamaha Genuine Parts (YGP) dan oli Yamalube.
                </p>
              </>
            )}

            <div className="service-visual service-visual-real">
              <img
                src={settings.workshopImage}
                alt="Bengkel resmi Yamaha Sudirman Motor Temanggung — mekanik berseragam merah"
              />
            </div>

            <div className="service-features">
              <div className="service-feature">
                <h4>Klaim Garansi Resmi</h4>
                <p>Status {settings.yacsCode || 'YACS 09059'} resmi untuk penanganan garansi unit Anda.</p>
              </div>
              <div className="service-feature">
                <h4>Suku Cadang Asli YGP</h4>
                <p>Stok lengkap oli Yamalube, ban resmi, dan spare part original langsung di bengkel.</p>
              </div>
              <div className="service-feature">
                <h4>Layanan SKY Jemput Bola</h4>
                <p>Mekanik datang ke rumah atau kantor Anda di area Temanggung Raya.</p>
              </div>
              <div className="service-feature">
                <h4>Tanpa Antre Lama</h4>
                <p>Slot prioritas khusus pelanggan yang melakukan booking jadwal online.</p>
              </div>
            </div>
          </div>

          <div className="panel-card">
            <h3 style={{ fontSize: 22, marginBottom: 6 }}>Booking Jadwal Servis</h3>
            <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', marginBottom: 22 }}>
              Konfirmasi langsung ke WhatsApp Bengkel Resmi tanpa perlu mengantre di lokasi.
            </p>

            <form onSubmit={handleSubmit} className="field-grid">
              <div className="field">
                <label htmlFor="srv-name" className="field-label">
                  Nama Lengkap
                </label>
                <input
                  id="srv-name"
                  type="text"
                  className="input"
                  required
                  placeholder="Nama Anda"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="srv-phone" className="field-label">
                  No. WhatsApp
                </label>
                <input
                  id="srv-phone"
                  type="tel"
                  className="input"
                  required
                  placeholder="0812xxxxxxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="field field-full">
                <label htmlFor="srv-type" className="field-label">
                  Jenis Layanan
                </label>
                <select
                  id="srv-type"
                  className="select"
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                >
                  {serviceTypes.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field field-full">
                <label htmlFor="srv-branch" className="field-label">
                  Pilih Cabang Bengkel
                </label>
                <select
                  id="srv-branch"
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

              <div className="field">
                <label htmlFor="srv-model" className="field-label">
                  Tipe Motor Yamaha
                </label>
                <input
                  id="srv-model"
                  type="text"
                  className="input"
                  list="yamaha-models-list"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                />
                <datalist id="yamaha-models-list">
                  {motorcycles.map((m) => (
                    <option key={m.id} value={m.name} />
                  ))}
                </datalist>
              </div>

              <div className="field">
                <label htmlFor="srv-plate" className="field-label">
                  Plat Nomor (Opsional)
                </label>
                <input
                  id="srv-plate"
                  type="text"
                  className="input mono"
                  placeholder="AA 1234 XX"
                  value={plateNumber}
                  onChange={(e) => setPlateNumber(e.target.value.toUpperCase())}
                />
              </div>

              <div className="field">
                <label htmlFor="srv-date" className="field-label">
                  Tanggal Servis
                </label>
                <input
                  id="srv-date"
                  type="date"
                  className="input"
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="srv-time" className="field-label">
                  Jam Kedatangan
                </label>
                <select
                  id="srv-time"
                  className="select"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                >
                  {timeSlots.map((ts) => (
                    <option key={ts} value={ts}>
                      {ts}
                    </option>
                  ))}
                </select>
              </div>

              {isSky && (
                <div className="field field-full">
                  <label htmlFor="srv-sky-addr" className="field-label">
                    Alamat Lengkap Kunjungan SKY
                  </label>
                  <input
                    id="srv-sky-addr"
                    type="text"
                    className="input"
                    required
                    placeholder="Jalan, RT/RW, Desa/Kelurahan, Kecamatan"
                    value={skyAddress}
                    onChange={(e) => setSkyAddress(e.target.value)}
                  />
                </div>
              )}

              <div className="field field-full">
                <label htmlFor="srv-notes" className="field-label">
                  Keluhan / Permintaan Khusus
                </label>
                <textarea
                  id="srv-notes"
                  className="textarea"
                  placeholder="Contoh: ganti oli mesin & gardan, cek rem belakang..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {submittedRef && (
                <div className="field field-full">
                  <div className="status-box success">
                    <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <strong>Booking tercatat ({submittedRef.code}).</strong>{' '}
                      <a
                        href={submittedRef.waUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{ textDecoration: 'underline', fontWeight: 700 }}
                      >
                        Kirim ulang ke WhatsApp Bengkel
                      </a>
                    </div>
                  </div>
                </div>
              )}

              <div className="field field-full">
                <button
                  type="submit"
                  id="srv-submit-btn"
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%' }}
                >
                  <MessageCircle size={18} />
                  Konfirmasi Booking via WhatsApp
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
