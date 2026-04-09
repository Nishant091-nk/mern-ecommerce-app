import { useState } from 'react';
import { User, Mail, Lock, MapPin, Save, Eye, EyeOff, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
    confirmPassword: '',
  });

  const [address, setAddress] = useState({
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zip: user?.address?.zip || '',
    country: user?.address?.country || '',
  });

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [showPwd, setShowPwd] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (form.password && form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (form.password && form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const payload = { name: form.name, email: form.email, address };
      if (form.password) payload.password = form.password;
      const { data } = await api.put('/auth/profile', payload);
      updateUser(data);
      toast.success('Profile updated successfully!');
      setForm(f => ({ ...f, password: '', confirmPassword: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { key: 'profile', label: 'Personal Info', icon: <User size={14} /> },
    { key: 'address', label: 'Address', icon: <MapPin size={14} /> },
    { key: 'security', label: 'Security', icon: <Lock size={14} /> },
  ];

  return (
    <div className="container" style={{ padding: '40px 24px', maxWidth: 800 }}>
      {/* Page Header */}
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 36, marginBottom: 6 }}>
          My Profile
        </h1>
        <p style={{ color: '#555', fontSize: 14 }}>Manage your personal information and account settings</p>
      </div>

      {/* Avatar Card */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 24,
        padding: 28, background: '#141414',
        border: '1px solid #2a2a2a', borderRadius: 10,
        marginBottom: 36,
      }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          background: 'linear-gradient(135deg, #c9a84c 0%, #e8c97a 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 32, fontWeight: 700, color: '#0a0a0a',
          fontFamily: "'Playfair Display', serif",
          flexShrink: 0,
          boxShadow: '0 0 0 4px rgba(201,168,76,0.15)',
        }}>
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, marginBottom: 4 }}>
            {user?.name}
          </h2>
          <p style={{ color: '#555', fontSize: 14, marginBottom: 6 }}>{user?.email}</p>
          <span style={{
            display: 'inline-block',
            fontSize: 10, color: '#c9a84c',
            textTransform: 'uppercase', letterSpacing: 1.5, fontWeight: 700,
            background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.2)',
            padding: '3px 10px', borderRadius: 20,
          }}>
            {user?.role === 'admin' ? '★ Admin' : '✦ Member'}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid #2a2a2a', marginBottom: 36 }}>
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              display: 'flex', alignItems: 'center', gap: 7,
              background: 'none', border: 'none',
              padding: '12px 24px', fontSize: 13,
              cursor: 'pointer', fontFamily: 'inherit',
              color: activeTab === tab.key ? '#c9a84c' : '#555',
              borderBottom: `2px solid ${activeTab === tab.key ? '#c9a84c' : 'transparent'}`,
              marginBottom: -1, transition: 'all 0.2s',
              fontWeight: activeTab === tab.key ? 600 : 400,
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Form */}
      <form onSubmit={handleSave} style={{ maxWidth: 580 }}>

        {/* ── Personal Info ── */}
        {activeTab === 'profile' && (
          <div style={{ display: 'grid', gap: 20 }}>
            <div>
              <label style={{ fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 8 }}>
                Full Name
              </label>
              <div style={{ position: 'relative' }}>
                <User size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#444', pointerEvents: 'none' }} />
                <input
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  style={{ paddingLeft: 40 }}
                  required
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 8 }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#444', pointerEvents: 'none' }} />
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  style={{ paddingLeft: 40 }}
                  required
                />
              </div>
            </div>
          </div>
        )}

        {/* ── Address ── */}
        {activeTab === 'address' && (
          <div style={{ display: 'grid', gap: 20 }}>
            <div>
              <label style={{ fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 8 }}>
                Street Address
              </label>
              <input
                value={address.street}
                onChange={e => setAddress(a => ({ ...a, street: e.target.value }))}
                placeholder="123 Main Street"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 8 }}>City</label>
                <input
                  value={address.city}
                  onChange={e => setAddress(a => ({ ...a, city: e.target.value }))}
                  placeholder="New York"
                />
              </div>
              <div>
                <label style={{ fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 8 }}>State</label>
                <input
                  value={address.state}
                  onChange={e => setAddress(a => ({ ...a, state: e.target.value }))}
                  placeholder="NY"
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 8 }}>ZIP Code</label>
                <input
                  value={address.zip}
                  onChange={e => setAddress(a => ({ ...a, zip: e.target.value }))}
                  placeholder="10001"
                />
              </div>
              <div>
                <label style={{ fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 8 }}>Country</label>
                <input
                  value={address.country}
                  onChange={e => setAddress(a => ({ ...a, country: e.target.value }))}
                  placeholder="United States"
                />
              </div>
            </div>
          </div>
        )}

        {/* ── Security ── */}
        {activeTab === 'security' && (
          <div style={{ display: 'grid', gap: 20 }}>
            <div className="alert alert-info">
              Leave these fields empty if you don't want to change your password.
            </div>

            <div>
              <label style={{ fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 8 }}>
                New Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#444', pointerEvents: 'none' }} />
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="New password"
                  style={{ paddingLeft: 40, paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(s => !s)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#444', cursor: 'pointer', display: 'flex', padding: 4 }}
                >
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div>
              <label style={{ fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 8 }}>
                Confirm New Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#444', pointerEvents: 'none' }} />
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={form.confirmPassword}
                  onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
                  placeholder="Confirm new password"
                  style={{
                    paddingLeft: 40, paddingRight: 44,
                    borderColor: form.confirmPassword
                      ? form.password === form.confirmPassword
                        ? 'rgba(76,175,125,0.5)'
                        : 'rgba(224,85,85,0.5)'
                      : undefined,
                  }}
                />
                {form.confirmPassword && (
                  <span style={{
                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                    color: form.password === form.confirmPassword ? '#4caf7d' : '#e05555',
                    display: 'flex',
                  }}>
                    <Check size={15} />
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Save Button */}
        <div style={{ marginTop: 32, display: 'flex', gap: 12 }}>
          <button
            type="submit"
            className="btn btn-primary"
            style={{ padding: '12px 32px', fontSize: 14 }}
            disabled={loading}
          >
            <Save size={15} />
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ padding: '12px 24px', fontSize: 14 }}
            onClick={() => {
              setForm({ name: user?.name || '', email: user?.email || '', password: '', confirmPassword: '' });
              setAddress({
                street: user?.address?.street || '',
                city: user?.address?.city || '',
                state: user?.address?.state || '',
                zip: user?.address?.zip || '',
                country: user?.address?.country || '',
              });
            }}
          >
            Reset
          </button>
        </div>
      </form>
    </div>
  );
}
