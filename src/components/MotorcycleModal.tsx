import { useState } from 'react';
import { Calculator, CalendarCheck, CheckCircle2, MessageCircle, X } from 'lucide-react';
import {
  buildWhatsAppUrl,
  calculateMonthlyInstallment,
  formatRupiah,
} from '../lib/dataStore';
import type { DealerSettings, LeasingPartner, Motorcycle } from '../types';

interface MotorcycleModalProps {
  motorcycle: Motorcycle;
  settings: DealerSettings;
  defaultLeasing: LeasingPartner;
  onClose: () => void;
  onSimulateCredit: (moto: Motorcycle, variantName: string) => void;
  onBookTestRide: (moto: Motorcycle) => void;
}

export default function MotorcycleModal({
  motorcycle,
  settings,
  defaultLeasing,
  onClose,
  onSimulateCredit,
  onBookTestRide,
}: MotorcycleModalProps) {
  const [variantIdx, setVariantIdx] = useState(0);
  const [colorIdx, setColorIdx] = useState(0);

  const activeVariant = motorcycle.variants[variantIdx] || {
    name: motorcycle.name,
    price: motorcycle.otrPrice,
  };
  const activeColor = motorcycle.colors[colorIdx] || motorcycle.colors[0];

  const monthlyEst = calculateMonthlyInstallment(
    activeVariant.price,
    motorcycle.minDp,
    35,
    defaultLeasing.flatRateMonthly
  );

  const waUrl = buildWhatsAppUrl(
    settings.whatsappSales,
    `Halo ${settings.dealerName}, saya tertarik dengan unit:\n• Model: Yamaha ${motorcycle.name}\n• Varian: ${activeVariant.name}\n• Warna: ${activeColor?.name || '-'}\n• Harga OTR: ${formatRupiah(activeVariant.price)}\n\nMohon info ketersediaan stok dan promo terbaru di Yamaha Sudirman Motor Temanggung. Terima kasih.`
  );

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="moto-modal-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="moto-cat">{motorcycle.category}</span>
            <h2 id="moto-modal-title" style={{ fontSize: 24, marginTop: 2 }}>
              Yamaha {motorcycle.name}
            </h2>
          </div>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Tutup modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="spec-modal-grid">
            <div>
              <div className="spec-image-wrap">
                <img
                  key={activeColor?.image || motorcycle.image}
                  src={activeColor?.image || motorcycle.image}
                  alt={`Yamaha ${motorcycle.name}${activeColor ? ` - ${activeColor.name}` : ''}`}
                  className="moto-color-fade"
                />
              </div>

              {motorcycle.colors.length > 0 && (
                <div style={{ marginTop: 18 }}>
                  <div className="field-label" style={{ marginBottom: 8 }}>
                    <span>Pilihan Warna ({motorcycle.colors.length})</span>
                    <span style={{ color: 'var(--ink-primary)' }}>
                      {activeColor?.name}
                      {activeColor?.variantName ? ` · ${activeColor.variantName}` : ''}
                    </span>
                  </div>
                  <div className="swatches" style={{ gap: 10, flexWrap: 'wrap' }}>
                    {motorcycle.colors.map((color, idx) => (
                      <button
                        key={color.name}
                        type="button"
                        className={`swatch ${idx === colorIdx ? 'active' : ''}`}
                        style={{ width: 24, height: 24, backgroundColor: color.hex }}
                        title={color.name}
                        aria-label={color.name}
                        onClick={() => setColorIdx(idx)}
                      />
                    ))}
                  </div>
                </div>
              )}

              <ul className="highlight-list" style={{ marginTop: 20 }}>
                {motorcycle.highlights.map((item, idx) => (
                  <li key={idx}>
                    <CheckCircle2 size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <p style={{ color: 'var(--ink-secondary)', fontSize: 14.5 }}>
                {motorcycle.tagline}
              </p>

              {motorcycle.variants.length > 1 && (
                <div>
                  <div className="field-label" style={{ marginBottom: 8 }}>
                    Pilih Varian
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {motorcycle.variants.map((variant, idx) => (
                      <button
                        key={variant.name}
                        type="button"
                        className={`pill-btn ${idx === variantIdx ? 'active' : ''}`}
                        style={{
                          height: 'auto',
                          padding: '10px 14px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                        onClick={() => setVariantIdx(idx)}
                      >
                        <span>{variant.name}</span>
                        <span className="tabular">{formatRupiah(variant.price)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div
                style={{
                  background: 'var(--surface-bg)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '16px 18px',
                }}
              >
                <span className="price-caption">{motorcycle.priceLabel || "Harga Mulai Dari"} — {activeVariant.name}</span>
                <div className="price-value" style={{ fontSize: 26, marginTop: 2 }}>
                  {formatRupiah(activeVariant.price)}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--brand)', fontWeight: 600, marginTop: 4 }}>
                  Estimasi cicilan mulai {formatRupiah(monthlyEst)}/bln (DP{' '}
                  {formatRupiah(motorcycle.minDp)} · 35 bln)
                </div>
              </div>

              <div>
                <div className="field-label">Spesifikasi Utama</div>
                <table className="spec-table">
                  <tbody>
                    <tr>
                      <th>Kapasitas Mesin</th>
                      <td>{motorcycle.engineCc}</td>
                    </tr>
                    <tr>
                      <th>Daya Maksimum</th>
                      <td>{motorcycle.power}</td>
                    </tr>
                    <tr>
                      <th>Torsi Maksimum</th>
                      <td>{motorcycle.torque}</td>
                    </tr>
                    <tr>
                      <th>Transmisi</th>
                      <td>{motorcycle.transmission}</td>
                    </tr>
                    <tr>
                      <th>Kapasitas Tangki</th>
                      <td>{motorcycle.fuelCapacity}</td>
                    </tr>
                    <tr>
                      <th>Berat Isi</th>
                      <td>{motorcycle.weight}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 'auto' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    onClose();
                    onSimulateCredit(motorcycle, activeVariant.name);
                  }}
                >
                  <Calculator size={16} />
                  Simulasikan Kredit Unit Ini
                </button>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      onClose();
                      onBookTestRide(motorcycle);
                    }}
                  >
                    <CalendarCheck size={16} />
                    Test Ride
                  </button>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-whatsapp"
                  >
                    <MessageCircle size={16} />
                    WhatsApp Sales
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
