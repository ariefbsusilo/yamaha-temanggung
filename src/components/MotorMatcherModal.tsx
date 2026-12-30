import { useEffect, useMemo, useState } from 'react';
import { Check, MessageCircle, RotateCcw, X } from 'lucide-react';
import {
  buildWhatsAppUrl,
  calculateMonthlyInstallment,
  formatRupiah,
} from '../lib/dataStore';
import type { DealerSettings, LeasingPartner, Motorcycle } from '../types';

interface MotorMatcherModalProps {
  motorcycles: Motorcycle[];
  settings: DealerSettings;
  defaultLeasing: LeasingPartner;
  onClose: () => void;
  onSelectMotorcycle: (moto: Motorcycle) => void;
  onSimulateCredit: (moto: Motorcycle) => void;
}

type UsageId = 'harian' | 'tanjakan' | 'gaya' | 'sport' | 'offroad' | 'keluarga';
type BudgetId = 'any' | 'under-800' | '800-1200' | '1200-1800' | 'over-1800';
type TransId = 'any' | 'matic' | 'manual';

const USAGE_OPTIONS: { id: UsageId; label: string; desc: string }[] = [
  { id: 'harian', label: 'Harian kota & kerja', desc: 'Lincah, irit, bagasi praktis untuk aktivitas rutin.' },
  { id: 'tanjakan', label: 'Tanjakan & jarak jauh', desc: 'Tenaga kuat untuk jalur perbukitan dan luar kota.' },
  { id: 'gaya', label: 'Desain klasik & santai', desc: 'Tampilan rapi dan nyaman untuk dalam kota.' },
  { id: 'sport', label: 'Performa & sport', desc: 'Karakter berkendara agresif dan stabil.' },
  { id: 'offroad', label: 'Jalur tanah & kebun', desc: 'Suspensi tinggi untuk medan tidak rata.' },
  { id: 'keluarga', label: 'Ekonomis keluarga', desc: 'Harga terjangkau dan perawatan mudah.' },
];

const BUDGET_OPTIONS: { id: BudgetId; label: string; min: number; max: number }[] = [
  { id: 'under-800', label: 'Di bawah Rp 800 rb / bln', min: 0, max: 800_000 },
  { id: '800-1200', label: 'Rp 800 rb – 1,2 jt / bln', min: 800_000, max: 1_200_000 },
  { id: '1200-1800', label: 'Rp 1,2 – 1,8 jt / bln', min: 1_200_000, max: 1_800_000 },
  { id: 'over-1800', label: 'Di atas Rp 1,8 jt / bln', min: 1_800_000, max: Infinity },
  { id: 'any', label: 'Fleksibel / lihat semua', min: 0, max: Infinity },
];

const TRANS_OPTIONS: { id: TransId; label: string }[] = [
  { id: 'matic', label: 'Matic (otomatis)' },
  { id: 'manual', label: 'Manual / kopling / bebek' },
  { id: 'any', label: 'Bebas, keduanya cocok' },
];

function parseCc(ccText: string): number {
  const num = parseFloat(ccText.replace(',', '.'));
  return Number.isFinite(num) ? num : 125;
}

function isMatic(m: Motorcycle): boolean {
  const t = m.transmission.toLowerCase();
  return (
    m.category === 'MAXi' ||
    m.category === 'Classy' ||
    m.category === 'Matic' ||
    t.includes('v-belt') ||
    t.includes('otomatis') ||
    t.includes('yecvt') ||
    t.includes('matic')
  );
}

export default function MotorMatcherModal({
  motorcycles,
  settings,
  defaultLeasing,
  onClose,
  onSelectMotorcycle,
  onSimulateCredit,
}: MotorMatcherModalProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [usage, setUsage] = useState<UsageId | null>(null);
  const [budget, setBudget] = useState<BudgetId | null>(null);
  const [trans, setTrans] = useState<TransId | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const recommendations = useMemo(() => {
    if (!usage || !budget || !trans) return [];
    const range = BUDGET_OPTIONS.find((b) => b.id === budget) || BUDGET_OPTIONS[4];

    return motorcycles
      .map((moto) => {
        const monthly = calculateMonthlyInstallment(
          moto.otrPrice,
          moto.minDp,
          35,
          defaultLeasing.flatRateMonthly
        );
        const cc = parseCc(moto.engineCc);
        const matic = isMatic(moto);
        let score = 0;
        const reasons: string[] = [];

        // Usage fit
        if (usage === 'harian' && (moto.category === 'Matic' || moto.category === 'MAXi')) {
          score += 3;
          reasons.push('Praktis harian');
        } else if (usage === 'tanjakan' && (cc >= 150 || moto.category === 'Off-Road')) {
          score += 3;
          reasons.push(`Mesin ${moto.engineCc}`);
        } else if (usage === 'gaya' && moto.category === 'Classy') {
          score += 4;
          reasons.push('Desain klasik');
        } else if (usage === 'gaya' && moto.name.toLowerCase().includes('xsr')) {
          score += 4;
          reasons.push('Gaya neo-retro');
        } else if (usage === 'sport' && moto.category === 'Sport') {
          score += 4;
          reasons.push('Kategori Sport');
        } else if (usage === 'offroad' && moto.category === 'Off-Road') {
          score += 5;
          reasons.push('Siap jalur tanah');
        } else if (usage === 'keluarga' && (moto.category === 'Matic' || moto.category === 'Moped')) {
          score += 3;
          reasons.push('Hemat & mudah dirawat');
        }

        // Budget fit
        if (budget === 'any' || (monthly >= range.min && monthly < range.max)) {
          score += 3;
          if (budget !== 'any') reasons.push('Sesuai budget');
        } else if (monthly < range.max * 1.15 && monthly >= range.min * 0.85) {
          score += 1;
        }

        // Transmission fit
        if (trans === 'any') {
          score += 1;
        } else if (trans === 'matic' && matic) {
          score += 2;
          reasons.push('Matic');
        } else if (trans === 'manual' && !matic) {
          score += 2;
          reasons.push('Manual');
        } else {
          score -= 2;
        }

        // Slightly prioritize mainstream street units when not picking off-road
        if (usage !== 'offroad' && moto.id.startsWith('yz')) {
          score -= 3;
        }

        return { moto, monthly, score, reasons: reasons.slice(0, 3) };
      })
      .sort((a, b) => b.score - a.score || a.moto.otrPrice - b.moto.otrPrice)
      .slice(0, 3);
  }, [budget, defaultLeasing.flatRateMonthly, motorcycles, trans, usage]);

  function resetWizard() {
    setUsage(null);
    setBudget(null);
    setTrans(null);
    setStep(1);
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="matcher-title"
      onClick={onClose}
    >
      <div className="modal-panel matcher-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="matcher-title" style={{ fontSize: 22 }}>
              Bantu pilih motor Yamaha
            </h2>
            <p className="matcher-step-label">
              {step <= 3 ? `Langkah ${step} dari 3` : '3 rekomendasi terdekat'}
            </p>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <div className="matcher-progress" aria-hidden="true">
          <span style={{ width: `${step <= 3 ? (step / 3) * 100 : 100}%` }} />
        </div>

        <div className="modal-body matcher-body">
          {step === 1 && (
            <div>
              <h3 className="matcher-question">Motor ini paling sering dipakai untuk apa?</h3>
              <div className="matcher-option-grid">
                {USAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`matcher-option ${usage === opt.id ? 'active' : ''}`}
                    onClick={() => {
                      setUsage(opt.id);
                      setStep(2);
                    }}
                  >
                    <strong>{opt.label}</strong>
                    <span>{opt.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h3 className="matcher-question">Kisaran cicilan per bulan yang nyaman?</h3>
              <p className="matcher-hint">
                Acuan DP minimum, tenor 35 bulan ({defaultLeasing.name}).
              </p>
              <div className="matcher-option-list">
                {BUDGET_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`matcher-option-row ${budget === opt.id ? 'active' : ''}`}
                    onClick={() => {
                      setBudget(opt.id);
                      setStep(3);
                    }}
                  >
                    <strong>{opt.label}</strong>
                    {budget === opt.id && <Check size={16} aria-hidden="true" />}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ marginTop: 14 }}
                onClick={() => setStep(1)}
              >
                Kembali
              </button>
            </div>
          )}

          {step === 3 && (
            <div>
              <h3 className="matcher-question">Lebih suka transmisi yang mana?</h3>
              <div className="matcher-option-list">
                {TRANS_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`matcher-option-row ${trans === opt.id ? 'active' : ''}`}
                    onClick={() => {
                      setTrans(opt.id);
                      setStep(4);
                    }}
                  >
                    <strong>{opt.label}</strong>
                    {trans === opt.id && <Check size={16} aria-hidden="true" />}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ marginTop: 14 }}
                onClick={() => setStep(2)}
              >
                Kembali
              </button>
            </div>
          )}

          {step === 4 && (
            <div>
              <div className="matcher-results">
                {recommendations.map(({ moto, monthly, reasons }) => {
                  const waUrl = buildWhatsAppUrl(
                    settings.whatsappSales,
                    `Halo ${settings.dealerName}, dari panduan pilih motor saya tertarik dengan Yamaha ${moto.name} (est. ${formatRupiah(monthly)}/bln). Mohon info stok warna & hitungan resminya.`
                  );
                  return (
                    <article key={moto.id} className="matcher-result-card">
                      <img
                        src={moto.image}
                        alt={`Yamaha ${moto.name}`}
                        width={160}
                        height={110}
                      />
                      <div className="matcher-result-info">
                        <h3>{moto.name}</h3>
                        <p className="matcher-result-price tabular">
                          {formatRupiah(monthly)}/bln · OTR {formatRupiah(moto.otrPrice)}
                        </p>
                        {reasons.length > 0 && (
                          <div className="matcher-reasons">
                            {reasons.map((r) => (
                              <span key={r}>{r}</span>
                            ))}
                          </div>
                        )}
                        <div className="matcher-result-actions">
                          <button
                            type="button"
                            className="btn btn-dark btn-sm"
                            onClick={() => {
                              onClose();
                              onSelectMotorcycle(moto);
                            }}
                          >
                            Detail
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              onClose();
                              onSimulateCredit(moto);
                            }}
                          >
                            Hitung cicilan
                          </button>
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-primary btn-sm"
                          >
                            <MessageCircle size={14} aria-hidden="true" />
                            WhatsApp
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="matcher-footer-actions">
                <button type="button" className="btn btn-outline btn-sm" onClick={resetWizard}>
                  <RotateCcw size={14} aria-hidden="true" />
                  Ulangi pilihan
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
