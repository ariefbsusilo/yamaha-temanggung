import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bike,
  Building2,
  Calculator,
  Cog,
  MapPin,
  Search,
  Tag,
  Wrench,
  X,
} from 'lucide-react';
import {
  calculateMonthlyInstallment,
  formatRupiah,
  getActivePromotions,
} from '../lib/dataStore';
import type {
  Branch,
  LeasingPartner,
  Motorcycle,
  Promotion,
} from '../types';

interface SearchPaletteProps {
  motorcycles: Motorcycle[];
  branches: Branch[];
  promotions: Promotion[];
  defaultLeasing: LeasingPartner;
  onClose: () => void;
  onSelectMotorcycle: (moto: Motorcycle) => void;
  onUsePromo: (promo: Promotion) => void;
  onOpenTestRide: () => void;
  onNavigate: (hash: string) => void;
}

interface SearchResultItem {
  id: string;
  group: 'Aksi cepat' | 'Motor Yamaha' | 'Promo aktif' | 'Cabang resmi';
  title: string;
  subtitle: string;
  thumb?: string;
  badge?: string;
  icon?: 'calc' | 'wrench' | 'part' | 'profile' | 'ride' | 'promo' | 'branch';
  action: () => void;
}

export default function SearchPalette({
  motorcycles,
  branches,
  promotions,
  defaultLeasing,
  onClose,
  onSelectMotorcycle,
  onUsePromo,
  onOpenTestRide,
  onNavigate,
}: SearchPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const activePromos = useMemo(() => getActivePromotions(promotions), [promotions]);

  useEffect(() => {
    inputRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const allItems = useMemo<SearchResultItem[]>(() => {
    const quickActions: SearchResultItem[] = [
      {
        id: 'act-kredit',
        group: 'Aksi cepat',
        title: 'Hitung simulasi cicilan',
        subtitle: 'Atur DP, tenor, dan leasing pilihan Anda',
        icon: 'calc',
        action: () => {
          onClose();
          onNavigate('#/kredit');
        },
      },
      {
        id: 'act-servis',
        group: 'Aksi cepat',
        title: 'Booking servis resmi & SKY',
        subtitle: 'Jadwalkan bengkel garansi atau kunjungan ke rumah',
        icon: 'wrench',
        action: () => {
          onClose();
          onNavigate('#/servis');
        },
      },
      {
        id: 'act-part',
        group: 'Aksi cepat',
        title: 'Cek stok spare part & oli Yamalube',
        subtitle: 'Yamaha Genuine Parts original via WhatsApp',
        icon: 'part',
        action: () => {
          onClose();
          onNavigate('#/sparepart');
        },
      },
      {
        id: 'act-ride',
        group: 'Aksi cepat',
        title: 'Jadwalkan test ride',
        subtitle: 'Coba unit langsung di cabang pilihan Anda',
        icon: 'ride',
        action: () => {
          onClose();
          onOpenTestRide();
        },
      },
      {
        id: 'act-profil',
        group: 'Aksi cepat',
        title: 'Profil dealer, galeri & tim resmi',
        subtitle: 'Kenali fasilitas dan 3 cabang di Temanggung',
        icon: 'profile',
        action: () => {
          onClose();
          onNavigate('#/profil');
        },
      },
    ];

    const motoItems: SearchResultItem[] = motorcycles.map((m) => {
      const est = calculateMonthlyInstallment(
        m.otrPrice,
        m.minDp,
        35,
        defaultLeasing.flatRateMonthly
      );
      return {
        id: `moto-${m.id}`,
        group: 'Motor Yamaha',
        title: m.name,
        subtitle: `${m.category} · ${m.engineCc} · Mulai ${formatRupiah(est)}/bln`,
        thumb: m.image,
        badge: formatRupiah(m.otrPrice),
        action: () => {
          onClose();
          onSelectMotorcycle(m);
        },
      };
    });

    const promoItems: SearchResultItem[] = activePromos.map((p) => ({
      id: `promo-${p.id}`,
      group: 'Promo aktif',
      title: p.title,
      subtitle: `${p.discountLabel} · Kode ${p.promoCode}`,
      icon: 'promo',
      badge: `s/d ${p.validUntil}`,
      action: () => {
        onClose();
        onUsePromo(p);
      },
    }));

    const branchItems: SearchResultItem[] = branches.map((b) => ({
      id: `branch-${b.id}`,
      group: 'Cabang resmi',
      title: `${b.name} (${b.district})`,
      subtitle: `${b.address} · ${b.hours}`,
      icon: 'branch',
      action: () => {
        onClose();
        onNavigate('#/cabang');
      },
    }));

    return [...quickActions, ...motoItems, ...promoItems, ...branchItems];
  }, [
    motorcycles,
    branches,
    activePromos,
    defaultLeasing.flatRateMonthly,
    onClose,
    onNavigate,
    onOpenTestRide,
    onSelectMotorcycle,
    onUsePromo,
  ]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [
        ...allItems.filter((i) => i.group === 'Aksi cepat'),
        ...allItems.filter((i) => i.group === 'Motor Yamaha').slice(0, 6),
        ...allItems.filter((i) => i.group === 'Cabang resmi'),
      ];
    }
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [allItems, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        results[activeIndex].action();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, onClose, results]);

  useEffect(() => {
    const activeEl = listRef.current?.querySelector<HTMLElement>('[data-active="true"]');
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  function renderIcon(icon?: SearchResultItem['icon']) {
    switch (icon) {
      case 'calc':
        return <Calculator size={16} aria-hidden="true" />;
      case 'wrench':
        return <Wrench size={16} aria-hidden="true" />;
      case 'part':
        return <Cog size={16} aria-hidden="true" />;
      case 'profile':
        return <Building2 size={16} aria-hidden="true" />;
      case 'ride':
        return <Bike size={16} aria-hidden="true" />;
      case 'promo':
        return <Tag size={16} aria-hidden="true" />;
      case 'branch':
        return <MapPin size={16} aria-hidden="true" />;
      default:
        return <Search size={16} aria-hidden="true" />;
    }
  }

  return (
    <div
      className="modal-backdrop palette-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian cepat dealer"
      onClick={onClose}
    >
      <div className="palette-shell" onClick={(e) => e.stopPropagation()}>
        <div className="palette-input-row">
          <Search size={18} className="palette-search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            className="palette-input"
            placeholder="Cari motor, promo, cabang, servis, atau spare part..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Ketik kata kunci pencarian"
          />
          <button
            type="button"
            className="palette-close-btn"
            onClick={onClose}
            aria-label="Tutup pencarian"
          >
            <X size={17} />
          </button>
        </div>

        <div className="palette-results" ref={listRef} role="listbox">
          {results.length === 0 ? (
            <div className="palette-empty">
              Tidak ditemukan hasil untuk “{query}”. Coba cari nama motor seperti NMAX,
              Filano, Aerox, atau layanan seperti SKY.
            </div>
          ) : (
            results.map((item, idx) => {
              const showGroupHeader =
                idx === 0 || results[idx - 1].group !== item.group;
              const isActive = idx === activeIndex;
              return (
                <div key={item.id}>
                  {showGroupHeader && (
                    <div className="palette-group-label">{item.group}</div>
                  )}
                  <button
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    data-active={isActive}
                    className={`palette-item ${isActive ? 'active' : ''}`}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={item.action}
                  >
                    {item.thumb ? (
                      <img
                        src={item.thumb}
                        alt=""
                        className="palette-thumb"
                        width={52}
                        height={38}
                      />
                    ) : (
                      <span className="palette-item-icon">{renderIcon(item.icon)}</span>
                    )}
                    <span className="palette-item-copy">
                      <strong>{item.title}</strong>
                      <span>{item.subtitle}</span>
                    </span>
                    {item.badge && (
                      <span className="palette-item-badge tabular">{item.badge}</span>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="palette-footer" aria-hidden="true">
          <span>Gunakan ↑ ↓ untuk memilih · Enter buka · Esc tutup</span>
          <span>Ctrl + K</span>
        </div>
      </div>
    </div>
  );
}
