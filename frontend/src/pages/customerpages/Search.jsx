import { useState } from 'react';
import { Camera, Gamepad2, House, LayoutGrid, Shirt, SlidersHorizontal, Smartphone, Trophy, Wrench } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ItemCard from '../../components/ItemCard';
import { categories } from '../../data/mockData';
import { useApp } from '../../contexts/AppContext';
import BackButton from '../../components/BackButton';
import SearchBar from '../../components/SearchBar';

const CATEGORY_ICONS = {
  all: LayoutGrid,
  electronics: Smartphone,
  cameras: Camera,
  gaming: Gamepad2,
  tools: Wrench,
  sports: Trophy,
  fashion: Shirt,
  home: House,
};

export default function Search() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { items } = useApp();
  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [category, setCategory] = useState(() => searchParams.get('category') || 'all');
  const [sortBy, setSortBy] = useState('nearest');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minRating, setMinRating] = useState('');
  const [maxDistance, setMaxDistance] = useState('');

  let results = items.filter(item => {
    const matchQ = !query || item.title.toLowerCase().includes(query.toLowerCase()) || item.category.toLowerCase().includes(query.toLowerCase());
    const matchCat = category === 'all' || item.category === category;
    const matchPrice = !maxPrice || item.price <= Number(maxPrice);
    const matchStock = !inStockOnly || item.available;
    const matchRating = !minRating || item.rating >= Number(minRating);
    const matchDistance = !maxDistance || parseFloat(item.distance) <= Number(maxDistance);
    return matchQ && matchCat && matchPrice && matchStock && matchRating && matchDistance;
  });

  if (sortBy === 'price') results = [...results].sort((a, b) => a.price - b.price);
  else if (sortBy === 'rating') results = [...results].sort((a, b) => b.rating - a.rating);

  return (
    <div className="page search-page">
      {/* Sticky Header */}
      <div className="search-sticky-header">
        <div className="search-title-row">
          <BackButton label="Back to previous page" />
          <h1>Browse rentals</h1>
        </div>
        {/* Search Bar */}
        <div className="search-page-tools">
          <SearchBar value={query} onChange={setQuery} onSearch={setQuery} />
          <button
            className={`search-filter-toggle${filtersOpen ? ' active' : ''}`}
            onClick={() => setFiltersOpen(open => !open)}
            aria-pressed={filtersOpen}
            aria-label="Toggle search filters"
          >
            <SlidersHorizontal size={18} color={filtersOpen ? 'white' : 'var(--ink-3)'} />
          </button>
        </div>
        {filtersOpen && (
          <div className="search-filter-panel">
            <label className="search-filter-group">
              Max $/day
              <input
                type="number" min="0" value={maxPrice}
                onChange={e => setMaxPrice(e.target.value)}
                className="search-filter-control"
              />
            </label>
            <label className="search-filter-group search-filter-stock">
              <input className="search-filter-checkbox" type="checkbox" checked={inStockOnly} onChange={e => setInStockOnly(e.target.checked)} />
              Available now
            </label>
            <label className="search-filter-group">
              Min rating
              <select
                value={minRating}
                onChange={e => setMinRating(e.target.value)}
                className="search-filter-control"
              >
                <option value="">Any</option>
                <option value="4.8">4.8+</option>
                <option value="4.5">4.5+</option>
                <option value="4.0">4.0+</option>
              </select>
            </label>
            <label className="search-filter-group">
              Max distance
              <select
                value={maxDistance}
                onChange={e => setMaxDistance(e.target.value)}
                className="search-filter-control"
              >
                <option value="">Any</option>
                <option value="2">2 mi</option>
                <option value="3">3 mi</option>
                <option value="5">5 mi</option>
              </select>
            </label>
            {(maxPrice || inStockOnly || minRating || maxDistance) && (
              <button
                className="search-filter-clear"
                onClick={() => { setMaxPrice(''); setInStockOnly(false); setMinRating(''); setMaxDistance(''); }}
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>

      <div style={{ padding: '14px 20px 0' }}>
        <div className="home-category-strip" role="group" aria-label="Rental categories">
          {categories.map(cat => {
            const Icon = CATEGORY_ICONS[cat.id];
            const selected = category === cat.id;
            return (
              <button
                className={`home-category-pill${selected ? ' active' : ''}`}
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                aria-pressed={selected}
                type="button"
              >
                <Icon size={18} aria-hidden="true" />
                <span>{cat.id === 'home' ? 'Household' : cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Sort bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <span style={{ fontSize: 14, color: 'var(--ink-3)', fontWeight: 500 }}>{results.length} results</span>
          <label style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '0 10px', background: 'var(--surface-1)', border: '1.5px solid var(--line-1)',
            borderRadius: 10, fontSize: 13, color: 'var(--ink-1)', fontWeight: 600,
          }}>
            <select aria-label="Sort results" value={sortBy} onChange={event => setSortBy(event.target.value)} style={{ border: 0, outline: 0, padding: '9px 0', background: 'transparent', font: 'inherit', color: 'inherit' }}>
              <option value="nearest">Nearest</option>
              <option value="price">Price: Low to High</option>
              <option value="rating">Top rated</option>
            </select>
          </label>
        </div>
      </div>

      {/* Results Grid */}
      <div style={{ padding: '0 20px 24px' }}>
        {results.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: 56, marginBottom: 12 }}>🔍</div>
            <p style={{ fontWeight: 700, fontSize: 16, color: 'var(--ink-1)', marginBottom: 6 }}>No items found</p>
            <p style={{ color: 'var(--ink-4)', fontSize: 13 }}>Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="rental-grid">
            {results.map(item => <ItemCard key={item.id} item={item} />)}
          </div>
        )}
      </div>
    </div>
  );
}
