import { useState } from 'react';
import { Heart, Menu, Settings, X } from 'lucide-react';
import type { DealerSettings } from '../types';

interface NavbarProps {
  settings: DealerSettings;
  favoritesCount: number;
  inquiriesCount: number;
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

export default function Navbar({
  settings,
  favoritesCount,
  inquiriesCount,
  onOpenFavorites,
  onOpenTestRide,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const totalSaved = favoritesCount + inquiriesCount;

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#beranda" className="brand-link" aria-label={settings.dealerName}>
          <BrandEmblem />
          <span className="brand-text">
            <span className="brand-name">{settings.dealerName}</span>
            <span className="brand-sub">Official 3S Dealer</span>
          </span>
        </a>

        <nav className="nav-links" aria-label="Navigasi utama">
          <a href="#katalog" className="nav-link">
            Katalog
          </a>
          <a href="#kredit" className="nav-link">
            Kredit
          </a>
          <a href="#promo" className="nav-link">
            Promo
          </a>
          <a href="#tentang" className="nav-link">
            Tentang Kami
          </a>
          <a href="#servis" className="nav-link">
            Servis
          </a>
          <a href="#cabang" className="nav-link">
            Cabang
          </a>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            id="nav-saved-btn"
            className="nav-icon-btn"
            onClick={onOpenFavorites}
            aria-label="Favorit dan Riwayat"
          >
            <Heart size={15} />
            <span className="btn-desktop-only">Tersimpan</span>
            {totalSaved > 0 && <span className="nav-badge">{totalSaved}</span>}
          </button>

          <a
            href="#/admin"
            id="nav-admin-link"
            className="nav-icon-btn btn-desktop-only"
            title="Halaman Admin Dealer"
          >
            <Settings size={15} />
            <span>Admin</span>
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
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
        <a href="#katalog" onClick={() => setMenuOpen(false)}>
          Katalog Motor 2026
        </a>
        <a href="#kredit" onClick={() => setMenuOpen(false)}>
          Simulasi Kredit
        </a>
        <a href="#promo" onClick={() => setMenuOpen(false)}>
          Promo Bulanan
        </a>
        <a href="#tentang" onClick={() => setMenuOpen(false)}>
          Tentang Kami, Galeri &amp; Tim
        </a>
        <a href="#servis" onClick={() => setMenuOpen(false)}>
          Servis Resmi &amp; SKY (YACS 09059)
        </a>
        <a href="#warisan" onClick={() => setMenuOpen(false)}>
          Warisan Yamaha
        </a>
        <a href="#cabang" onClick={() => setMenuOpen(false)}>
          3 Lokasi Sudirman Motor
        </a>
        <a href="#/admin" onClick={() => setMenuOpen(false)}>
          Halaman Admin Dealer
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
    </header>
  );
}
