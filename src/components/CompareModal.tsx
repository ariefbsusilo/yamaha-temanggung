import { X } from 'lucide-react';
import { formatRupiah } from '../lib/dataStore';
import type { Motorcycle } from '../types';

interface CompareModalProps {
  motorcycles: Motorcycle[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onSimulateCredit: (moto: Motorcycle) => void;
}

export default function CompareModal({
  motorcycles,
  onClose,
  onRemove,
  onSimulateCredit,
}: CompareModalProps) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="eyebrow" style={{ marginBottom: 2 }}>
              Perbandingan Unit
            </span>
            <h2 id="compare-modal-title" style={{ fontSize: 22 }}>
              Bandingkan Spesifikasi ({motorcycles.length}/3)
            </h2>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body compare-table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Spesifikasi</th>
                {motorcycles.map((moto) => (
                  <td key={moto.id}>
                    <img src={moto.image} alt={moto.name} className="compare-thumb" />
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <strong style={{ fontSize: 15 }}>{moto.name}</strong>
                      <button
                        type="button"
                        className="btn-ghost"
                        style={{ padding: 4, border: 'none', cursor: 'pointer' }}
                        onClick={() => onRemove(moto.id)}
                        title="Hapus dari perbandingan"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </td>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Kategori</th>
                {motorcycles.map((m) => (
                  <td key={m.id}>{m.category}</td>
                ))}
              </tr>
              <tr>
                <th>Harga OTR Mulai</th>
                {motorcycles.map((m) => (
                  <td key={m.id} className="tabular" style={{ fontWeight: 700, color: 'var(--brand)' }}>
                    {formatRupiah(m.otrPrice)}
                  </td>
                ))}
              </tr>
              <tr>
                <th>DP Minimal</th>
                {motorcycles.map((m) => (
                  <td key={m.id} className="tabular">
                    {formatRupiah(m.minDp)}
                  </td>
                ))}
              </tr>
              <tr>
                <th>Kapasitas Mesin</th>
                {motorcycles.map((m) => (
                  <td key={m.id}>{m.engineCc}</td>
                ))}
              </tr>
              <tr>
                <th>Daya Maksimum</th>
                {motorcycles.map((m) => (
                  <td key={m.id}>{m.power}</td>
                ))}
              </tr>
              <tr>
                <th>Torsi Maksimum</th>
                {motorcycles.map((m) => (
                  <td key={m.id}>{m.torque}</td>
                ))}
              </tr>
              <tr>
                <th>Transmisi</th>
                {motorcycles.map((m) => (
                  <td key={m.id}>{m.transmission}</td>
                ))}
              </tr>
              <tr>
                <th>Kapasitas Tangki</th>
                {motorcycles.map((m) => (
                  <td key={m.id}>{m.fuelCapacity}</td>
                ))}
              </tr>
              <tr>
                <th>Berat Isi</th>
                {motorcycles.map((m) => (
                  <td key={m.id}>{m.weight}</td>
                ))}
              </tr>
              <tr>
                <th>Aksi</th>
                {motorcycles.map((m) => (
                  <td key={m.id}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        onClose();
                        onSimulateCredit(m);
                      }}
                    >
                      Simulasi Kredit
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
