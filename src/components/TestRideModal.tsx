import { useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle, X } from 'lucide-react';
import { buildWhatsAppUrl, generateRefCode } from '../lib/dataStore';
import type { Branch, DealerSettings, Motorcycle, SavedInquiry } from '../types';

interface TestRideModalProps {
  motorcycles: Motorcycle[];
  branches: Branch[];
  settings: DealerSettings;
  defaultMotorcycle?: Motorcycle | null;
  onClose: () => void;
  onSaveInquiry: (inquiry: SavedInquiry) => void;
}

export default function TestRideModal({
  motorcycles,
  branches,
  settings,
  defaultMotorcycle,
  onClose,
  onSaveInquiry,
}: TestRideModalProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [motoId, setMotoId] = useState(defaultMotorcycle?.id || motorcycles[0]?.id || '');
  const [branchName, setBranchName] = useState(branches[0]?.name || '');
  const [preferredDate, setPreferredDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('10.00 WIB');
  const [notes, setNotes] = useState('');
  const [submittedRef, setSubmittedRef] = useState<{
    code: string;
    waUrl: string;
  } | null>(null);

  const selectedMoto = motorcycles.find((m) => m.id === motoId) || motorcycles[0];

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !preferredDate || !selectedMoto) return;

    const refCode = generateRefCode('TRD');
    const msg = [
      `Halo ${settings.dealerName}, saya ingin menjadwalkan Test Ride:`,
      ``,
      `Kode Jadwal: ${refCode}`,
      `Nama: ${fullName.trim()}`,
      `No. WhatsApp: ${phone.trim()}`,
      `Unit Test Ride: Yamaha ${selectedMoto.name}`,
      `Cabang: ${branchName}`,
      `Jadwal: ${preferredDate} pukul ${timeSlot}`,
      notes.trim() ? `Catatan: ${notes.trim()}` : null,
      ``,
      `Mohon konfirmasi ketersediaan unit test ride. Terima kasih.`,
    ]
      .filter(Boolean)
      .join('\n');

    const waUrl = buildWhatsAppUrl(settings.whatsappSales, msg);
    setSubmittedRef({ code: refCode, waUrl });

    onSaveInquiry({
      id: `${Date.now()}`,
      type: 'Test Ride',
      referenceCode: refCode,
      summary: `Test Ride ${selectedMoto.name}`,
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
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-panel narrow" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="eyebrow" style={{ marginBottom: 2 }}>
              Gratis di Cabang Resmi
            </span>
            <h2 style={{ fontSize: 22 }}>Jadwalkan Test Ride</h2>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleSubmit} className="field-grid">
            <div className="field">
              <label htmlFor="trd-name" className="field-label">
                Nama Lengkap
              </label>
              <input
                id="trd-name"
                type="text"
                className="input"
                required
                placeholder="Nama sesuai SIM/KTP"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="trd-phone" className="field-label">
                Nomor WhatsApp
              </label>
              <input
                id="trd-phone"
                type="tel"
                className="input"
                required
                placeholder="0812xxxxxxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="field field-full">
              <label htmlFor="trd-moto" className="field-label">
                Unit yang Ingin Dicoba
              </label>
              <select
                id="trd-moto"
                className="select"
                value={motoId}
                onChange={(e) => setMotoId(e.target.value)}
              >
                {motorcycles.map((m) => (
                  <option key={m.id} value={m.id}>
                    Yamaha {m.name} ({m.category})
                  </option>
                ))}
              </select>
            </div>

            <div className="field field-full">
              <label htmlFor="trd-branch" className="field-label">
                Lokasi Cabang
              </label>
              <select
                id="trd-branch"
                className="select"
                value={branchName}
                onChange={(e) => setBranchName(e.target.value)}
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name} — {b.district}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="trd-date" className="field-label">
                Tanggal
              </label>
              <input
                id="trd-date"
                type="date"
                className="input"
                required
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="trd-time" className="field-label">
                Jam Pilihan
              </label>
              <select
                id="trd-time"
                className="select"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
              >
                <option value="09.00 WIB">09.00 WIB</option>
                <option value="10.00 WIB">10.00 WIB</option>
                <option value="13.30 WIB">13.30 WIB</option>
                <option value="15.00 WIB">15.00 WIB</option>
              </select>
            </div>

            <div className="field field-full">
              <label htmlFor="trd-notes" className="field-label">
                Catatan (Opsional)
              </label>
              <input
                id="trd-notes"
                type="text"
                className="input"
                placeholder="Misalnya: ingin coba bersama pasangan"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            {submittedRef && (
              <div className="field field-full">
                <div className="status-box success">
                  <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Jadwal tersimpan ({submittedRef.code}).</strong>{' '}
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
              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
                <MessageCircle size={17} />
                Konfirmasi Test Ride via WhatsApp
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
