import { useState } from 'react';
import { Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildWhatsAppUrl } from '../lib/dataStore';
import type { Branch, DealerSettings } from '../types';

interface BranchRouteMapProps {
  branches: Branch[];
  settings: DealerSettings;
  title?: string;
  description?: string;
  compact?: boolean;
}

const DEFAULT_COORDS: Record<string, { x: number; y: number; labelOffset: { dx: number; dy: number; anchor: 'start' | 'end' | 'middle' } }> = {
  'sudirman-motor-pusat': { x: 438, y: 274, labelOffset: { dx: 18, dy: 6, anchor: 'start' } },
  'sudirman-motor-2': { x: 344, y: 112, labelOffset: { dx: 16, dy: 5, anchor: 'start' } },
  'sudirman-motor-3': { x: 548, y: 136, labelOffset: { dx: 16, dy: 5, anchor: 'start' } },
};

const FALLBACK_COORDS = [
  { x: 438, y: 274, labelOffset: { dx: 18, dy: 6, anchor: 'start' as const } },
  { x: 344, y: 112, labelOffset: { dx: 16, dy: 5, anchor: 'start' as const } },
  { x: 548, y: 136, labelOffset: { dx: 16, dy: 5, anchor: 'start' as const } },
];

export default function BranchRouteMap({
  branches,
  settings,
  title = 'Tiga cabang di Temanggung',
  description = 'Pilih lokasi pada peta atau daftar untuk melihat jam buka, nomor telepon, dan arah langsung.',
  compact = false,
}: BranchRouteMapProps) {
  const [selectedId, setSelectedId] = useState(branches[0]?.id || '');

  if (branches.length === 0) return null;

  const activeBranch = branches.find((b) => b.id === selectedId) || branches[0];
  const activeWaPhone = activeBranch.whatsapp || settings.whatsappSales;
  const activeWaUrl = buildWhatsAppUrl(
    activeWaPhone,
    `Halo ${activeBranch.name} (${activeBranch.district}), saya ingin menanyakan info motor, servis, atau spare part Yamaha.`
  );
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    activeBranch.mapsQuery
  )}`;
  const telHref = `tel:${activeBranch.phone.replace(/[^\d+]/g, '')}`;

  const positioned = branches.map((branch, idx) => {
    const preset = DEFAULT_COORDS[branch.id] || FALLBACK_COORDS[idx % FALLBACK_COORDS.length];
    return {
      branch,
      x: branch.mapNode?.x ?? preset.x,
      y: branch.mapNode?.y ?? preset.y,
      labelOffset: preset.labelOffset,
      isHq: idx === 0 || branch.id === 'sudirman-motor-pusat',
    };
  });

  const hqNode = positioned.find((n) => n.isHq) || positioned[0];

  return (
    <div className={`route-map-block ${compact ? 'compact' : ''}`}>
      <div className="route-map-head">
        <div>
          <h2 className="section-title">{title}</h2>
          <p className="route-map-sub">{description}</p>
        </div>

        <div className="branch-switcher" role="group" aria-label="Pilih cabang dealer">
          {branches.map((branch) => {
            const isSelected = branch.id === activeBranch.id;
            return (
              <button
                key={branch.id}
                type="button"
                className={`branch-pill-btn ${isSelected ? 'active' : ''}`}
                aria-pressed={isSelected}
                onClick={() => setSelectedId(branch.id)}
              >
                {branch.district}
              </button>
            );
          })}
        </div>
      </div>

      <div className="route-map-grid">
        {/* Signature Interactive Sindoro–Sumbing Route Map */}
        <div className="route-map-canvas">
          <svg
            viewBox="0 0 720 360"
            className="route-map-svg"
            role="group"
            aria-label="Peta skematik tiga cabang Yamaha Sudirman Motor di Temanggung dengan siluet Gunung Sindoro dan Sumbing"
          >
            {/* Subtle base paper grid-free clean surface */}
            <rect x="0" y="0" width="720" height="360" fill="#eef0f3" />

            {/* Stylized contour ridges — Gunung Sindoro (barat laut) */}
            <path
              d="M-10 245 L58 214 L106 174 L148 134 L172 110 L185 104 L199 112 L236 154 L288 198 L334 226 L-10 245 Z"
              fill="#dfe3e8"
            />
            <path
              d="M110 172 L152 132 L176 108 L185 104 L196 112 L212 134 L182 128 L160 144 Z"
              fill="#b9bec4"
              opacity="0.55"
            />
            <line x1="185" y1="88" x2="185" y2="104" stroke="#555d69" strokeWidth="1" />
            <text
              x="185"
              y="68"
              textAnchor="middle"
              className="map-mountain-label"
            >
              G. Sindoro
            </text>
            <text
              x="185"
              y="82"
              textAnchor="middle"
              className="map-mountain-elev"
            >
              3.153 mdpl
            </text>

            {/* Stylized contour ridges — Gunung Sumbing (barat daya) */}
            <path
              d="M-10 360 L64 316 L124 268 L174 218 L208 190 L224 185 L240 192 L286 238 L342 292 L392 360 Z"
              fill="#d4d9e0"
            />
            <path
              d="M168 224 L208 190 L224 185 L238 194 L256 218 L224 210 L196 226 Z"
              fill="#b9bec4"
              opacity="0.65"
            />
            <text
              x="122"
              y="326"
              textAnchor="middle"
              className="map-mountain-label"
            >
              G. Sumbing
            </text>
            <text
              x="122"
              y="340"
              textAnchor="middle"
              className="map-mountain-elev"
            >
              3.371 mdpl
            </text>

            {/* Kledung pass dashed corridor */}
            <path
              d="M18 196 Q 130 220, 272 204 T 438 274"
              fill="none"
              stroke="#b9bec4"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            <text x="278" y="196" className="map-road-label">
              Kledung
            </text>

            {/* Eastward provincial corridor hint toward Kranggan/Secang */}
            <path
              d={`M ${hqNode.x} ${hqNode.y} Q 542 288, 696 314`}
              fill="none"
              stroke="#b9bec4"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            <text x="646" y="330" textAnchor="middle" className="map-road-label">
              Magelang / Secang
            </text>

            {/* North compass indicator (subtle) */}
            <g transform="translate(672, 42)" aria-hidden="true">
              <circle cx="0" cy="0" r="16" fill="#f7f8fa" stroke="#b9bec4" strokeWidth="1" />
              <path d="M0 -9 L4 5 L0 2 L-4 5 Z" fill="#0e1013" />
              <text x="0" y="29" textAnchor="middle" className="map-compass-label">
                U
              </text>
            </g>

            {/* Inter-branch route arcs */}
            {positioned.map((node) => {
              if (node.branch.id === hqNode.branch.id) return null;
              const isSelectedRoute =
                activeBranch.id === node.branch.id || activeBranch.id === hqNode.branch.id;
              const ctrlX = (hqNode.x + node.x) / 2 + (node.x < hqNode.x ? -28 : 26);
              const ctrlY = (hqNode.y + node.y) / 2 + 12;

              return (
                <path
                  key={`route-${node.branch.id}`}
                  d={`M ${hqNode.x} ${hqNode.y} Q ${ctrlX} ${ctrlY}, ${node.x} ${node.y}`}
                  fill="none"
                  stroke={isSelectedRoute ? '#1d3fa6' : '#8a939e'}
                  strokeWidth={isSelectedRoute ? 3.5 : 2}
                  strokeLinecap="round"
                  className="map-route-path"
                />
              );
            })}

            {/* Secondary connector between Ngadirejo and Kandangan */}
            {positioned.length >= 3 && (
              <path
                d={`M ${positioned[1].x} ${positioned[1].y} Q 446 92, ${positioned[2].x} ${positioned[2].y}`}
                fill="none"
                stroke="#b9bec4"
                strokeWidth="1.6"
                strokeDasharray="4 5"
              />
            )}

            {/* Branch Interactive Markers */}
            {positioned.map((node) => {
              const isSelected = node.branch.id === activeBranch.id;
              const pinFill = node.isHq
                ? isSelected
                  ? '#c8102e'
                  : '#0e1013'
                : isSelected
                  ? '#1d3fa6'
                  : '#0e1013';

              return (
                <g
                  key={node.branch.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${node.branch.district}${node.isHq && settings.yacsCode ? ` Pusat ${settings.yacsCode}` : ''} — ${node.branch.name}`}
                  aria-pressed={isSelected}
                  className="map-node"
                  onClick={() => setSelectedId(node.branch.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(node.branch.id);
                    }
                  }}
                >
                  <circle
                    cx="0"
                    cy="0"
                    r={isSelected ? 18 : 13}
                    fill={node.isHq ? 'rgba(200, 16, 46, 0.14)' : 'rgba(29, 63, 166, 0.14)'}
                    opacity={isSelected ? 1 : 0}
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r={node.isHq ? 10 : 8}
                    fill={pinFill}
                    stroke="#f7f8fa"
                    strokeWidth="2.5"
                  />
                  <text
                    x={node.labelOffset.dx}
                    y={node.labelOffset.dy}
                    textAnchor={node.labelOffset.anchor}
                    className={`map-node-label ${isSelected ? 'active' : ''}`}
                  >
                    {node.branch.district}
                  </text>
                  {node.isHq && settings.yacsCode && (
                    <text
                      x={node.labelOffset.dx}
                      y={node.labelOffset.dy + 16}
                      textAnchor={node.labelOffset.anchor}
                      className="map-node-sub"
                    >
                      Pusat · {settings.yacsCode}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          <p className="route-map-caption">
            Peta skematik relatif wilayah Kabupaten Temanggung — bukan skala ukur jalan.
          </p>
        </div>

        {/* Selected Branch Detail Panel */}
        <aside className="route-map-panel" aria-live="polite">
          <div className="route-panel-head">
            <span className="route-panel-role">{activeBranch.role}</span>
            <h3>{activeBranch.name}</h3>
          </div>

          <dl className="route-panel-dl">
            <div>
              <dt>
                <MapPin size={15} aria-hidden="true" />
                Alamat
              </dt>
              <dd>
                {activeBranch.address}, {activeBranch.district}
              </dd>
            </div>
            <div>
              <dt>
                <Clock size={15} aria-hidden="true" />
                Jam buka
              </dt>
              <dd className="tabular">{activeBranch.hours}</dd>
            </div>
            <div>
              <dt>
                <Phone size={15} aria-hidden="true" />
                Telepon
              </dt>
              <dd>
                <a href={telHref} className="route-phone-link tabular">
                  {activeBranch.phone}
                </a>
              </dd>
            </div>
          </dl>

          <div className="route-panel-services">
            {activeBranch.services.map((srv) => (
              <span key={srv} className="route-service-item">
                {srv}
              </span>
            ))}
          </div>

          <div className="route-panel-actions">
            <a
              href={activeWaUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
            >
              <MessageCircle size={16} aria-hidden="true" />
              Chat WhatsApp
            </a>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline"
            >
              Petunjuk arah
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
