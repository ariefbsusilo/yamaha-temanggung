import { Lock } from 'lucide-react';
import { BrandEmblem } from './Navbar';
import type { DealerSettings } from '../types';

interface FooterProps {
  settings: DealerSettings;
}

export default function Footer({ settings }: FooterProps) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <a href="#beranda" className="brand-link">
              <BrandEmblem />
              <span className="brand-text">
                <span className="brand-name">{settings.dealerName}</span>
                <span className="brand-sub">
                  Official 3S{settings.yacsCode ? ` · ${settings.yacsCode}` : ''}
                </span>
              </span>
            </a>
            <p className="footer-desc">
              {settings.dealerSubtitle}. Melayani penjualan sepeda motor Yamaha terbaru,
              perawatan bengkel resmi bergaransi, layanan SKY, dan suku cadang asli di
              seluruh Kabupaten Temanggung.
            </p>
          </div>

          <div>
            <h4>Navigasi</h4>
            <ul className="footer-links">
              <li>
                <a href="#katalog">Katalog Motor 2026</a>
              </li>
              <li>
                <a href="#kredit">Simulasi Kredit</a>
              </li>
              <li>
                <a href="#promo">Promo Bulanan</a>
              </li>
              <li>
                <a href="#tentang">Tentang, Galeri &amp; Tim</a>
              </li>
              <li>
                <a href="#servis">Servis Resmi &amp; SKY</a>
              </li>
              <li>
                <a href="#warisan">Warisan Yamaha</a>
              </li>
              <li>
                <a href="#cabang">Jaringan Sudirman Motor</a>
              </li>
            </ul>
          </div>

          <div>
            <h4>Jam Operasional</h4>
            <ul className="footer-links">
              <li>{settings.operatingHours}</li>
              <li>Minggu &amp; Hari Libur: Tutup</li>
              <li className="tabular">Hotline: {settings.phoneDisplay}</li>
              <li>{settings.email}</li>
              {settings.yacsCode && (
                <li className="mono" style={{ color: '#e85466', fontSize: 12 }}>
                  Bengkel Garansi: {settings.yacsCode}
                </li>
              )}
            </ul>
          </div>

          <div>
            <h4>Kantor Pusat</h4>
            <p style={{ fontSize: 13.5, color: 'var(--obsidian-muted)', lineHeight: 1.65 }}>
              {settings.headquartersAddress}
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {settings.dealerName}. Harga merupakan acuan resmi
            yamaha-motor.co.id &amp; estimasi Temanggung; dapat berubah sewaktu-waktu.
            Gambar produk resmi bersumber dari yamaha-motor.co.id.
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
