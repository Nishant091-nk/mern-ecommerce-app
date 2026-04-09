import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown, Grid, List } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Beauty', 'Toys', 'Other'];
const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Latest' },
  { value: 'price', label: 'Price: Low → High' },
  { value: '-price', label: 'Price: High → Low' },
  { value: '-rating', label: 'Top Rated' },
  { value: '-numReviews', label: 'Most Reviewed' },
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(true);

  const page = Number(searchParams.get('page')) || 1;
  const keyword = searchParams.get('keyword') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || '-createdAt';

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = { page, limit: 12, sort };
        if (keyword) params.keyword = keyword;
        if (category) params.category = category;
        const { data } = await api.get('/products', { params });
        setProducts(data.products);
        setPages(data.pages);
        setTotal(data.total);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [searchParams.toString()]);

  const setParam = (key, value) => {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value);
    else p.delete(key);
    p.delete('page');
    setSearchParams(p);
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  const activeFilters = [
    keyword && { key: 'keyword', label: `"${keyword}"` },
    category && { key: 'category', label: category },
  ].filter(Boolean);

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#555', fontSize: 13, marginBottom: 12 }}>
          <Link to="/" style={{ color: '#555', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#c9a84c'} onMouseLeave={e => e.target.style.color = '#555'}>Home</Link>
          <span>/</span>
          <span style={{ color: '#888' }}>Products</span>
          {category && <><span>/</span><span style={{ color: '#c9a84c' }}>{category}</span></>}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 36 }}>
              {category || keyword ? (category || `Search: "${keyword}"`) : 'All Products'}
            </h1>
            <p style={{ color: '#555', fontSize: 14, marginTop: 4 }}>
              {loading ? 'Loading...' : `${total} product${total !== 1 ? 's' : ''} found`}
            </p>
          </div>
          {/* Sort & Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              onClick={() => setFiltersOpen(o => !o)}
              className="btn btn-ghost btn-sm"
              style={{ gap: 6 }}
            >
              <SlidersHorizontal size={14} />
              Filters
              <ChevronDown size={13} style={{ transition: 'transform 0.2s', transform: filtersOpen ? 'rotate(180deg)' : 'none' }} />
            </button>
            <select
              value={sort}
              onChange={e => setParam('sort', e.target.value)}
              style={{ padding: '8px 14px', fontSize: 13, width: 'auto', background: '#141414' }}
            >
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        {/* Active Filter Pills */}
        {activeFilters.length > 0 && (
          <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
            {activeFilters.map(f => (
              <span
                key={f.key}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.3)',
                  color: '#c9a84c', borderRadius: 20, padding: '4px 12px', fontSize: 12,
                }}
              >
                {f.label}
                <button
                  onClick={() => setParam(f.key, '')}
                  style={{ background: 'none', border: 'none', color: '#c9a84c', cursor: 'pointer', padding: 0, display: 'flex' }}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
            <button onClick={clearFilters} style={{ fontSize: 12, color: '#555', background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }}
              onMouseEnter={e => e.target.style.color = '#e05555'} onMouseLeave={e => e.target.style.color = '#555'}>
              Clear all
            </button>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: filtersOpen ? '220px 1fr' : '1fr', gap: 40, transition: 'all 0.3s' }}>
        {/* ─── Sidebar Filters ─── */}
        {filtersOpen && (
          <aside>
            <div style={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: 10, padding: 24, position: 'sticky', top: 88 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 18 }}>Filters</h3>
                {(category || keyword) && (
                  <button onClick={clearFilters} style={{ fontSize: 11, color: '#e05555', background: 'none', border: 'none', cursor: 'pointer', letterSpacing: 0.5 }}>
                    Reset
                  </button>
                )}
              </div>

              {/* Category */}
              <div>
                <h4 style={{ fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: '#c9a84c', marginBottom: 14 }}>
                  Category
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <button
                    onClick={() => setParam('category', '')}
                    style={{
                      textAlign: 'left', background: !category ? 'rgba(201,168,76,0.1)' : 'none',
                      border: `1px solid ${!category ? 'rgba(201,168,76,0.3)' : 'transparent'}`,
                      color: !category ? '#c9a84c' : '#666', padding: '8px 12px', borderRadius: 4,
                      fontSize: 13, cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit',
                    }}
                    onMouseEnter={e => { if (category) e.currentTarget.style.color = '#f0ede8'; }}
                    onMouseLeave={e => { if (category) e.currentTarget.style.color = '#666'; }}
                  >
                    All Categories
                  </button>
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setParam('category', cat)}
                      style={{
                        textAlign: 'left',
                        background: category === cat ? 'rgba(201,168,76,0.1)' : 'none',
                        border: `1px solid ${category === cat ? 'rgba(201,168,76,0.3)' : 'transparent'}`,
                        color: category === cat ? '#c9a84c' : '#666',
                        padding: '8px 12px', borderRadius: 4,
                        fontSize: 13, cursor: 'pointer', transition: 'all 0.15s', fontFamily: 'inherit',
                      }}
                      onMouseEnter={e => { if (category !== cat) e.currentTarget.style.color = '#f0ede8'; }}
                      onMouseLeave={e => { if (category !== cat) e.currentTarget.style.color = '#666'; }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* ─── Product Grid ─── */}
        <div>
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 24 }}>
              {Array(12).fill(0).map((_, i) => (
                <div key={i} className="skeleton" style={{ aspectRatio: '0.75', borderRadius: 10 }} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 0', color: '#444' }}>
              <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.3 }}>🔍</div>
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, marginBottom: 8, color: '#666' }}>
                No products found
              </h3>
              <p style={{ marginBottom: 24, fontSize: 14 }}>Try adjusting your filters</p>
              <button onClick={clearFilters} className="btn btn-outline">Clear Filters</button>
            </div>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 24 }}>
                {products.map(p => <ProductCard key={p._id} product={p} />)}
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 48 }}>
                  {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                    <button
                      key={p}
                      onClick={() => setParam('page', p.toString())}
                      style={{
                        width: 40, height: 40, borderRadius: 4,
                        background: p === page ? '#c9a84c' : '#141414',
                        border: `1px solid ${p === page ? '#c9a84c' : '#2a2a2a'}`,
                        color: p === page ? '#0a0a0a' : '#888',
                        fontWeight: p === page ? 700 : 400, fontSize: 14,
                        cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit',
                      }}
                      onMouseEnter={e => { if (p !== page) { e.currentTarget.style.borderColor = '#c9a84c'; e.currentTarget.style.color = '#c9a84c'; } }}
                      onMouseLeave={e => { if (p !== page) { e.currentTarget.style.borderColor = '#2a2a2a'; e.currentTarget.style.color = '#888'; } }}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
