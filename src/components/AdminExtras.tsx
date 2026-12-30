import { AlertCircle, ArrowLeft, ExternalLink, LogOut, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { BrandEmblem } from './Navbar';
import {
  DEFAULT_SERVICE_CONFIG,
  DEFAULT_SPARE_PARTS,
  PART_CATEGORIES,
  type DealerData,
  type PartCategory,
} from '../types';

interface AdminLoginGateProps {
  authLoading: boolean;
  authError: string | null;
  signingIn: boolean;
  wrongAccountEmail: string | null;
  showOpenInBrowser: boolean;
  dealerName: string;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function AdminLoginGate({
  authLoading,
  authError,
  signingIn,
  wrongAccountEmail,
  showOpenInBrowser,
  dealerName,
  onSignIn,
  onSignOut,
}: AdminLoginGateProps) {
  const standaloneHref =
    typeof window !== 'undefined' ? window.location.href : '#/';

  return (
    <div className="admin-login-shell">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <BrandEmblem />
          <div>
            <strong>{dealerName}</strong>
            <span>Panel Admin Resmi</span>
          </div>
        </div>

        {authLoading ? (
          <div className="admin-login-loading">
            <div className="spinner" />
            <p>Memeriksa sesi login Google...</p>
          </div>
        ) : wrongAccountEmail ? (
          <>
            <h1 className="admin-login-title">Akses ditolak</h1>
            <p className="admin-login-desc">
              Akun <strong>{wrongAccountEmail}</strong> tidak terdaftar sebagai
              admin dealer. Silakan keluar lalu masuk menggunakan akun Google
              admin resmi.
            </p>
            <div className="admin-login-actions">
              <button
                type="button"
                id="admin-switch-account-btn"
                className="btn btn-primary btn-lg"
                onClick={onSignOut}
              >
                <LogOut size={17} aria-hidden="true" />
                Keluar &amp; Ganti Akun
              </button>
              <a href="#/" className="btn btn-outline">
                <ArrowLeft size={16} aria-hidden="true" />
                Kembali ke Website
              </a>
            </div>
          </>
        ) : (
          <>
            <div className="admin-login-badge">
              <ShieldCheck size={15} aria-hidden="true" />
              Dilindungi Google Sign-In &amp; Firestore Rules
            </div>
            <h1 className="admin-login-title">Masuk ke Panel Admin</h1>
            <p className="admin-login-desc">
              Gunakan akun Google pemilik dealer untuk mengubah harga OTR, stok
              motor, promo, cabang, tim, galeri, spare part, jadwal servis,
              ulasan, dan pengaturan website secara live.
            </p>

            {authError && (
              <div className="status-box error" role="alert" style={{ textAlign: 'left' }}>
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{authError}</span>
              </div>
            )}

            <div className="admin-login-actions">
              <button
                type="button"
                id="admin-google-signin-btn"
                className="btn btn-primary btn-lg"
                disabled={signingIn}
                onClick={onSignIn}
              >
                {signingIn ? 'Membuka login Google...' : 'Masuk dengan Google'}
              </button>

              {showOpenInBrowser && (
                <a
                  href={standaloneHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                >
                  <ExternalLink size={15} aria-hidden="true" />
                  Open in Browser to Sign In
                </a>
              )}

              <a href="#/" className="plain-link" style={{ marginTop: 6 }}>
                Kembali ke website utama
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

interface EditorProps {
  draft: DealerData;
  updateDraft: (updater: (prev: DealerData) => DealerData) => void;
}

export function HeritageEditor({ draft, updateDraft }: EditorProps) {
  const items = draft.heritage || [];
  return (
    <div className="admin-card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 16,
        }}
      >
        <div>
          <h2 style={{ fontSize: 18, marginBottom: 4 }}>
            Warisan &amp; Arsip Yamaha ({items.length})
          </h2>
          <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>
            Tampil pada bagian Warisan Yamaha di halaman Profil (#/profil).
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() =>
            updateDraft((n) => {
              n.heritage = [
                ...(n.heritage || []),
                {
                  id: `heritage-${Date.now()}`,
                  year: '',
                  title: 'Judul Arsip Baru',
                  subtitle: '',
                  description: '',
                  image: './images/dealer/heritage-xs650.webp',
                  alt: 'Foto arsip Yamaha',
                },
              ];
              return n;
            })
          }
        >
          <Plus size={14} /> Tambah Item
        </button>
      </div>

      <div className="admin-inline-list" style={{ gap: 14 }}>
        {items.map((item, idx) => (
          <div key={item.id} className="inquiry-card" style={{ gap: 10 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <img
                src={item.image}
                alt={item.alt || item.title}
                style={{
                  width: 84,
                  height: 64,
                  objectFit: 'cover',
                  borderRadius: 6,
                  flexShrink: 0,
                  background: '#eef0f3',
                }}
              />
              <div className="field-grid" style={{ flex: 1, minWidth: 220 }}>
                <div className="field">
                  <label className="field-label">Tahun</label>
                  <input
                    className="input"
                    value={item.year}
                    onChange={(e) =>
                      updateDraft((n) => {
                        if (n.heritage?.[idx]) n.heritage[idx].year = e.target.value;
                        return n;
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Judul</label>
                  <input
                    className="input"
                    value={item.title}
                    onChange={(e) =>
                      updateDraft((n) => {
                        if (n.heritage?.[idx]) n.heritage[idx].title = e.target.value;
                        return n;
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Subjudul</label>
                  <input
                    className="input"
                    value={item.subtitle}
                    onChange={(e) =>
                      updateDraft((n) => {
                        if (n.heritage?.[idx]) n.heritage[idx].subtitle = e.target.value;
                        return n;
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">URL / Path Foto</label>
                  <input
                    className="input"
                    value={item.image}
                    onChange={(e) =>
                      updateDraft((n) => {
                        if (n.heritage?.[idx]) n.heritage[idx].image = e.target.value;
                        return n;
                      })
                    }
                  />
                </div>
                <div className="field field-full">
                  <label className="field-label">Deskripsi</label>
                  <textarea
                    className="textarea"
                    value={item.description}
                    onChange={(e) =>
                      updateDraft((n) => {
                        if (n.heritage?.[idx]) n.heritage[idx].description = e.target.value;
                        return n;
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Alt Text Foto</label>
                  <input
                    className="input"
                    value={item.alt}
                    onChange={(e) =>
                      updateDraft((n) => {
                        if (n.heritage?.[idx]) n.heritage[idx].alt = e.target.value;
                        return n;
                      })
                    }
                  />
                </div>
                <div className="field" style={{ justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() =>
                      updateDraft((n) => {
                        n.heritage = (n.heritage || []).filter((_, i) => i !== idx);
                        return n;
                      })
                    }
                  >
                    <Trash2 size={14} /> Hapus
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SparePartsServiceEditor({ draft, updateDraft }: EditorProps) {
  const parts = draft.spareParts || DEFAULT_SPARE_PARTS;
  const svc = draft.serviceConfig || DEFAULT_SERVICE_CONFIG;

  return (
    <>
      <div className="admin-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap',
            marginBottom: 16,
          }}
        >
          <div>
            <h2 style={{ fontSize: 18, marginBottom: 4 }}>
              Katalog Spare Part &amp; Oli Yamalube ({parts.length})
            </h2>
            <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>
              Semua item tampil di halaman #/sparepart dan dapat dipilih pelanggan saat cek stok.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() =>
              updateDraft((n) => {
                const list = n.spareParts ? [...n.spareParts] : [...DEFAULT_SPARE_PARTS];
                list.push({
                  id: `part-${Date.now()}`,
                  category: 'Fast Moving',
                  name: 'Item Suku Cadang Baru',
                  compatibility: 'Semua lini Yamaha',
                  note: 'Original Yamaha Genuine Parts.',
                });
                n.spareParts = list;
                return n;
              })
            }
          >
            <Plus size={14} /> Tambah Item
          </button>
        </div>

        <div className="admin-inline-list" style={{ gap: 12 }}>
          {parts.map((part, idx) => (
            <div key={part.id} className="inquiry-card" style={{ gap: 10 }}>
              <div className="field-grid">
                <div className="field">
                  <label className="field-label">Kategori</label>
                  <select
                    className="select"
                    value={part.category}
                    onChange={(e) =>
                      updateDraft((n) => {
                        if (!n.spareParts) n.spareParts = [...DEFAULT_SPARE_PARTS];
                        n.spareParts[idx].category = e.target.value as PartCategory;
                        return n;
                      })
                    }
                  >
                    {PART_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label className="field-label">Nama Suku Cadang / Oli</label>
                  <input
                    className="input"
                    value={part.name}
                    onChange={(e) =>
                      updateDraft((n) => {
                        if (!n.spareParts) n.spareParts = [...DEFAULT_SPARE_PARTS];
                        n.spareParts[idx].name = e.target.value;
                        return n;
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Kompatibilitas</label>
                  <input
                    className="input"
                    value={part.compatibility}
                    onChange={(e) =>
                      updateDraft((n) => {
                        if (!n.spareParts) n.spareParts = [...DEFAULT_SPARE_PARTS];
                        n.spareParts[idx].compatibility = e.target.value;
                        return n;
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label className="field-label">Keterangan</label>
                  <input
                    className="input"
                    value={part.note}
                    onChange={(e) =>
                      updateDraft((n) => {
                        if (!n.spareParts) n.spareParts = [...DEFAULT_SPARE_PARTS];
                        n.spareParts[idx].note = e.target.value;
                        return n;
                      })
                    }
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() =>
                    updateDraft((n) => {
                      const list = n.spareParts ? [...n.spareParts] : [...DEFAULT_SPARE_PARTS];
                      n.spareParts = list.filter((_, i) => i !== idx);
                      return n;
                    })
                  }
                >
                  <Trash2 size={14} /> Hapus Item
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="admin-card">
        <h2 style={{ fontSize: 18, marginBottom: 6 }}>
          Pilihan Layanan &amp; Jam Booking Servis (#/servis)
        </h2>
        <div className="field-grid">
          <div className="field">
            <label className="field-label">Jenis Layanan (1 baris = 1 pilihan)</label>
            <textarea
              className="textarea"
              style={{ minHeight: 160 }}
              value={svc.serviceTypes.join('\n')}
              onChange={(e) =>
                updateDraft((n) => {
                  const base = n.serviceConfig || { ...DEFAULT_SERVICE_CONFIG };
                  n.serviceConfig = {
                    ...base,
                    serviceTypes: e.target.value.split('\n'),
                  };
                  return n;
                })
              }
            />
          </div>
          <div className="field">
            <label className="field-label">Slot Jam Booking (1 baris = 1 jam)</label>
            <textarea
              className="textarea"
              style={{ minHeight: 160 }}
              value={svc.timeSlots.join('\n')}
              onChange={(e) =>
                updateDraft((n) => {
                  const base = n.serviceConfig || { ...DEFAULT_SERVICE_CONFIG };
                  n.serviceConfig = {
                    ...base,
                    timeSlots: e.target.value.split('\n'),
                  };
                  return n;
                })
              }
            />
          </div>
        </div>
      </div>
    </>
  );
}

export function StatsEditor({ draft, updateDraft }: EditorProps) {
  const verifiedStats = draft.settings.verifiedStats || [];
  const generalStats = draft.settings.stats || [];

  return (
    <div className="admin-card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div>
          <h2 style={{ fontSize: 18, marginBottom: 4 }}>
            Angka Fakta Dealer Terverifikasi
          </h2>
          <p style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
            Jika kosong, Beranda otomatis menghitung jumlah motor, cabang, dan kode YACS dari data aktif.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() =>
            updateDraft((n) => {
              n.settings.verifiedStats = [
                ...(n.settings.verifiedStats || []),
                { value: '', label: '', source: '' },
              ];
              return n;
            })
          }
        >
          <Plus size={14} /> Tambah Fakta
        </button>
      </div>

      {verifiedStats.length > 0 && (
        <div className="admin-inline-list" style={{ marginBottom: 20 }}>
          {verifiedStats.map((st, idx) => (
            <div key={`vs-${idx}`} className="field-grid" style={{ paddingBottom: 10, borderBottom: '1px solid var(--border-light)' }}>
              <div className="field">
                <label className="field-label">Angka / Nilai</label>
                <input
                  className="input"
                  value={st.value}
                  onChange={(e) =>
                    updateDraft((n) => {
                      if (n.settings.verifiedStats?.[idx]) n.settings.verifiedStats[idx].value = e.target.value;
                      return n;
                    })
                  }
                />
              </div>
              <div className="field">
                <label className="field-label">Label</label>
                <input
                  className="input"
                  value={st.label}
                  onChange={(e) =>
                    updateDraft((n) => {
                      if (n.settings.verifiedStats?.[idx]) n.settings.verifiedStats[idx].label = e.target.value;
                      return n;
                    })
                  }
                />
              </div>
              <div className="field">
                <label className="field-label">Sumber Data (Opsional)</label>
                <input
                  className="input"
                  value={st.source || ''}
                  onChange={(e) =>
                    updateDraft((n) => {
                      if (n.settings.verifiedStats?.[idx]) n.settings.verifiedStats[idx].source = e.target.value;
                      return n;
                    })
                  }
                />
              </div>
              <div className="field" style={{ justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() =>
                    updateDraft((n) => {
                      n.settings.verifiedStats = (n.settings.verifiedStats || []).filter((_, i) => i !== idx);
                      return n;
                    })
                  }
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
          marginBottom: 12,
        }}
      >
        <h3 style={{ fontSize: 15.5 }}>Statistik Tambahan (Cadangan)</h3>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() =>
            updateDraft((n) => {
              n.settings.stats = [...(n.settings.stats || []), { value: '', label: '' }];
              return n;
            })
          }
        >
          <Plus size={14} /> Tambah Statistik
        </button>
      </div>
      <div className="admin-inline-list">
        {generalStats.map((st, idx) => (
          <div key={`st-${idx}`} className="admin-inline-row">
            <input
              className="input"
              placeholder="Nilai"
              value={st.value}
              onChange={(e) =>
                updateDraft((n) => {
                  n.settings.stats[idx].value = e.target.value;
                  return n;
                })
              }
            />
            <input
              className="input"
              placeholder="Label"
              value={st.label}
              onChange={(e) =>
                updateDraft((n) => {
                  n.settings.stats[idx].label = e.target.value;
                  return n;
                })
              }
            />
            <button
              type="button"
              className="btn-icon"
              onClick={() =>
                updateDraft((n) => {
                  n.settings.stats = n.settings.stats.filter((_, i) => i !== idx);
                  return n;
                })
              }
            >
              <Trash2 size={15} color="var(--crimson)" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
