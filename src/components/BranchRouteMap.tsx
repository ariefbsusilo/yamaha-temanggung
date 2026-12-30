import { useState } from 'react';
import { Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildWhatsAppUrl, getBranchOpenStatus } from '../lib/dataStore';
import type { Branch, DealerSettings } from '../types';

interface BranchRouteMapProps {
  branches: Branch[];
  settings: DealerSettings;
  title?: string;
  description?: string;
  compact?: boolean;
}

const DEFAULT_COORDS: Record<string, { x: number; y: number; labelOffset: { dx: number; dy: number; anchor: 'start' | 'end' | 'middle' } }> = {
  'sudirman-motor-pusat': { x: 438, y: 274, labelOffset: { dx: 18, dy: 5, anchor: 'start' } },
  'sudirman-motor-2': { x: 344, y: 112, labelOffset: { dx: 16, dy: 5, anchor: 'start' } },
  'sudirman-motor-3': { x: 548, y: 136, labelOffset: { dx: 16, dy: 5, anchor: 'start' } },
};

const FALLBACK_COORDS = [
  { x: 438, y: 274, labelOffset: { dx: 18, dy: 5, anchor: 'start' as const } },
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
  const openStatus = getBranchOpenStatus(activeBranch.hours);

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
        {/* Topographic Cartographic Art — Gunung Sindoro & Sumbing */}
        <div className="route-map-canvas">
          <svg
            viewBox="0 0 720 360"
            className="route-map-svg"
            role="group"
            aria-label="Peta skematik tiga cabang Yamaha Sudirman Motor di Temanggung dengan siluet Gunung Sindoro dan Sumbing"
          >
            <rect x="0" y="0" width="720" height="360" fill="#f1f3f6" />

            {/* Subtle hairline cartographic reference crosshairs */}
            <g stroke="#dce0e6" strokeWidth="1" aria-hidden="true">
              <line x1="0" y1="180" x2="720" y2="180" strokeDasharray="2 8" />
              <line x1="360" y1="0" x2="360" y2="360" strokeDasharray="2 8" />
            </g>

            {/* Layered topographic contours — Gunung Sindoro (barat laut) */}
            <g aria-hidden="true">
              <path
                d="M-14 252 Q 82 224, 134 176 Q 168 134, 185 104 Q 204 134, 244 176 Q 294 218, 354 240"
                fill="none"
                stroke="#d0d5dc"
                strokeWidth="1"
              />
              <path
                d="M14 236 Q 92 208, 140 166 Q 170 132, 185 104 Q 202 132, 232 164 Q 272 198, 326 222"
                fill="#e2e6ec"
                stroke="#c7cdd6"
                strokeWidth="0.9"
              />
              <path
                d="M58 214 Q 112 188, 148 154 Q 172 128, 185 104 Q 200 128, 224 152 Q 254 178, 294 198"
                fill="#d6dbe3"
                stroke="#b9bec4"
                strokeWidth="0.9"
              />
              <path
                d="M114 174 Q 146 148, 168 126 L185 104 L202 126 Q 222 146, 246 164 Q 206 156, 185 162 Q 154 156, 114 174 Z"
                fill="#b9bec4"
                opacity="0.52"
              />
            </g>

            <line x1="185" y1="88" x2="185" y2="104" stroke="#4b525c" strokeWidth="1" />
            <text x="185" y="68" textAnchor="middle" className="map-mountain-label">
              G. Sindoro
            </text>
            <text x="185" y="82" textAnchor="middle" className="map-mountain-elev">
              3.153 mdpl
            </text>

            {/* Layered topographic contours — Gunung Sumbing (barat daya) */}
            <g aria-hidden="true">
              <path
                d="M-12 360 Q 74 316, 134 266 Q 186 218, 224 185 Q 262 218, 314 268 Q 368 318, 412 360 Z"
                fill="#dde1e8"
                stroke="#c7cdd6"
                strokeWidth="0.9"
              />
              <path
                d="M36 360 Q 100 318, 148 274 Q 190 230, 224 185 Q 256 226, 296 268 Q 338 312, 376 360 Z"
                fill="#cfd5de"
                stroke="#b9bec4"
                strokeWidth="0.9"
              />
              <path
                d="M158 242 Q 192 214, 224 185 Q 254 212, 286 242 Q 248 232, 224 238 Q 194 230, 158 242 Z"
                fill="#b9bec4"
                opacity="0.6"
              />
              {/* Fine contour arcs on Sumbing slope */}
              <path
                d="M106 310 Q 168 272, 224 266 Q 280 272, 336 312"
                fill="none"
                stroke="#b9bec4"
                strokeWidth="0.8"
              />
            </g>

            <text x="120" y="324" textAnchor="middle" className="map-mountain-label">
              G. Sumbing
            </text>
            <text x="120" y="338" textAnchor="middle" className="map-mountain-elev">
              3.371 mdpl
            </text>

            {/* Provincial arterial corridors */}
            <path
              d="M16 196 Q 130 220, 272 204 T 438 274"
              fill="none"
              stroke="#b9bec4"
              strokeWidth="1.6"
              strokeDasharray="5 6"
            />
            <text x="278" y="196" className="map-road-label">
              Kledung
            </text>

            <path
              d={`M ${hqNode.x} ${hqNode.y} Q 542 288, 696 314`}
              fill="none"
              stroke="#b9bec4"
              strokeWidth="1.6"
              strokeDasharray="5 6"
            />
            <text x="646" y="330" textAnchor="middle" className="map-road-label">
              Magelang / Secang
            </text>

            {/* Refined minimal compass rose */}
            <g transform="translate(670, 44)" aria-hidden="true">
              <circle cx="0" cy="0" r="19" fill="#f7f8fa" stroke="#b9bec4" strokeWidth="1" />
              <line x1="-13" y1="0" x2="13" y2="0" stroke="#d0d5dc" strokeWidth="1" />
              <line x1="0" y1="-13" x2="0" y2="13" stroke="#d0d5dc" strokeWidth="1" />
              <path d="M0 -11 L3.5 4 L0 1.5 L-3.5 4 Z" fill="#0e1013" />
              <text x="0" y="32" textAnchor="middle" className="map-compass-label">
                U
              </text>
            </g>

            {/* Secondary connector between Ngadirejo and Kandangan */}
            {positioned.length >= 3 && (
              <path
                d={`M ${positioned[1].x} ${positioned[1].y} Q 446 92, ${positioned[2].x} ${positioned[2].y}`}
                fill="none"
                stroke="#b9bec4"
                strokeWidth="1.5"
                strokeDasharray="3 5"
              />
            )}

            {/* Primary inter-branch route arcs */}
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
                  stroke={isSelectedRoute ? '#1d3fa6' : '#96a0ac'}
                  strokeWidth={isSelectedRoute ? 3 : 1.75}
                  strokeLinecap="round"
                  className="map-route-path"
                />
              );
            })}

            {/* Interactive Branch Markers */}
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
                  aria-label={`${node.branch.district}${node.isHq && settings.yacsCode ? ` Pusat · ${settings.yacsCode}` : ''} — ${node.branch.name}`}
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
                    r={isSelected ? 19 : 13}
                    fill="none"
                    stroke={node.isHq ? '#c8102e' : '#1d3fa6'}
                    strokeWidth="1.5"
                    opacity={isSelected ? 0.55 : 0}
                    className={isSelected ? 'map-node-pulse' : undefined}
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r={node.isHq ? 9.5 : 7.5}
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

        {/* Crisp white architectural branch detail panel */}
        <aside key={activeBranch.id} className="route-map-panel route-map-panel-v3 route-panel-swap" aria-live="polite">
          <div className="route-panel-head">
            <div className="route-panel-meta-top">
              <span className="route-panel-role">{activeBranch.role}</span>
              {openStatus && (
                <span className={`branch-live-status ${openStatus.isOpen ? 'is-open' : 'is-closed'}`}>
                  <span className="status-dot" aria-hidden="true" />
                  {openStatus.label}
                </span>
              )}
            </div>
            <h3>{activeBranch.name}</h3>
          </div>

          <dl className="route-panel-dl route-panel-dl-v3">
            <div>
              <dt>
                <MapPin size={14} aria-hidden="true" />
                Alamat
              </dt>
              <dd>
                {activeBranch.address}, {activeBranch.district}
              </dd>
            </div>
            <div>
              <dt>
                <Clock size={14} aria-hidden="true" />
                Jam buka
              </dt>
              <dd className="tabular">{activeBranch.hours}</dd>
            </div>
            <div>
              <dt>
                <Phone size={14} aria-hidden="true" />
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
