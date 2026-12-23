import { Heart, Trash2, X } from 'lucide-react';
import { formatRupiah } from '../lib/dataStore';
import type { Motorcycle, SavedInquiry } from '../types';

interface SavedModalProps {
  favoriteMotorcycles: Motorcycle[];
  inquiries: SavedInquiry[];
  onClose: () => void;
  onRemoveFavorite: (id: string) => void;
  onSelectMotorcycle: (moto: Motorcycle) => void;
  onClearInquiries: () => void;
}

export default function SavedModal({
  favoriteMotorcycles,
  inquiries,
  onClose,
  onRemoveFavorite,
  onSelectMotorcycle,
  onClearInquiries,
}: SavedModalProps) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-panel narrow" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="eyebrow" style={{ marginBottom: 2 }}>
              Daftar Pribadi
            </span>
            <h2 style={{ fontSize: 22 }}>Unit Favorit &amp; Riwayat</h2>
          </div>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div>
            <h3 style={{ fontSize: 16, marginBottom: 12 }}>
              Motor Favorit ({favoriteMotorcycles.length})
            </h3>
            {favoriteMotorcycles.length === 0 ? (
              <p style={{ fontSize: 13.5, color: 'var(--ink-muted)' }}>
                Belum ada unit yang disimpan. Tekan ikon hati pada katalog untuk menyimpan.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {favoriteMotorcycles.map((moto) => (
                  <div
                    key={moto.id}
                    className="inquiry-card"
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                      cursor: 'pointer',
                    }}
                    onClick={() => {
                      onClose();
                      onSelectMotorcycle(moto);
                    }}
                  >
                    <img
                      src={moto.image}
                      alt={moto.name}
                      style={{
                        width: 68,
                        height: 50,
                        borderRadius: 6,
                        objectFit: 'cover',
                        background: 'var(--surface-studio)',
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong style={{ fontSize: 14 }}>{moto.name}</strong>
                      <div className="tabular" style={{ fontSize: 12.5, color: 'var(--brand)', fontWeight: 600 }}>
                        {formatRupiah(moto.otrPrice)}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-icon"
                      aria-label={`Hapus ${moto.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveFavorite(moto.id);
                      }}
                    >
                      <Heart size={15} fill="currentColor" color="var(--crimson)" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <h3 style={{ fontSize: 16 }}>
                Riwayat Pengajuan ({inquiries.length})
              </h3>
              {inquiries.length > 0 && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={onClearInquiries}
                >
                  <Trash2 size={14} />
                  Bersihkan
                </button>
              )}
            </div>

            {inquiries.length === 0 ? (
              <p style={{ fontSize: 13.5, color: 'var(--ink-muted)' }}>
                Riwayat pengajuan kredit, servis, dan test ride Anda akan tercatat di sini.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {inquiries.map((item) => (
                  <div key={item.id} className="inquiry-card">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                        fontSize: 12,
                      }}
                    >
                      <strong style={{ color: 'var(--brand)' }}>
                        {item.type} · <span className="mono">{item.referenceCode}</span>
                      </strong>
                      <span style={{ color: 'var(--ink-muted)' }}>{item.createdAt}</span>
                    </div>
                    <strong style={{ fontSize: 14 }}>{item.summary}</strong>
                    <span style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                      {item.detail}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
