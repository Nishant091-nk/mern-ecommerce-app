import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Mail, Lock, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const passwordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: '', color: '' };
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 10) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent'];
    const colors = ['', '#e05555', '#ff8c42', '#c9a84c', '#4caf7d', '#4caf7d'];
    return { score, label: labels[score], color: colors[score] };
  };

  const strength = passwordStrength(form.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await register(form.name, form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: 'name', label: 'Full Name', type: 'text', placeholder: 'John Doe', icon: <User size={15} />, autoComplete: 'name' },
    { key: 'email', label: 'Email Address', type: 'email', placeholder: 'you@example.com', icon: <Mail size={15} />, autoComplete: 'email' },
    { key: 'password', label: 'Password', type: showPwd ? 'text' : 'password', placeholder: 'Min. 6 characters', icon: <Lock size={15} />, autoComplete: 'new-password', hasToggle: true },
    { key: 'confirmPassword', label: 'Confirm Password', type: showPwd ? 'text' : 'password', placeholder: 'Re-enter password', icon: <Lock size={15} />, autoComplete: 'new-password' },
  ];

  return (
    <div style={{
      minHeight: '85vh',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
      background: 'radial-gradient(ellipse at 50% 40%, rgba(201,168,76,0.04) 0%, transparent 60%)',
    }}>
      <div style={{ width: '100%', maxWidth: 460 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <Link to="/" style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 36, color: '#c9a84c',
            letterSpacing: 3, display: 'block', marginBottom: 12,
          }}>
            LUXE
          </Link>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, marginBottom: 6 }}>
            Create Account
          </h1>
          <p style={{ color: '#555', fontSize: 14 }}>Join the LUXE community today</p>
        </div>

        {/* Card */}
        <div style={{
          background: '#141414', border: '1px solid #2a2a2a',
          borderRadius: 12, padding: 40,
        }}>
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            {fields.map(({ key, label, type, placeholder, icon, autoComplete, hasToggle }) => (
              <div key={key} style={{ marginBottom: 20 }}>
                <label style={{
                  fontSize: 11, letterSpacing: 1.5,
                  textTransform: 'uppercase', color: '#888',
                  display: 'block', marginBottom: 8,
                }}>
                  {label}
                </label>
                <div style={{ position: 'relative' }}>
                  <span style={{
                    position: 'absolute', left: 14, top: '50%',
                    transform: 'translateY(-50%)', color: '#444', pointerEvents: 'none',
                    display: 'flex',
                  }}>
                    {icon}
                  </span>
                  <input
                    type={type}
                    value={form[key]}
                    onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    required
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    style={{
                      paddingLeft: 40,
                      paddingRight: hasToggle ? 44 : 16,
                      borderColor: key === 'confirmPassword' && form.confirmPassword
                        ? form.password === form.confirmPassword ? 'rgba(76,175,125,0.5)' : 'rgba(224,85,85,0.5)'
                        : undefined,
                    }}
                  />
                  {/* Confirm match icon */}
                  {key === 'confirmPassword' && form.confirmPassword && (
                    <span style={{
                      position: 'absolute', right: 12, top: '50%',
                      transform: 'translateY(-50%)', display: 'flex',
                      color: form.password === form.confirmPassword ? '#4caf7d' : '#e05555',
                    }}>
                      {form.password === form.confirmPassword
                        ? <Check size={15} />
                        : <span style={{ fontSize: 16, lineHeight: 1 }}>✕</span>
                      }
                    </span>
                  )}
                  {/* Password toggle */}
                  {hasToggle && (
                    <button
                      type="button"
                      onClick={() => setShowPwd(s => !s)}
                      style={{
                        position: 'absolute', right: 12, top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none', border: 'none',
                        color: '#444', cursor: 'pointer',
                        padding: 4, display: 'flex', transition: 'color 0.2s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.color = '#888'}
                      onMouseLeave={e => e.currentTarget.style.color = '#444'}
                    >
                      {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  )}
                </div>

                {/* Password strength bar */}
                {key === 'password' && form.password && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                      {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} style={{
                          flex: 1, height: 3, borderRadius: 2,
                          background: i <= strength.score ? strength.color : '#2a2a2a',
                          transition: 'background 0.3s',
                        }} />
                      ))}
                    </div>
                    <span style={{ fontSize: 11, color: strength.color }}>{strength.label}</span>
                  </div>
                )}
              </div>
            ))}

            {/* Benefits */}
            <div style={{
              padding: '14px 16px', background: 'rgba(201,168,76,0.05)',
              border: '1px solid rgba(201,168,76,0.1)', borderRadius: 6,
              marginBottom: 24,
            }}>
              {[
                'Free shipping on orders over $100',
                'Exclusive member deals & early access',
                'Track orders & manage returns easily',
              ].map(benefit => (
                <div key={benefit} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, fontSize: 12, color: '#666' }}>
                  <Check size={12} color="#c9a84c" />
                  {benefit}
                </div>
              ))}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: 15, fontSize: 15 }}
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create Free Account'}
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0' }}>
            <div style={{ flex: 1, height: 1, background: '#1e1e1e' }} />
            <span style={{ fontSize: 12, color: '#444' }}>or</span>
            <div style={{ flex: 1, height: 1, background: '#1e1e1e' }} />
          </div>

          <p style={{ textAlign: 'center', color: '#555', fontSize: 14 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#c9a84c', fontWeight: 600 }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
