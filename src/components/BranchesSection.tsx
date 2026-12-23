import { Clock, ExternalLink, MapPin, Phone } from 'lucide-react';
import type { Branch } from '../types';

interface BranchesSectionProps {
  branches: Branch[];
}

export default function BranchesSection({ branches }: BranchesSectionProps) {
  return (
    <section id="cabang" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow">Jaringan Resmi 3S</span>
            <h2 className="section-title">Kunjungi Cabang Yamaha Terdekat</h2>
          </div>
          <p className="section-subtitle">
            Melayani penjualan unit baru, servis berkala resmi, serta suku cadang asli
            Yamaha di titik strategis Kabupaten Temanggung.
          </p>
        </div>

        <div className="branches-grid">
          {branches.map((branch) => {
            const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              branch.mapsQuery
            )}`;
            const telHref = `tel:${branch.phone.replace(/[^\d+]/g, '')}`;

            return (
              <article key={branch.id} className="branch-card">
                <div>
                  <span className="branch-role">{branch.role}</span>
                  <h3 className="branch-name" style={{ marginTop: 4 }}>
                    {branch.name}
                  </h3>
                </div>

                <div className="branch-info-line">
                  <MapPin size={15} />
                  <span>
                    {branch.address}, {branch.district}
                  </span>
                </div>

                <div className="branch-info-line">
                  <Clock size={15} />
                  <span>{branch.hours}</span>
                </div>

                <div className="branch-info-line">
                  <Phone size={15} />
                  <span className="tabular">{branch.phone}</span>
                </div>

                <div className="branch-services">
                  {branch.services.map((srv) => (
                    <span key={srv} className="service-tag">
                      {srv}
                    </span>
                  ))}
                </div>

                <div className="branch-actions">
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-dark btn-sm"
                    style={{ flex: 1 }}
                  >
                    Petunjuk Arah
                    <ExternalLink size={13} />
                  </a>
                  <a href={telHref} className="btn btn-outline btn-sm">
                    Telepon
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
