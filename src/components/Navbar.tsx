import { useEffect, useRef, useState } from 'react';
import { Heart, Menu, Search, Settings, X } from 'lucide-react';
import type { DealerSettings } from '../types';

export type NavRouteId = 'home' | 'motor' | 'sparepart' | 'servis' | 'kredit' | 'profil';

interface NavbarProps {
  settings: DealerSettings;
  activeRoute: NavRouteId;
  favoritesCount: number;
  inquiriesCount: number;
  onOpenSearch: () => void;
  onOpenFavorites: () => void;
  onOpenTestRide: () => void;
}

export function BrandEmblem() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3v18" />
        <path d="M4.5 16.5L12 12l7.5 4.5" />
      </svg>
    </span>
  );
}

const NAV_ITEMS: { id: NavRouteId; label: string; href: string }[] = [
  { id: 'home', label: 'Beranda', href: '#/' },
  { id: 'motor', label: 'Motor', href: '#/motor' },
  { id: 'sparepart', label: 'Spare Part', href: '#/sparepart' },
  { id: 'servis', label: 'Servis', href: '#/servis' },
  { id: 'kredit', label: 'Kredit', href: '#/kredit' },
  { id: 'profil', label: 'Profil', href: '#/profil' },
];

export default function Navbar({
  settings,
  activeRoute,
  favoritesCount,
  inquiriesCount,
  onOpenSearch,
  onOpenFavorites,
  onOpenTestRide,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const totalSaved = favoritesCount + inquiriesCount;

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ticking = false;
    const update = () => {
      ticking = false;
      const scrollTop = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      if (!reduced && activeRoute === 'home') {
        const shift = Math.min(28, scrollTop * 0.06);
        document.documentElement.style.setProperty('--hero-shift', `${shift.toFixed(1)}px`);
      } else {
        document.documentElement.style.setProperty('--hero-shift', '0px');
      }
      document.body.dataset.heroTop =
        activeRoute === 'home' && scrollTop < 260 ? 'true' : 'false';
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      document.body.dataset.heroTop = 'false';
    };
  }, [activeRoute]);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#/" className="brand-link">
          <BrandEmblem />
          <span className="brand-text">
            <span className="brand-name">{settings.dealerName}</span>
            <span className="brand-sub brand-sub-clean">
              Dealer resmi 3S{settings.yacsCode ? ` · ${settings.yacsCode}` : ''}
            </span>
          </span>
        </a>

        <nav className="nav-links" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={`nav-link ${activeRoute === item.id ? 'active' : ''}`}
              aria-current={activeRoute === item.id ? 'page' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            id="nav-search-btn"
            className="nav-icon-btn nav-icon-compact"
            onClick={onOpenSearch}
            aria-label="Cari motor atau layanan (Ctrl+K)"
            title="Cari cepat (Ctrl+K)"
          >
            <Search size={16} aria-hidden="true" />
          </button>

          <button
            type="button"
            id="nav-saved-btn"
            className="nav-icon-btn nav-icon-compact"
            onClick={onOpenFavorites}
            aria-label="Favorit dan riwayat"
            title="Favorit & riwayat"
          >
            <Heart size={16} aria-hidden="true" />
            {totalSaved > 0 && <span className="nav-badge">{totalSaved}</span>}
          </button>

          <a
            href="#/admin"
            id="nav-admin-link"
            className="nav-icon-btn nav-icon-compact btn-desktop-only"
            aria-label="Halaman Admin Dealer"
            title="Admin Dealer"
          >
            <Settings size={16} aria-hidden="true" />
          </a>

          <button
            type="button"
            id="nav-test-ride-btn"
            className="btn btn-primary btn-sm btn-desktop-only"
            onClick={onOpenTestRide}
          >
            Test Ride
          </button>

          <button
            type="button"
            className="nav-icon-btn mobile-menu-toggle"
            aria-label="Buka menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
        {NAV_ITEMS.map((item) => (
          <a
            key={item.id}
            href={item.href}
            className={activeRoute === item.id ? 'active' : ''}
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </a>
        ))}
        <a href="#/admin" onClick={() => setMenuOpen(false)}>
          Admin Dealer
        </a>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setMenuOpen(false);
            onOpenTestRide();
          }}
        >
          Jadwalkan Test Ride
        </button>
      </div>
      <span ref={progressRef} className="nav-scroll-progress" aria-hidden="true" />
    </header>
  );
}
