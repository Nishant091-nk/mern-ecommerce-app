import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search, X, Save, ArrowLeft, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { AdminLayout } from './AdminLayout';
import api from '../../services/api';

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Beauty', 'Toys', 'Other'];
const EMPTY_FORM = { name: '', description: '', price: '', originalPrice: '', category: 'Electronics', brand: '', images: '', stock: '', featured: false, tags: '' };

/* ─── Product Form (Add / Edit) ─── */
export function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/products/${id}`).then(({ data }) => {
      setForm({
        name: data.name || '',
        description: data.description || '',
        price: data.price ?? '',
        originalPrice: data.originalPrice ?? '',
        category: data.category || 'Electronics',
        brand: data.brand || '',
        images: (data.images || []).join(', '),
        stock: data.stock ?? '',
        featured: data.featured || false,
        tags: (data.tags || []).join(', '),
      });
    }).catch(() => toast.error('Failed to load product')).finally(() => setFetching(false));
  }, [id]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
        stock: Number(form.stock),
        images: form.images.split(',').map(s => s.trim()).filter(Boolean),
        tags: form.tags.split(',').map(s => s.trim()).filter(Boolean),
      };
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        toast.success('Product updated!');
      } else {
        await api.post('/products', payload);
        toast.success('Product created!');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { width: '100%', padding: '10px 14px', background: '#111', border: '1px solid #2a2a2a', borderRadius: 6, color: '#f0ede8', fontSize: 14, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s' };
  const labelStyle = { display: 'block', fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: '#555', marginBottom: 8, fontWeight: 600 };
  const fieldStyle = { display: 'flex', flexDirection: 'column', gap: 6 };

  if (fetching) return <AdminLayout><div style={{ textAlign: 'center', padding: 80, color: '#444' }}>Loading...</div></AdminLayout>;

  return (
    <AdminLayout>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
        <button onClick={() => navigate('/admin/products')} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: '1px solid #2a2a2a', borderRadius: 6, padding: '8px 14px', color: '#888', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = '#c9a84c'; e.currentTarget.style.color = '#c9a84c'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = '#2a2a2a'; e.currentTarget.style.color = '#888'; }}>
          <ArrowLeft size={14} /> Back
        </button>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28 }}>{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
          <p style={{ color: '#555', fontSize: 13, marginTop: 4 }}>{isEdit ? 'Update product details' : 'Fill in the details below to create a new product'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Basic Info */}
            <div style={{ background: '#111', border: '1px solid #1e1e1e', borderRadius: 10, padding: 24 }}>
              <h3 style={{ fontSize: 14, letterSpacing: 1, textTransform: 'uppercase', color: '#c9a84c', marginBottom: 20, fontWeight: 600 }}>Basic Information</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={fieldStyle}>
                  <label style={labelStyle}>Product Name *</label>
                  <input required value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Sony WH-1000XM5 Headphones" style={inputStyle}
                    onFocus={e => e.target.style.borderColor = '#c9a84c'} onBlur={e => e.target.style.borderColor = '#2a2a2a'} />
                </div>
                <div style={fieldStyle}>
                  <label style={labelStyle}>Description *</label>
                  <textarea required value={form.description} onChange={e => set('description', e.target.value)} placeholder="Describe the product..." rows={4}
                    style={{ ...inputStyle, resize: 'vertical', minHeight: 100 }}
                    onFocus={e => e.target.style.borderColor = '#c9a84c'} onBlur={e => e.target.style.borderColor = '#2a2a2a'} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div style={fieldStyle}>
                    <label style={labelStyle}>Brand *</label>
                    <input required value={form.brand} onChange={e => set('brand', e.target.value)} placeholder="e.g. Sony" style={inputStyle}
                      onFocus={e => e.target.style.borderColor = '#c9a84c'} onBlur={e => e.target.style.borderColor = '#2a2a2a'} />
                  </div>
                  <div style={fieldStyle}>
                    <label style={labelStyle}>Category *</label>
                    <select required value={form.category} onChange={e => set('category', e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                      {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Pricing & Stock */}
            <div style={{ background: '#111', border: '1px solid #1e1e1e', borderRadius: 10, padding: 24 }}>
              <h3 style={{ fontSize: 14, letterSpacing: 1, textTransform: 'uppercase', color: '#c9a84c', marginBottom: 20, fontWeight: 600 }}>Pricing & Stock</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                <div style={fieldStyle}>
                  <label style={labelStyle}>Sale Price ($) *</label>
                  <input required type="number" min="0" step="0.01" value={form.price} onChange={e => set('price', e.target.value)} placeholder="99.99" style={inputStyle}
                    onFocus={e => e.target.style.borderColor = '#c9a84c'} onBlur={e => e.target.style.borderColor = '#2a2a2a'} />
                </div>
                <div style={fieldStyle}>
                  <label style={labelStyle}>Original Price ($)</label>
                  <input type="number" min="0" step="0.01" value={form.originalPrice} onChange={e => set('originalPrice', e.target.value)} placeholder="129.99" style={inputStyle}
                    onFocus={e => e.target.style.borderColor = '#c9a84c'} onBlur={e => e.target.style.borderColor = '#2a2a2a'} />
                </div>
                <div style={fieldStyle}>
                  <label style={labelStyle}>Stock *</label>
                  <input required type="number" min="0" value={form.stock} onChange={e => set('stock', e.target.value)} placeholder="50" style={inputStyle}
                    onFocus={e => e.target.style.borderColor = '#c9a84c'} onBlur={e => e.target.style.borderColor = '#2a2a2a'} />
                </div>
              </div>
            </div>

            {/* Images & Tags */}
            <div style={{ background: '#111', border: '1px solid #1e1e1e', borderRadius: 10, padding: 24 }}>
              <h3 style={{ fontSize: 14, letterSpacing: 1, textTransform: 'uppercase', color: '#c9a84c', marginBottom: 20, fontWeight: 600 }}>Images & Tags</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={fieldStyle}>
                  <label style={labelStyle}>Image URLs (comma separated)</label>
                  <input value={form.images} onChange={e => set('images', e.target.value)} placeholder="https://example.com/img1.jpg, https://example.com/img2.jpg" style={inputStyle}
                    onFocus={e => e.target.style.borderColor = '#c9a84c'} onBlur={e => e.target.style.borderColor = '#2a2a2a'} />
                  <span style={{ fontSize: 11, color: '#444' }}>Separate multiple URLs with commas</span>
                </div>
                <div style={fieldStyle}>
                  <label style={labelStyle}>Tags (comma separated)</label>
                  <input value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="wireless, audio, premium" style={inputStyle}
                    onFocus={e => e.target.style.borderColor = '#c9a84c'} onBlur={e => e.target.style.borderColor = '#2a2a2a'} />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Publish */}
            <div style={{ background: '#111', border: '1px solid #1e1e1e', borderRadius: 10, padding: 24 }}>
              <h3 style={{ fontSize: 14, letterSpacing: 1, textTransform: 'uppercase', color: '#c9a84c', marginBottom: 20, fontWeight: 600 }}>Publish</h3>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #1a1a1a' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: '#f0ede8' }}>Featured Product</div>
                  <div style={{ fontSize: 12, color: '#555', marginTop: 2 }}>Show on homepage</div>
                </div>
                <button type="button" onClick={() => set('featured', !form.featured)}
                  style={{ width: 44, height: 24, borderRadius: 12, background: form.featured ? '#c9a84c' : '#2a2a2a', border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.2s' }}>
                  <div style={{ width: 18, height: 18, borderRadius: '50%', background: '#fff', position: 'absolute', top: 3, left: form.featured ? 23 : 3, transition: 'left 0.2s' }} />
                </button>
              </div>
              <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button type="submit" disabled={loading}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', padding: '12px', background: loading ? '#2a2a2a' : '#c9a84c', color: loading ? '#555' : '#0a0a0a', border: 'none', borderRadius: 6, fontWeight: 700, fontSize: 14, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit', transition: 'all 0.2s' }}>
                  <Save size={15} />
                  {loading ? 'Saving...' : (isEdit ? 'Update Product' : 'Create Product')}
                </button>
                <button type="button" onClick={() => navigate('/admin/products')}
                  style={{ width: '100%', padding: '10px', background: 'none', border: '1px solid #2a2a2a', borderRadius: 6, color: '#666', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#555'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = '#2a2a2a'}>
                  Cancel
                </button>
              </div>
            </div>

            {/* Preview */}
            {form.name && (
              <div style={{ background: '#111', border: '1px solid #1e1e1e', borderRadius: 10, padding: 24 }}>
                <h3 style={{ fontSize: 14, letterSpacing: 1, textTransform: 'uppercase', color: '#c9a84c', marginBottom: 16, fontWeight: 600 }}>Preview</h3>
                <div style={{ background: '#0d0d0d', border: '1px solid #1e1e1e', borderRadius: 8, padding: 16 }}>
                  <div style={{ fontSize: 10, color: '#c9a84c', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>{form.brand} · {form.category}</div>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, marginBottom: 8, color: '#f0ede8' }}>{form.name}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 18, fontWeight: 700, color: '#c9a84c' }}>${form.price || '0'}</span>
                    {form.originalPrice && <span style={{ fontSize: 13, color: '#444', textDecoration: 'line-through' }}>${form.originalPrice}</span>}
                  </div>
                  {form.featured && <div style={{ marginTop: 8, display: 'inline-flex', alignItems: 'center', gap: 4, background: 'rgba(201,168,76,0.1)', color: '#c9a84c', fontSize: 10, padding: '3px 8px', borderRadius: 4, letterSpacing: 0.5 }}><Star size={10} />Featured</div>}
                </div>
              </div>
            )}
          </div>
        </div>
      </form>
    </AdminLayout>
  );
}

/* ─── Products List ─── */
export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/products?limit=100');
      setProducts(data.products);
    } catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleDelete = async () => {
    try {
      await api.delete(`/products/${deleteId}`);
      toast.success('Product deleted');
      setDeleteId(null);
      fetchProducts();
    } catch { toast.error('Failed to delete'); }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.brand.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, marginBottom: 4 }}>Products</h1>
          <p style={{ color: '#555', fontSize: 14 }}>{products.length} total products</p>
        </div>
        <Link to="/admin/products/new"
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '11px 20px', background: '#c9a84c', color: '#0a0a0a', border: 'none', borderRadius: 6, fontWeight: 700, fontSize: 14, textDecoration: 'none', transition: 'opacity 0.2s' }}
          onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
          <Plus size={16} /> Add Product
        </Link>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 24, maxWidth: 400 }}>
        <Search size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#444' }} />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
          style={{ width: '100%', padding: '10px 14px 10px 40px', background: '#111', border: '1px solid #2a2a2a', borderRadius: 6, color: '#f0ede8', fontSize: 14, fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' }}
          onFocus={e => e.target.style.borderColor = '#c9a84c'} onBlur={e => e.target.style.borderColor = '#2a2a2a'} />
        {search && <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#555', cursor: 'pointer', display: 'flex' }}><X size={14} /></button>}
      </div>

      {/* Table */}
      <div style={{ background: '#111', border: '1px solid #1e1e1e', borderRadius: 10, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 60, textAlign: 'center', color: '#444' }}>Loading products...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 60, textAlign: 'center', color: '#444' }}>
            {search ? 'No products match your search' : 'No products yet'}
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #1e1e1e' }}>
                {['Product', 'Category', 'Price', 'Stock', 'Featured', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: '#444', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, idx) => (
                <tr key={p._id} style={{ borderBottom: idx < filtered.length - 1 ? '1px solid #161616' : 'none', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#141414'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ fontWeight: 600, fontSize: 14, color: '#f0ede8', marginBottom: 2 }}>{p.name}</div>
                    <div style={{ fontSize: 12, color: '#555' }}>{p.brand}</div>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: 11, background: 'rgba(201,168,76,0.08)', color: '#c9a84c', border: '1px solid rgba(201,168,76,0.2)' }}>{p.category}</span>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <span style={{ fontWeight: 700, fontSize: 15, color: '#f0ede8' }}>${p.price}</span>
                    {p.originalPrice && <span style={{ fontSize: 11, color: '#444', textDecoration: 'line-through', marginLeft: 6 }}>${p.originalPrice}</span>}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <span style={{ color: p.stock === 0 ? '#e05555' : p.stock < 10 ? '#e5a020' : '#27ae60', fontWeight: 600, fontSize: 14 }}>{p.stock}</span>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    {p.featured ? <span style={{ color: '#c9a84c', fontSize: 12 }}>★ Yes</span> : <span style={{ color: '#333', fontSize: 12 }}>No</span>}
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link to={`/admin/products/edit/${p._id}`}
                        style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '7px 12px', background: 'rgba(91,141,217,0.1)', border: '1px solid rgba(91,141,217,0.25)', borderRadius: 5, color: '#5b8dd9', fontSize: 12, textDecoration: 'none', transition: 'all 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(91,141,217,0.2)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(91,141,217,0.1)'}>
                        <Pencil size={12} /> Edit
                      </Link>
                      <button onClick={() => setDeleteId(p._id)}
                        style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '7px 12px', background: 'rgba(224,85,85,0.1)', border: '1px solid rgba(224,85,85,0.25)', borderRadius: 5, color: '#e05555', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(224,85,85,0.2)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(224,85,85,0.1)'}>
                        <Trash2 size={12} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#111', border: '1px solid #2a2a2a', borderRadius: 12, padding: 32, maxWidth: 380, width: '90%', textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>🗑️</div>
            <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, marginBottom: 8 }}>Delete Product?</h3>
            <p style={{ color: '#555', fontSize: 14, marginBottom: 24 }}>This action cannot be undone. The product will be permanently removed.</p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button onClick={() => setDeleteId(null)} style={{ padding: '10px 24px', background: 'none', border: '1px solid #2a2a2a', borderRadius: 6, color: '#888', cursor: 'pointer', fontFamily: 'inherit', fontSize: 14 }}>Cancel</button>
              <button onClick={handleDelete} style={{ padding: '10px 24px', background: '#e05555', border: 'none', borderRadius: 6, color: '#fff', cursor: 'pointer', fontFamily: 'inherit', fontSize: 14, fontWeight: 700 }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
