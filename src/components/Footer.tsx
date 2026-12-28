import { Lock } from 'lucide-react';
import { BrandEmblem } from './Navbar';
import type { DealerSettings } from '../types';

interface FooterProps {
  settings: DealerSettings;
}

export default function Footer({ settings }: FooterProps) {
  return (
    <footer className="footer footer-minimal">
      <div className="container">
        <div className="footer-grid-minimal">
          <div>
            <a href="#/" className="brand-link">
              <BrandEmblem />
              <span className="brand-text">
                <span className="brand-name">{settings.dealerName}</span>
                <span className="brand-sub">
                  Official 3S{settings.yacsCode ? ` · ${settings.yacsCode}` : ''}
                </span>
              </span>
            </a>
            <p className="footer-desc">
              {settings.headquartersAddress}
            </p>
          </div>

          <div>
            <h4>Halaman</h4>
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
                <a href="#/profil">Profil &amp; Cabang</a>
              </li>
            </ul>
          </div>

          <div>
            <h4>Kontak &amp; Jam</h4>
            <ul className="footer-links">
              <li>{settings.operatingHours}</li>
              <li className="tabular">{settings.phoneDisplay}</li>
              <li>{settings.email}</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {settings.dealerName}. Gambar unit bersumber
            resmi dari yamaha-motor.co.id.
          </span>
          <a href="#/admin" className="footer-admin-link">
            <Lock size={13} />
            Panel Admin Dealer
          </a>
        </div>
      </div>
    </footer>
  );
}
