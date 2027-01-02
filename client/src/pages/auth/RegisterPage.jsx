import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, ArrowRight, ShoppingBag, Megaphone, CheckCircle2 } from 'lucide-react';
import { registerUser, clearError } from '../../features/auth/authSlice';
import { toast } from 'sonner';
import { useEffect, useState } from 'react';
import { CITIES } from '../../utils/formatters';
import RoleGuideModal from '../../components/auth/RoleGuideModal';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['buyer', 'seller']),
  phone: z.string().optional(),
  city: z.string().optional(),
});

const PERKS = [
  'Browse thousands of verified listings',
  'Chat directly with sellers in real time',
  'Save favorites and get price alerts',
  'Post your first ad completely free',
];

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error } = useSelector((s) => s.auth);
  const redirectTarget = location.state?.from || new URLSearchParams(location.search).get('redirect');
  const from =
    typeof redirectTarget === 'string'
      ? redirectTarget.startsWith('/') && !redirectTarget.startsWith('//') ? redirectTarget : '/'
      : redirectTarget?.pathname
        ? `${redirectTarget.pathname}${redirectTarget.search || ''}`
        : '/';
  const roleGuide = location.state?.roleGuide || new URLSearchParams(location.search).get('roleGuide')
    || new URLSearchParams(location.search).get('bookingGuide') || location.state?.fromRentalBooking;
  const [showRoleGuide, setShowRoleGuide] = useState(Boolean(roleGuide));
  const [showPw, setShowPw] = useState(false);
  const [selectedRole, setSelectedRole] = useState('buyer');

  const { register, handleSubmit, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: 'buyer' },
  });

  useEffect(() => {
    if (error) toast.error(error);
    return () => dispatch(clearError());
  }, [error, dispatch]);

  const selectRole = (r) => {
    setSelectedRole(r);
    setValue('role', r);
  };

  const onSubmit = async (data) => {
    const result = await dispatch(registerUser(data));
    if (registerUser.fulfilled.match(result)) {
      toast.success('Welcome to AutoMarket!');
      navigate(from, { replace: true });
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>

      {/* ── Left panel ── */}
      <div style={{ flex: '0 0 50%', position: 'relative', overflow: 'hidden', display: 'none' }} className="auth-left">
        <img
          src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1400&q=85"
          alt=""
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(2,6,23,0.97) 0%, rgba(15,23,42,0.88) 60%, rgba(120,53,15,0.45) 100%)' }} />

        <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', padding: '48px 56px' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
            <div style={{ width: 40, height: 40, background: '#f59e0b', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(245,158,11,0.4)' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/><rect x="9" y="11" width="14" height="10" rx="2"/><circle cx="12" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              </svg>
            </div>
            <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: 22, color: '#fff', letterSpacing: '-0.3px' }}>AutoMarket</span>
          </Link>

          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 20 }}>Join 10,000+ users</div>
            <h1 style={{ fontSize: 52, fontWeight: 800, color: '#fff', lineHeight: 1.05, letterSpacing: '-2px', marginBottom: 20, fontFamily: 'Sora, sans-serif' }}>
              Join<br />AutoMarket
            </h1>
            <p style={{ fontSize: 17, color: '#94a3b8', lineHeight: 1.7, maxWidth: 380, marginBottom: 40 }}>
              Pakistan's most trusted marketplace for buying and selling vehicles. Zero middlemen, zero commission.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {PERKS.map((text) => (
                <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <CheckCircle2 size={17} color="#f59e0b" style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: 14, color: '#cbd5e1' }}>{text}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ fontSize: 12, color: '#475569' }}>© {new Date().getFullYear()} AutoMarket Pakistan</div>
        </div>
      </div>

      {/* ── Right panel ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', background: '#fff', padding: '40px 24px', minHeight: '100vh' }}>
        {/* Mobile logo */}
        <div style={{ display: 'none', marginBottom: 28, alignSelf: 'flex-start' }} className="auth-mobile-logo">
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{ width: 36, height: 36, background: '#f59e0b', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/><rect x="9" y="11" width="14" height="10" rx="2"/><circle cx="12" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              </svg>
            </div>
            <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: 18, color: '#0f172a' }}>AutoMarket</span>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          style={{ width: '100%', maxWidth: 480 }}
        >
          <div style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: 30, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.6px', marginBottom: 6, fontFamily: 'Sora, sans-serif' }}>Create account</h2>
            <p style={{ fontSize: 14, color: '#64748b' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#f59e0b', fontWeight: 600, textDecoration: 'none' }}>Sign in →</Link>
            </p>
          </div>

          {/* Role selector */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
            {[
              { value: 'buyer', label: 'I want to Buy', icon: ShoppingBag, desc: 'Browse & contact sellers' },
              { value: 'seller', label: 'I want to Sell', icon: Megaphone, desc: 'List vehicles for free' },
            ].map(({ value, label, icon: Icon, desc }) => (
              <button
                key={value}
                type="button"
                onClick={() => selectRole(value)}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
                  padding: '18px 12px', borderRadius: 16,
                  border: `2px solid ${selectedRole === value ? '#f59e0b' : '#e5e7eb'}`,
                  background: selectedRole === value ? '#fffbeb' : '#fff',
                  cursor: 'pointer', transition: 'all 0.15s',
                  boxShadow: selectedRole === value ? '0 0 0 3px rgba(245,158,11,0.12)' : 'none',
                }}
              >
                <div style={{ width: 44, height: 44, borderRadius: 12, background: selectedRole === value ? '#f59e0b' : '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
                  <Icon size={20} color={selectedRole === value ? '#fff' : '#6b7280'} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: selectedRole === value ? '#92400e' : '#374151', marginBottom: 3 }}>{label}</span>
                <span style={{ fontSize: 11, color: '#9ca3af' }}>{desc}</span>
              </button>
            ))}
          </div>
          <input type="hidden" {...register('role')} />

          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Field label="Full Name" error={errors.name?.message}>
              <input placeholder="Ahmed Khan" autoComplete="name" style={inputStyle(!!errors.name)} {...register('name')} />
            </Field>

            <Field label="Email address" error={errors.email?.message}>
              <input type="email" placeholder="ahmed@example.com" autoComplete="email" style={inputStyle(!!errors.email)} {...register('email')} />
            </Field>

            <Field label="Password" error={errors.password?.message}>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Min. 6 characters"
                  autoComplete="new-password"
                  style={{ ...inputStyle(!!errors.password), paddingRight: 44 }}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', lineHeight: 1 }}
                >
                  {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </Field>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Field label={<>Phone <span style={{ color: '#9ca3af', fontWeight: 400 }}>(optional)</span></>}>
                <input placeholder="+92 300 ..." style={inputStyle(false)} {...register('phone')} />
              </Field>
              <Field label={<>City <span style={{ color: '#9ca3af', fontWeight: 400 }}>(optional)</span></>}>
                <select style={{ ...inputStyle(false), cursor: 'pointer' }} {...register('city')}>
                  <option value="">Select city</option>
                  {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{ width: '100%', background: loading ? '#fcd34d' : '#f59e0b', color: '#fff', fontWeight: 700, fontSize: 15, padding: '14px 0', borderRadius: 14, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 4px 16px rgba(245,158,11,0.35)', transition: 'background 0.15s', marginTop: 4 }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#d97706'; }}
              onMouseLeave={e => { if (!loading) e.currentTarget.style.background = '#f59e0b'; }}
            >
              {loading ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ animation: 'spin 0.7s linear infinite' }}>
                  <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3"/>
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round"/>
                </svg>
              ) : <>Create Account <ArrowRight size={16} /></>}
            </button>
          </form>

          <p style={{ marginTop: 20, textAlign: 'center', fontSize: 12, color: '#9ca3af' }}>
            By registering, you agree to our{' '}
            <span style={{ color: '#64748b', textDecoration: 'underline', cursor: 'pointer' }}>Terms</span>
            {' '}and{' '}
            <span style={{ color: '#64748b', textDecoration: 'underline', cursor: 'pointer' }}>Privacy Policy</span>.
          </p>
        </motion.div>
      </div>

      <RoleGuideModal show={showRoleGuide} onClose={() => setShowRoleGuide(false)} />

      <style>{`
        @media (min-width: 1024px) {
          .auth-left { display: flex !important; }
          .auth-mobile-logo { display: none !important; }
        }
        @media (max-width: 1023px) {
          .auth-mobile-logo { display: flex !important; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <label style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{label}</label>
      {children}
      {error && <span style={{ fontSize: 12, color: '#ef4444' }}>{error}</span>}
    </div>
  );
}

function inputStyle(hasError) {
  return {
    width: '100%',
    padding: '12px 14px',
    borderRadius: 12,
    border: `1.5px solid ${hasError ? '#fca5a5' : '#e5e7eb'}`,
    background: hasError ? '#fff5f5' : '#f9fafb',
    fontSize: 14,
    color: '#111827',
    outline: 'none',
    transition: 'border-color 0.15s',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  };
}
