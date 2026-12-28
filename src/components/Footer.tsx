import { Lock } from 'lucide-react';
import { BrandEmblem } from './Navbar';
import type { DealerSettings } from '../types';

interface FooterProps {
  settings: DealerSettings;
}

export default function Footer({ settings }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer footer-minimal">
      <div className="container">
        <div className="footer-grid-minimal">
          <div>
            <a href="#/" className="brand-link">
              <BrandEmblem />
              <span className="brand-text">
                <span className="brand-name">{settings.dealerName}</span>
                <span className="brand-sub brand-sub-clean">
                  Dealer resmi 3S{settings.yacsCode ? ` · ${settings.yacsCode}` : ''}
                </span>
              </span>
            </a>
            <p className="footer-desc">{settings.headquartersAddress}</p>
          </div>

          <div>
            <h3>Halaman</h3>
            <ul className="footer-links-inline">
              <li>
                <a href="#/">Beranda</a>
              </li>
              <li>
                <a href="#/motor">Motor</a>
              </li>
              <li>
                <a href="#/sparepart">Spare Part</a>
              </li>
              <li>
                <a href="#/servis">Servis</a>
              </li>
              <li>
                <a href="#/kredit">Kredit &amp; Promo</a>
              </li>
              <li>
                <a href="#/profil">Profil Dealer</a>
              </li>
            </ul>
          </div>

          <div>
            <h3>Kontak &amp; jam buka</h3>
            <ul className="footer-links">
              <li>{settings.operatingHours}</li>
              <li className="tabular">{settings.phoneDisplay}</li>
              <li>{settings.email}</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {currentYear} {settings.dealerName}. Harga estimasi wilayah Temanggung dan
            dapat berubah sewaktu-waktu.
          </span>
          <a href="#/admin" className="footer-admin-link">
            <Lock size={13} aria-hidden="true" />
            Panel Admin Dealer
          </a>
        </div>
      </div>
    </footer>
  );
}
