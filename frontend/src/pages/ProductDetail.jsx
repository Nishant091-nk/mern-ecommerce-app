import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Star, ShoppingCart, Package, ChevronLeft, Heart, Share2, Tag, Shield } from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const StarRating = ({ rating, interactive = false, onRate, size = 18 }) => (
  <div style={{ display: 'flex', gap: 4 }}>
    {[1, 2, 3, 4, 5].map(s => (
      <Star
        key={s} size={size}
        fill={s <= Math.round(rating) ? '#c9a84c' : 'none'}
        color={s <= Math.round(rating) ? '#c9a84c' : '#333'}
        style={{ cursor: interactive ? 'pointer' : 'default', transition: 'all 0.15s' }}
        onClick={() => interactive && onRate && onRate(s)}
        onMouseEnter={e => interactive && (e.target.style.transform = 'scale(1.2)')}
        onMouseLeave={e => interactive && (e.target.style.transform = 'none')}
      />
    ))}
  </div>
);

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, loading: cartLoading } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [activeTab, setActiveTab] = useState('description');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchProduct = async () => {
    try {
      const { data } = await api.get(`/products/${id}`);
      setProduct(data);
    } catch {
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProduct(); }, [id]);

  const handleAddToCart = async () => {
    const success = await addToCart(product._id, qty);
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to review'); return; }
    setSubmittingReview(true);
    try {
      await api.post(`/products/${id}/reviews`, reviewForm);
      toast.success('Review submitted!');
      setReviewForm({ rating: 5, comment: '' });
      fetchProduct();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '40px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64 }}>
          <div className="skeleton" style={{ aspectRatio: '1', borderRadius: 10 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[30, 60, 20, 40, 80, 50].map((w, i) => (
              <div key={i} className="skeleton" style={{ height: 20, width: `${w}%`, borderRadius: 4 }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const images = product.images?.length ? product.images : [`https://picsum.photos/seed/${product._id}/600/600`];
  const discount = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;
  const isOutOfStock = product.stock === 0;

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ background: '#0d0d0d', borderBottom: '1px solid #1a1a1a' }}>
        <div className="container" style={{ padding: '14px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#555', fontSize: 13 }}>
            <Link to="/" style={{ color: '#555' }}>Home</Link>
            <span>/</span>
            <Link to="/products" style={{ color: '#555' }}>Products</Link>
            <span>/</span>
            <Link to={`/products?category=${product.category}`} style={{ color: '#555' }}>{product.category}</Link>
            <span>/</span>
            <span style={{ color: '#888', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 200 }}>{product.name}</span>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '48px 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 72, marginBottom: 80 }}>
          {/* ─── Images ─── */}
          <div>
            <div style={{ position: 'relative', marginBottom: 16, borderRadius: 10, overflow: 'hidden', background: '#141414', aspectRatio: '1' }}>
              {discount > 0 && (
                <div style={{ position: 'absolute', top: 16, left: 16, zIndex: 2 }}>
                  <span className="badge badge-gold" style={{ fontSize: 13, padding: '4px 12px' }}>-{discount}%</span>
                </div>
              )}
              <img
                src={images[activeImg]}
                alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'opacity 0.3s' }}
              />
            </div>

            {images.length > 1 && (
              <div style={{ display: 'flex', gap: 12, overflowX: 'auto' }}>
                {images.map((img, i) => (
                  <div
                    key={i}
                    onClick={() => setActiveImg(i)}
                    style={{
                      width: 80, height: 80, borderRadius: 6, overflow: 'hidden',
                      cursor: 'pointer', flexShrink: 0,
                      border: `2px solid ${i === activeImg ? '#c9a84c' : '#2a2a2a'}`,
                      transition: 'border-color 0.2s',
                    }}
                  >
                    <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ─── Product Info ─── */}
          <div>
            {/* Brand & Category */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <span style={{ fontSize: 12, color: '#c9a84c', textTransform: 'uppercase', letterSpacing: 1.5, fontWeight: 600 }}>{product.brand}</span>
              <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#333' }} />
              <span style={{ fontSize: 12, color: '#555', textTransform: 'uppercase', letterSpacing: 1 }}>{product.category}</span>
            </div>

            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 36, lineHeight: 1.2, marginBottom: 20 }}>
              {product.name}
            </h1>

            {/* Rating */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
              <StarRating rating={product.rating || 0} />
              <span style={{ color: '#c9a84c', fontWeight: 600 }}>{product.rating?.toFixed(1) || '0.0'}</span>
              <span style={{ color: '#555', fontSize: 14 }}>({product.numReviews} review{product.numReviews !== 1 ? 's' : ''})</span>
            </div>

            {/* Price */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 32, paddingBottom: 32, borderBottom: '1px solid #2a2a2a' }}>
              <span style={{ fontSize: 44, fontWeight: 800, color: '#c9a84c', lineHeight: 1 }}>
                ${product.price?.toFixed(2)}
              </span>
              {product.originalPrice && (
                <div>
                  <span style={{ fontSize: 20, color: '#333', textDecoration: 'line-through', display: 'block' }}>
                    ${product.originalPrice}
                  </span>
                  <span style={{ fontSize: 12, color: '#4caf7d' }}>You save ${(product.originalPrice - product.price).toFixed(2)}</span>
                </div>
              )}
            </div>

            {/* Stock */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: isOutOfStock ? '#e05555' : '#4caf7d' }} />
              <span style={{ fontSize: 14, color: isOutOfStock ? '#e05555' : '#4caf7d', fontWeight: 500 }}>
                {isOutOfStock ? 'Out of Stock' : product.stock < 5 ? `Only ${product.stock} left!` : 'In Stock'}
              </span>
            </div>

            {/* Actions */}
            {!isOutOfStock && (
              <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
                {/* Qty */}
                <div style={{
                  display: 'flex', alignItems: 'center',
                  background: '#1e1e1e', border: '1px solid #2a2a2a', borderRadius: 4,
                }}>
                  <button
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    style={{ background: 'none', border: 'none', color: '#888', padding: '13px 16px', cursor: 'pointer', fontSize: 18, transition: 'color 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#f0ede8'}
                    onMouseLeave={e => e.currentTarget.style.color = '#888'}
                  >
                    −
                  </button>
                  <span style={{ padding: '0 20px', fontSize: 16, fontWeight: 600, minWidth: 48, textAlign: 'center' }}>{qty}</span>
                  <button
                    onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                    style={{ background: 'none', border: 'none', color: '#888', padding: '13px 16px', cursor: 'pointer', fontSize: 18, transition: 'color 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#f0ede8'}
                    onMouseLeave={e => e.currentTarget.style.color = '#888'}
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={cartLoading}
                  className="btn btn-primary"
                  style={{ flex: 1, justifyContent: 'center', fontSize: 16, padding: '14px 24px' }}
                >
                  <ShoppingCart size={18} />
                  {cartLoading ? 'Adding...' : 'Add to Cart'}
                </button>

                <button
                  onClick={() => setWishlisted(w => !w)}
                  style={{
                    background: wishlisted ? 'rgba(224,85,85,0.1)' : '#1e1e1e',
                    border: `1px solid ${wishlisted ? '#e05555' : '#2a2a2a'}`,
                    color: wishlisted ? '#e05555' : '#888',
                    width: 50, borderRadius: 4, display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', transition: 'all 0.2s',
                  }}
                >
                  <Heart size={18} fill={wishlisted ? '#e05555' : 'none'} />
                </button>
              </div>
            )}

            {/* Trust Badges */}
            <div style={{ display: 'flex', gap: 20, padding: '16px 0', borderTop: '1px solid #1e1e1e', borderBottom: '1px solid #1e1e1e', marginBottom: 24 }}>
              {[
                { icon: <Shield size={14} />, text: 'Secure Payment' },
                { icon: <Package size={14} />, text: 'Fast Delivery' },
                { icon: <Tag size={14} />, text: 'Best Price' },
              ].map(item => (
                <div key={item.text} style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#555', fontSize: 12 }}>
                  <span style={{ color: '#c9a84c' }}>{item.icon}</span>
                  {item.text}
                </div>
              ))}
            </div>

            {/* Tags */}
            {product.tags?.length > 0 && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {product.tags.map(tag => (
                  <span key={tag} style={{
                    fontSize: 11, color: '#555', background: '#141414',
                    padding: '4px 12px', borderRadius: 20, border: '1px solid #2a2a2a',
                    letterSpacing: 0.5,
                  }}>
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ─── Tabs ─── */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid #2a2a2a', marginBottom: 32 }}>
            {[
              { key: 'description', label: 'Description' },
              { key: 'reviews', label: `Reviews (${product.numReviews})` },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  background: 'none', border: 'none', padding: '14px 28px',
                  fontSize: 14, cursor: 'pointer', fontFamily: 'inherit',
                  color: activeTab === tab.key ? '#c9a84c' : '#555',
                  borderBottom: `2px solid ${activeTab === tab.key ? '#c9a84c' : 'transparent'}`,
                  marginBottom: -1, transition: 'all 0.2s', fontWeight: activeTab === tab.key ? 600 : 400,
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'description' && (
            <div style={{ maxWidth: 760, color: '#888', lineHeight: 2, fontSize: 15 }}>
              {product.description}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div style={{ maxWidth: 760 }}>
              {/* Review Form */}
              {user && (
                <div style={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: 10, padding: 28, marginBottom: 32 }}>
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, marginBottom: 20 }}>Write a Review</h3>
                  <form onSubmit={handleReview}>
                    <div style={{ marginBottom: 16 }}>
                      <label style={{ fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 10 }}>Rating</label>
                      <StarRating rating={reviewForm.rating} interactive onRate={r => setReviewForm(f => ({ ...f, rating: r }))} size={24} />
                    </div>
                    <div style={{ marginBottom: 20 }}>
                      <label style={{ fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 8 }}>Your Review</label>
                      <textarea
                        value={reviewForm.comment}
                        onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                        rows={4} required
                        placeholder="Share your experience with this product..."
                        style={{ resize: 'vertical' }}
                      />
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={submittingReview}>
                      {submittingReview ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </form>
                </div>
              )}

              {/* Reviews List */}
              {product.reviews?.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 0', color: '#444' }}>
                  <p>No reviews yet. Be the first to review this product!</p>
                </div>
              ) : (
                product.reviews?.map(review => (
                  <div key={review._id} style={{ padding: '24px 0', borderBottom: '1px solid #1e1e1e' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                      <div>
                        <p style={{ fontWeight: 600, marginBottom: 6 }}>{review.name}</p>
                        <StarRating rating={review.rating} size={14} />
                      </div>
                      <span style={{ fontSize: 12, color: '#444' }}>
                        {new Date(review.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <p style={{ color: '#888', fontSize: 14, lineHeight: 1.7, marginTop: 12 }}>{review.comment}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
