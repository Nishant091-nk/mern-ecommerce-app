import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronDown, ChevronUp, ShoppingBag, Clock, CheckCircle, Truck } from 'lucide-react';
import api from '../services/api';

const STATUS_CONFIG = {
  pending:    { color: '#888',    bg: 'rgba(136,136,136,0.1)',    icon: <Clock size={14} />,        label: 'Pending' },
  processing: { color: '#c9a84c', bg: 'rgba(201,168,76,0.1)',    icon: <Package size={14} />,       label: 'Processing' },
  shipped:    { color: '#4a9eff', bg: 'rgba(74,158,255,0.1)',    icon: <Truck size={14} />,         label: 'Shipped' },
  delivered:  { color: '#4caf7d', bg: 'rgba(76,175,125,0.1)',   icon: <CheckCircle size={14} />,   label: 'Delivered' },
  cancelled:  { color: '#e05555', bg: 'rgba(224,85,85,0.1)',     icon: <Package size={14} />,       label: 'Cancelled' },
};

function OrderCard({ order }) {
  const [expanded, setExpanded] = useState(false);
  const status = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
  const date = new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div style={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: 10, overflow: 'hidden', marginBottom: 16, transition: 'border-color 0.2s' }}
      onMouseEnter={e => e.currentTarget.style.borderColor = '#3a3a3a'}
      onMouseLeave={e => e.currentTarget.style.borderColor = '#2a2a2a'}
    >
      {/* Header */}
      <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
          <div>
            <p style={{ fontSize: 11, color: '#555', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>Order ID</p>
            <p style={{ fontFamily: "'DM Sans', monospace", fontSize: 14, fontWeight: 600, color: '#c9a84c' }}>
              #{order._id.slice(-10).toUpperCase()}
            </p>
          </div>
          <div>
            <p style={{ fontSize: 11, color: '#555', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>Placed On</p>
            <p style={{ fontSize: 14, color: '#888' }}>{date}</p>
          </div>
          <div>
            <p style={{ fontSize: 11, color: '#555', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>Items</p>
            <p style={{ fontSize: 14, color: '#888' }}>{order.items.length} item{order.items.length !== 1 ? 's' : ''}</p>
          </div>
          <div>
            <p style={{ fontSize: 11, color: '#555', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>Total</p>
            <p style={{ fontSize: 18, fontWeight: 700, color: '#f0ede8' }}>${order.totalPrice.toFixed(2)}</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: status.bg, borderRadius: 20,
            padding: '6px 14px',
            color: status.color, fontSize: 12, fontWeight: 600, letterSpacing: 0.5,
          }}>
            {status.icon} {status.label}
          </div>
          <button
            onClick={() => setExpanded(e => !e)}
            style={{ background: '#1e1e1e', border: '1px solid #2a2a2a', borderRadius: 4, padding: '8px 12px', color: '#888', cursor: 'pointer', display: 'flex', transition: 'all 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#c9a84c'; e.currentTarget.style.color = '#c9a84c'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#2a2a2a'; e.currentTarget.style.color = '#888'; }}
          >
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div style={{ borderTop: '1px solid #1e1e1e', animation: 'fadeIn 0.2s ease' }}>
          {/* Items */}
          <div style={{ padding: '20px 24px' }}>
            <h4 style={{ fontSize: 12, letterSpacing: 1.5, textTransform: 'uppercase', color: '#555', marginBottom: 16 }}>Items Ordered</h4>
            {order.items.map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: 16, marginBottom: 14, padding: '12px 0', borderBottom: i < order.items.length - 1 ? '1px solid #1a1a1a' : 'none' }}>
                <div style={{ width: 56, height: 56, borderRadius: 6, overflow: 'hidden', background: '#1e1e1e', flexShrink: 0 }}>
                  {item.image && <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{item.name}</p>
                  <p style={{ fontSize: 12, color: '#555' }}>Qty: {item.quantity} × ${item.price?.toFixed(2)}</p>
                </div>
                <span style={{ fontSize: 14, fontWeight: 600, color: '#c9a84c' }}>
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div style={{ padding: '16px 24px', background: '#0f0f0f', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <p style={{ fontSize: 12, color: '#555', marginBottom: 4 }}>Shipping to</p>
              <p style={{ fontSize: 13, color: '#888' }}>
                {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
                <span style={{ color: '#555' }}>Subtotal: <span style={{ color: '#888' }}>${order.itemsPrice?.toFixed(2)}</span></span>
                <span style={{ color: '#555' }}>Shipping: <span style={{ color: '#888' }}>{order.shippingPrice === 0 ? 'FREE' : `$${order.shippingPrice?.toFixed(2)}`}</span></span>
                <span style={{ color: '#555' }}>Tax: <span style={{ color: '#888' }}>${order.taxPrice?.toFixed(2)}</span></span>
                <span style={{ fontWeight: 700, color: '#c9a84c', fontSize: 16, marginTop: 4 }}>Total: ${order.totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/orders/my')
      .then(r => setOrders(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  return (
    <div className="container" style={{ padding: '40px 24px', maxWidth: 900 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 36, marginBottom: 6 }}>My Orders</h1>
          <p style={{ color: '#555', fontSize: 14 }}>{orders.length} order{orders.length !== 1 ? 's' : ''} total</p>
        </div>
        <Link to="/products" className="btn btn-outline btn-sm">
          <ShoppingBag size={14} /> Continue Shopping
        </Link>
      </div>

      {/* Filter Tabs */}
      {orders.length > 0 && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 28, flexWrap: 'wrap' }}>
          {['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '7px 16px', borderRadius: 20, cursor: 'pointer', fontFamily: 'inherit',
                background: filter === f ? '#c9a84c' : '#141414',
                border: `1px solid ${filter === f ? '#c9a84c' : '#2a2a2a'}`,
                color: filter === f ? '#0a0a0a' : '#666',
                fontSize: 12, fontWeight: filter === f ? 700 : 400,
                textTransform: 'capitalize', letterSpacing: 0.5, transition: 'all 0.2s',
              }}
            >
              {f === 'all' ? 'All Orders' : f}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {Array(3).fill(0).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 90, borderRadius: 10 }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0', color: '#444' }}>
          <Package size={56} style={{ marginBottom: 20, opacity: 0.2 }} />
          <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, color: '#666', marginBottom: 8 }}>
            {filter === 'all' ? 'No orders yet' : `No ${filter} orders`}
          </h3>
          <p style={{ marginBottom: 28, fontSize: 14 }}>
            {filter === 'all' ? 'Start shopping to see your orders here' : 'Try a different filter'}
          </p>
          {filter === 'all' && (
            <Link to="/products" className="btn btn-primary">Shop Now</Link>
          )}
        </div>
      ) : (
        filtered.map(order => <OrderCard key={order._id} order={order} />)
      )}
    </div>
  );
}
