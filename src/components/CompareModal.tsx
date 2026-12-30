import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { formatRupiah } from '../lib/dataStore';
import type { Motorcycle } from '../types';

interface CompareModalProps {
  motorcycles: Motorcycle[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onSimulateCredit: (moto: Motorcycle) => void;
}

function parseNum(value: string): number {
  const match = value.replace(',', '.').match(/[\d.]+/);
  return match ? parseFloat(match[0]) : NaN;
}

export default function CompareModal({
  motorcycles,
  onClose,
  onRemove,
  onSimulateCredit,
}: CompareModalProps) {
  const [onlyDiff, setOnlyDiff] = useState(false);

  const insights = useMemo(() => {
    const lowestPrice = Math.min(...motorcycles.map((m) => m.otrPrice));
    const maxCc = Math.max(...motorcycles.map((m) => parseNum(m.engineCc) || 0));
    const maxFuel = Math.max(...motorcycles.map((m) => parseNum(m.fuelCapacity) || 0));
    const minWeight = Math.min(
      ...motorcycles.map((m) => {
        const n = parseNum(m.weight);
        return Number.isFinite(n) && n > 0 ? n : Infinity;
      })
    );
    return { lowestPrice, maxCc, maxFuel, minWeight };
  }, [motorcycles]);

  const rows = [
    {
      key: 'category',
      label: 'Kategori',
      getValue: (m: Motorcycle) => m.category,
      highlight: () => false,
      note: '',
    },
    {
      key: 'price',
      label: 'Harga OTR mulai',
      getValue: (m: Motorcycle) => formatRupiah(m.otrPrice),
      highlight: (m: Motorcycle) => motorcycles.length > 1 && m.otrPrice === insights.lowestPrice,
      note: 'Terendah',
    },
    {
      key: 'dp',
      label: 'DP minimal',
      getValue: (m: Motorcycle) => formatRupiah(m.minDp),
      highlight: () => false,
      note: '',
    },
    {
      key: 'cc',
      label: 'Kapasitas mesin',
      getValue: (m: Motorcycle) => m.engineCc,
      highlight: (m: Motorcycle) =>
        motorcycles.length > 1 && (parseNum(m.engineCc) || 0) === insights.maxCc,
      note: 'Terbesar',
    },
    {
      key: 'power',
      label: 'Daya maksimum',
      getValue: (m: Motorcycle) => m.power,
      highlight: () => false,
      note: '',
    },
    {
      key: 'torque',
      label: 'Torsi maksimum',
      getValue: (m: Motorcycle) => m.torque,
      highlight: () => false,
      note: '',
    },
    {
      key: 'transmission',
      label: 'Transmisi',
      getValue: (m: Motorcycle) => m.transmission,
      highlight: () => false,
      note: '',
    },
    {
      key: 'fuel',
      label: 'Kapasitas tangki',
      getValue: (m: Motorcycle) => m.fuelCapacity,
      highlight: (m: Motorcycle) =>
        motorcycles.length > 1 &&
        insights.maxFuel > 0 &&
        (parseNum(m.fuelCapacity) || 0) === insights.maxFuel,
      note: 'Terbesar',
    },
    {
      key: 'weight',
      label: 'Berat isi',
      getValue: (m: Motorcycle) => m.weight,
      highlight: (m: Motorcycle) =>
        motorcycles.length > 1 &&
        Number.isFinite(insights.minWeight) &&
        parseNum(m.weight) === insights.minWeight,
      note: 'Teringan',
    },
  ];

  const visibleRows = useMemo(() => {
    if (!onlyDiff || motorcycles.length <= 1) return rows;
    return rows.filter((row) => {
      const uniqueVals = new Set(motorcycles.map((m) => row.getValue(m)));
      return uniqueVals.size > 1;
    });
  }, [motorcycles, onlyDiff]);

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
            <h2 id="compare-modal-title" style={{ fontSize: 22 }}>
              Bandingkan spesifikasi ({motorcycles.length}/3)
            </h2>
            {motorcycles.length > 1 && (
              <label className="compare-diff-toggle">
                <input
                  type="checkbox"
                  checked={onlyDiff}
                  onChange={(e) => setOnlyDiff(e.target.checked)}
                />
                <span>Hanya tampilkan yang berbeda</span>
              </label>
            )}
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
                        aria-label={`Hapus ${moto.name} dari perbandingan`}
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </td>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={row.key}>
                  <th>{row.label}</th>
                  {motorcycles.map((m) => {
                    const isBest = row.highlight(m);
                    return (
                      <td
                        key={m.id}
                        className={`tabular ${isBest ? 'compare-cell-best' : ''}`}
                      >
                        <span>{row.getValue(m)}</span>
                        {isBest && row.note && (
                          <span className="compare-best-tag">{row.note}</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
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
                      Hitung cicilan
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
