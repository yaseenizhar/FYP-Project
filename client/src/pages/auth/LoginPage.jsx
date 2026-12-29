import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, ArrowRight, Shield, Zap, MessageCircle, X, Info } from 'lucide-react';
import { loginUser, clearError } from '../../features/auth/authSlice';
import { toast } from 'sonner';
import { useEffect, useState } from 'react';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const FEATURES = [
  { icon: Shield, text: 'Verified listings only' },
  { icon: Zap, text: 'Post an ad in minutes' },
  { icon: MessageCircle, text: 'Chat directly with buyers' },
];

export default function LoginPage() {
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
  const [showPw, setShowPw] = useState(false);
  const roleGuide = location.state?.roleGuide || new URLSearchParams(location.search).get('roleGuide');
  const [showRoleGuide, setShowRoleGuide] = useState(Boolean(roleGuide));

  useEffect(() => {
    if (roleGuide) setShowRoleGuide(true);
  }, [roleGuide]);

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (error) toast.error(error);
    return () => dispatch(clearError());
  }, [error, dispatch]);

  const onSubmit = async (data) => {
    const result = await dispatch(loginUser(data));
    if (loginUser.fulfilled.match(result)) {
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>

      {/* ── Left panel ── */}
      <div style={{ flex: '0 0 50%', position: 'relative', overflow: 'hidden', display: 'none' }} className="auth-left">
        {/* BG */}
        <img
          src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1400&q=85"
          alt=""
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(2,6,23,0.97) 0%, rgba(15,23,42,0.90) 60%, rgba(120,53,15,0.50) 100%)' }} />

        <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', padding: '48px 56px' }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 12, textDecoration: 'none' }}>
            <div style={{ width: 40, height: 40, background: '#f59e0b', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(245,158,11,0.4)' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/><rect x="9" y="11" width="14" height="10" rx="2"/><circle cx="12" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              </svg>
            </div>
            <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, fontSize: 22, color: '#fff', letterSpacing: '-0.3px' }}>AutoMarket</span>
          </Link>

          {/* Copy */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 20 }}>Pakistan's #1 Vehicle Marketplace</div>
            <h1 style={{ fontSize: 52, fontWeight: 800, color: '#fff', lineHeight: 1.05, letterSpacing: '-2px', marginBottom: 20, fontFamily: 'Sora, sans-serif' }}>
              Welcome<br />Back
            </h1>
            <p style={{ fontSize: 17, color: '#94a3b8', lineHeight: 1.7, maxWidth: 380, marginBottom: 40 }}>
              Sign in to manage your listings, chat with buyers, and track your vehicle sales across Pakistan.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {FEATURES.map(({ icon: Icon, text }) => (
                <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={15} color="#f59e0b" />
                  </div>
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
        <div style={{ display: 'none', marginBottom: 32, alignSelf: 'flex-start' }} className="auth-mobile-logo">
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
          style={{ width: '100%', maxWidth: 440 }}
        >
          {/* Header */}
          <div style={{ marginBottom: 36 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <h2 style={{ fontSize: 32, fontWeight: 800, color: '#0f172a', letterSpacing: '-0.8px', marginBottom: 8, fontFamily: 'Sora, sans-serif' }}>Sign in</h2>
              <button
                type="button"
                onClick={() => setShowRoleGuide(true)}
                title="Show role selection guide"
                className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-[#ea7c00] transition hover:bg-orange-100"
              >
                <Info size={13} /> Role guide
              </button>
            </div>
            <p style={{ fontSize: 14, color: '#64748b' }}>
              Don't have an account?{' '}
              <Link to="/register" style={{ color: '#f59e0b', fontWeight: 600, textDecoration: 'none' }}>Create one free →</Link>
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <Field label="Email address" error={errors.email?.message}>
              <input
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                style={inputStyle(!!errors.email)}
                {...register('email')}
              />
            </Field>

            <Field label="Password" error={errors.password?.message}>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Your password"
                  autoComplete="current-password"
                  style={{ ...inputStyle(!!errors.password), paddingRight: 44 }}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', lineHeight: 1 }}
                >
                  {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </Field>

            <button
              type="submit"
              disabled={loading}
              style={{ width: '100%', background: loading ? '#fcd34d' : '#f59e0b', color: '#fff', fontWeight: 700, fontSize: 15, padding: '14px 0', borderRadius: 14, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 4px 16px rgba(245,158,11,0.35)', transition: 'background 0.15s', marginTop: 4, letterSpacing: '0.01em' }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#d97706'; }}
              onMouseLeave={e => { if (!loading) e.currentTarget.style.background = '#f59e0b'; }}
            >
              {loading ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ animation: 'spin 0.7s linear infinite' }}>
                  <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3"/>
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round"/>
                </svg>
              ) : <>Sign In <ArrowRight size={16} /></>}
            </button>
          </form>

          <p style={{ marginTop: 28, textAlign: 'center', fontSize: 12, color: '#94a3b8' }}>
            By continuing, you agree to our{' '}
            <span style={{ color: '#64748b', textDecoration: 'underline', cursor: 'pointer' }}>Terms</span>
            {' '}and{' '}
            <span style={{ color: '#64748b', textDecoration: 'underline', cursor: 'pointer' }}>Privacy Policy</span>.
          </p>
        </motion.div>
      </div>

      <AnimatePresence>
        {showRoleGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-neutral-900/55 px-4 backdrop-blur-[2px]"
            onClick={() => setShowRoleGuide(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Select your account role"
              className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-orange-100 bg-gradient-to-r from-[#fff7ed] to-white px-6 py-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ff9500] text-white shadow-sm">
                    <Info size={20} />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-[#1a1a1a]" style={{ fontFamily: 'Sora, sans-serif' }}>
                      Choose the right account
                    </h3>
                    <p className="text-xs text-slate-500">Select the role that matches what you want to do</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRoleGuide(false)}
                  aria-label="Close role guide"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-orange-100 hover:text-[#1a1a1a]"
                >
                  <X size={17} />
                </button>
              </div>
              <div className="space-y-3 px-6 py-5">
                <div className="flex items-start gap-3 rounded-xl border border-orange-100 bg-[#fffaf3] px-4 py-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ff9500] text-xs font-bold text-white">B</span>
                  <p className="text-sm font-medium leading-relaxed text-[#1a1a1a]">Want to rent or buy a car? Select Buyer.</p>
                </div>
                <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1a1a1a] text-xs font-bold text-white">S</span>
                  <p className="text-sm font-medium leading-relaxed text-[#1a1a1a]">Want to sell or list for rent? Select Seller.</p>
                </div>
              </div>
              <div className="flex justify-end border-t border-slate-100 px-6 py-4">
                <button
                  type="button"
                  onClick={() => setShowRoleGuide(false)}
                  className="rounded-xl bg-[#ff9500] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#e68600]"
                >
                  Got it
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{label}</label>
      {children}
      {error && <span style={{ fontSize: 12, color: '#ef4444' }}>{error}</span>}
    </div>
  );
}

function inputStyle(hasError) {
  return {
    width: '100%',
    padding: '13px 16px',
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
