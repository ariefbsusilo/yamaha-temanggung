import { useMemo, useState } from 'react';
import { Check, GitCompareArrows, Heart, Search } from 'lucide-react';
import { calculateMonthlyInstallment, formatRupiah } from '../lib/dataStore';
import {
  CATEGORY_OPTIONS,
  type LeasingPartner,
  type Motorcycle,
  type MotorcycleCategory,
} from '../types';

interface CatalogSectionProps {
  motorcycles: Motorcycle[];
  favorites: string[];
  compareIds: string[];
  defaultLeasing: LeasingPartner;
  hideHeader?: boolean;
  onToggleFavorite: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onSelectMotorcycle: (moto: Motorcycle) => void;
  onSimulateCredit: (moto: Motorcycle) => void;
}

type SortMode = 'featured' | 'price-asc' | 'price-desc' | 'name';

export default function CatalogSection({
  motorcycles,
  favorites,
  compareIds,
  defaultLeasing,
  hideHeader,
  onToggleFavorite,
  onToggleCompare,
  onSelectMotorcycle,
}: CatalogSectionProps) {
  const [activeCategory, setActiveCategory] = useState<'ALL' | MotorcycleCategory>('ALL');
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [selectedColors, setSelectedColors] = useState<Record<string, number>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = motorcycles.filter((moto) => {
      const catMatch = activeCategory === 'ALL' || moto.category === activeCategory;
      const qMatch =
        !q ||
        moto.name.toLowerCase().includes(q) ||
        moto.tagline.toLowerCase().includes(q) ||
        moto.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'price-asc') return a.otrPrice - b.otrPrice;
      if (sortMode === 'price-desc') return b.otrPrice - a.otrPrice;
      if (sortMode === 'name') return a.name.localeCompare(b.name);
      return (a.sortOrder || 99) - (b.sortOrder || 99);
    });
  }, [motorcycles, activeCategory, query, sortMode]);

  return (
    <section id="katalog" className={`section ${hideHeader ? 'section-compact' : ''}`}>
      <div className="container">
        {!hideHeader && (
          <div className="section-head">
            <div>
              <span className="eyebrow">Katalog Resmi 2026</span>
              <h2 className="section-title">Pilih Unit Yamaha Terbaik untuk Anda</h2>
            </div>
            <p className="section-subtitle">
              Menampilkan seluruh lini resmi yamaha-motor.co.id yang tersedia di Yamaha Sudirman Motor Temanggung. Pilih kategori, bandingkan unit, atau simulasikan kredit.
            </p>
          </div>
        )}

        <div className="catalog-toolbar">
          <div className="category-tabs" role="tablist" aria-label="Filter kategori motor">
            <button
              type="button"
              id="filter-cat-all"
              role="tab"
              aria-selected={activeCategory === 'ALL'}
              className={`cat-tab ${activeCategory === 'ALL' ? 'active' : ''}`}
              onClick={() => setActiveCategory('ALL')}
            >
              Semua ({motorcycles.length})
            </button>
            {CATEGORY_OPTIONS.map((cat) => {
              const count = motorcycles.filter((m) => m.category === cat).length;
              if (count === 0) return null;
              return (
                <button
                  key={cat}
                  type="button"
                  id={`filter-cat-${cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                  role="tab"
                  aria-selected={activeCategory === cat}
                  className={`cat-tab ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          <div className="catalog-controls">
            <div className="search-box">
              <Search size={15} />
              <input
                type="search"
                id="catalog-search-input"
                className="input search-input"
                placeholder="Cari model motor..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              id="catalog-sort-select"
              className="select sort-select"
              aria-label="Urutkan katalog"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
            >
              <option value="featured">Urutan Unggulan</option>
              <option value="price-asc">Harga Terendah</option>
              <option value="price-desc">Harga Tertinggi</option>
              <option value="name">Nama A–Z</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <p>Tidak ada unit motor yang cocok dengan pencarian Anda.</p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ marginTop: 14 }}
              onClick={() => {
                setActiveCategory('ALL');
                setQuery('');
              }}
            >
              Tampilkan Semua Unit
            </button>
          </div>
        ) : (
          <div className="catalog-grid">
            {filtered.map((moto) => {
              const colorIdx = selectedColors[moto.id] || 0;
              const activeColor = moto.colors[colorIdx] || moto.colors[0];
              const isFav = favorites.includes(moto.id);
              const isCompared = compareIds.includes(moto.id);
              const estInstallment = calculateMonthlyInstallment(
                moto.otrPrice,
                moto.minDp,
                35,
                defaultLeasing.flatRateMonthly
              );

              return (
                <article key={moto.id} className="moto-card">
                  <div
                    className="moto-media"
                    onClick={() => onSelectMotorcycle(moto)}
                  >
                    <img
                      key={activeColor?.image || moto.image}
                      src={activeColor?.image || moto.image}
                      alt={`Yamaha ${moto.name}${activeColor ? ` - ${activeColor.name}` : ''}`}
                      width={480}
                      height={320}
                      loading="lazy"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.dataset.fallbackApplied) return;
                        img.dataset.fallbackApplied = '1';
                        img.src = moto.image;
                      }}
                    />
                    <div className="moto-top-overlay">
                      {moto.badge ? (
                        <span
                          className={`moto-badge ${
                            moto.badge.toLowerCase().includes('promo') ? 'crimson' : ''
                          }`}
                        >
                          {moto.badge}
                        </span>
                      ) : (
                        <span />
                      )}
                      <button
                        type="button"
                        className={`moto-fav-btn ${isFav ? 'active' : ''}`}
                        aria-label={`Simpan ${moto.name} ke favorit`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(moto.id);
                        }}
                      >
                        <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>

                  <div className="moto-body">
                    <div className="moto-cat-row">
                      <span className="moto-cat">{moto.category}</span>
                      <span className="moto-cc">{moto.engineCc}</span>
                    </div>

                    <h3
                      className="moto-title"
                      onClick={() => onSelectMotorcycle(moto)}
                    >
                      {moto.name}
                    </h3>
                    <p className="moto-tagline">{moto.tagline}</p>

                    {moto.colors.length > 0 && (
                      <div className="swatch-row">
                        <div className="swatches" role="group" aria-label={`Pilihan warna ${moto.name}`}>
                          {moto.colors.map((color, idx) => (
                            <button
                              key={color.name}
                              type="button"
                              className={`swatch ${idx === colorIdx ? 'active' : ''}`}
                              style={{ backgroundColor: color.hex }}
                              title={color.name}
                              aria-label={color.name}
                              onClick={() =>
                                setSelectedColors((prev) => ({
                                  ...prev,
                                  [moto.id]: idx,
                                }))
                              }
                            />
                          ))}
                        </div>
                        <span className="swatch-label">{activeColor?.name}</span>
                      </div>
                    )}

                    <div className="moto-price-row">
                      <div>
                        <span className="price-caption">{moto.priceLabel || "Harga Mulai Dari"}</span>
                        <span className="price-value">{formatRupiah(moto.otrPrice)}</span>
                      </div>
                      <div className="price-installment">
                        <span className="price-caption">Cicilan mulai</span>
                        {formatRupiah(estInstallment)}/bln
                      </div>
                    </div>

                    <div className="moto-actions">
                      <button
                        type="button"
                        className="btn btn-dark btn-sm"
                        onClick={() => onSelectMotorcycle(moto)}
                      >
                        Spesifikasi &amp; Varian
                      </button>
                      <button
                        type="button"
                        className={`compare-toggle ${isCompared ? 'active' : ''}`}
                        aria-label={`Bandingkan ${moto.name}`}
                        title="Bandingkan unit (maks. 3)"
                        onClick={() => onToggleCompare(moto.id)}
                      >
                        {isCompared ? <Check size={14} /> : <GitCompareArrows size={14} />}
                        <span>{isCompared ? 'Dipilih' : 'Banding'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
