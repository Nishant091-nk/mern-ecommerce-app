import { useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { AdminLayout } from './AdminLayout';
import api from '../../services/api';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const STATUS_COLOR = { pending: '#c9a84c', processing: '#5b8dd9', shipped: '#9b59b6', delivered: '#27ae60', cancelled: '#e05555' };

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    api.get('/orders')
      .then(({ data }) => setOrders(data))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (orderId, status) => {
    setUpdatingId(orderId);
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { status });
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, ...data } : o));
      toast.success(`Order marked as ${status}`);
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = orders.filter(o => o.status === s).length;
    return acc;
  }, {});

  return (
    <AdminLayout>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, marginBottom: 4 }}>Orders</h1>
        <p style={{ color: '#555', fontSize: 14 }}>{orders.length} total orders</p>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        <button onClick={() => setFilter('all')}
          style={{ padding: '8px 16px', borderRadius: 6, border: `1px solid ${filter === 'all' ? 'rgba(201,168,76,0.4)' : '#2a2a2a'}`, background: filter === 'all' ? 'rgba(201,168,76,0.1)' : 'transparent', color: filter === 'all' ? '#c9a84c' : '#555', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }}>
          All ({orders.length})
        </button>
        {STATUSES.map(s => (
          <button key={s} onClick={() => setFilter(s)}
            style={{ padding: '8px 16px', borderRadius: 6, border: `1px solid ${filter === s ? `${STATUS_COLOR[s]}50` : '#2a2a2a'}`, background: filter === s ? `${STATUS_COLOR[s]}12` : 'transparent', color: filter === s ? STATUS_COLOR[s] : '#555', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', textTransform: 'capitalize', transition: 'all 0.15s' }}>
            {s} ({counts[s] || 0})
          </button>
        ))}
      </div>

      {/* Orders Table */}
      <div style={{ background: '#111', border: '1px solid #1e1e1e', borderRadius: 10, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 60, textAlign: 'center', color: '#444' }}>Loading orders...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 60, textAlign: 'center', color: '#444' }}>No orders found</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #1e1e1e' }}>
                {['Order', 'Customer', 'Items', 'Total', 'Payment', 'Status', 'Update Status', 'Date'].map(h => (
                  <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: 11, letterSpacing: 1.2, textTransform: 'uppercase', color: '#444', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((order, idx) => (
                <>
                  <tr key={order._id}
                    style={{ borderBottom: '1px solid #161616', transition: 'background 0.15s', cursor: 'pointer' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#141414'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    onClick={() => setExpanded(expanded === order._id ? null : order._id)}>
                    <td style={{ padding: '14px 16px', fontSize: 13, color: '#c9a84c', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                      #{order._id.slice(-6).toUpperCase()}
                      <ChevronDown size={12} style={{ marginLeft: 4, transform: expanded === order._id ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', verticalAlign: 'middle' }} />
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#f0ede8' }}>{order.user?.name || 'Guest'}</div>
                      <div style={{ fontSize: 11, color: '#444' }}>{order.user?.email}</div>
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: 13, color: '#888' }}>{order.items?.length || 0} item{order.items?.length !== 1 ? 's' : ''}</td>
                    <td style={{ padding: '14px 16px', fontWeight: 700, fontSize: 15, color: '#f0ede8', whiteSpace: 'nowrap' }}>${order.totalPrice?.toFixed(2)}</td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ padding: '3px 8px', borderRadius: 4, fontSize: 11, background: order.isPaid ? 'rgba(39,174,96,0.12)' : 'rgba(224,85,85,0.12)', color: order.isPaid ? '#27ae60' : '#e05555', border: `1px solid ${order.isPaid ? 'rgba(39,174,96,0.3)' : 'rgba(224,85,85,0.3)'}` }}>
                        {order.isPaid ? '✓ Paid' : 'Unpaid'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, textTransform: 'capitalize', background: `${STATUS_COLOR[order.status]}18`, color: STATUS_COLOR[order.status], border: `1px solid ${STATUS_COLOR[order.status]}40` }}>
                        {order.status}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px' }} onClick={e => e.stopPropagation()}>
                      <select
                        disabled={updatingId === order._id}
                        value={order.status}
                        onChange={e => updateStatus(order._id, e.target.value)}
                        style={{ padding: '6px 10px', background: '#0d0d0d', border: '1px solid #2a2a2a', borderRadius: 5, color: '#f0ede8', fontSize: 12, fontFamily: 'inherit', cursor: 'pointer', outline: 'none' }}>
                        {STATUSES.map(s => <option key={s} value={s} style={{ textTransform: 'capitalize' }}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: 12, color: '#555', whiteSpace: 'nowrap' }}>
                      {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                  </tr>
                  {/* Expanded Row: order items */}
                  {expanded === order._id && (
                    <tr style={{ background: '#0d0d0d', borderBottom: '1px solid #1e1e1e' }}>
                      <td colSpan={8} style={{ padding: '16px 24px' }}>
                        <div style={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#444', marginBottom: 12 }}>Order Items</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {order.items?.map((item, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#111', border: '1px solid #1a1a1a', borderRadius: 6, padding: '10px 16px' }}>
                              <span style={{ fontSize: 13, color: '#f0ede8' }}>{item.name || 'Product'}</span>
                              <span style={{ fontSize: 12, color: '#555' }}>×{item.quantity}</span>
                              <span style={{ fontSize: 13, fontWeight: 600, color: '#c9a84c' }}>${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                        <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                          <div style={{ color: '#555' }}>
                            📍 {order.shippingAddress?.street}, {order.shippingAddress?.city}, {order.shippingAddress?.country}
                          </div>
                          <div style={{ color: '#888' }}>
                            Items: ${order.itemsPrice?.toFixed(2)} &nbsp;·&nbsp; Shipping: ${order.shippingPrice?.toFixed(2)} &nbsp;·&nbsp; Tax: ${order.taxPrice?.toFixed(2)} &nbsp;·&nbsp;
                            <strong style={{ color: '#f0ede8' }}>Total: ${order.totalPrice?.toFixed(2)}</strong>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
}
