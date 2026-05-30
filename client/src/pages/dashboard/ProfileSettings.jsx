import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useState } from 'react';
import { Camera, User, Lock, CheckCircle2 } from 'lucide-react';
import api from '../../utils/axios';
import { setCredentials } from '../../features/auth/authSlice';
import { toast } from 'sonner';
import { CITIES } from '../../utils/formatters';

function Field({ label, error, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <label style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{label}</label>
      {children}
      {error && <span style={{ fontSize: 12, color: '#ef4444' }}>{error}</span>}
    </div>
  );
}

const inputStyle = (err) => ({
  width: '100%', padding: '11px 14px', borderRadius: 12,
  border: `1.5px solid ${err ? '#fca5a5' : '#e5e7eb'}`,
  background: err ? '#fff5f5' : '#f9fafb',
  fontSize: 14, color: '#111827', outline: 'none',
  fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color 0.15s',
});

export default function ProfileSettings() {
  const { user, accessToken } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '');
  const [avatarFile, setAvatarFile]       = useState(null);
  const [saving, setSaving]               = useState(false);
  const [changingPw, setChangingPw]       = useState(false);
  const [pwSuccess, setPwSuccess]         = useState(false);

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm({
    defaultValues: { name: user?.name || '', phone: user?.phone || '', city: user?.city || '' },
  });

  const { register: regPw, handleSubmit: handlePw, reset: resetPw, watch, formState: { errors: pwErrors } } = useForm();
  const newPw = watch('newPassword');

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const onSave = async (data) => {
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(data).forEach(([k, v]) => { if (v) fd.append(k, v); });
      if (avatarFile) fd.append('avatar', avatarFile);
      const res = await api.put('/users/profile', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      // Preserve the existing accessToken — don't null it out
      dispatch(setCredentials({ user: res.data.user, accessToken }));
      setAvatarFile(null);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally { setSaving(false); }
  };

  const onChangePassword = async (data) => {
    setChangingPw(true);
    try {
      await api.put('/auth/change-password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success('Password changed!');
      resetPw();
      setPwSuccess(true);
      setTimeout(() => setPwSuccess(false), 3000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally { setChangingPw(false); }
  };

  return (
    <div style={{ maxWidth: 540 }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', fontFamily: 'Sora, sans-serif', marginBottom: 24 }}>
        Profile Settings
      </h1>

      {/* ── Profile form ── */}
      <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #f1f5f9', padding: 28, boxShadow: '0 1px 4px rgba(0,0,0,0.05)', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22, paddingBottom: 18, borderBottom: '1px solid #f1f5f9' }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: '#fffbeb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <User size={17} color="#f59e0b" />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>Personal Information</div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>Update your name, phone and city</div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSave)} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Avatar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 26, fontWeight: 700, overflow: 'hidden', border: '3px solid #fff', boxShadow: '0 2px 8px rgba(0,0,0,0.12)' }}>
                {avatarPreview
                  ? <img src={avatarPreview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : user?.name?.[0]?.toUpperCase()
                }
              </div>
              <label style={{ position: 'absolute', bottom: 0, right: 0, width: 24, height: 24, background: '#fff', border: '1.5px solid #e5e7eb', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 1px 4px rgba(0,0,0,0.1)', transition: 'background 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
            onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
                <Camera size={12} color="#475569" />
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarChange} />
              </label>
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>{user?.name}</div>
              <div style={{ fontSize: 12, color: '#64748b', textTransform: 'capitalize', marginTop: 2 }}>{user?.role} · {user?.email}</div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>Click the camera to change photo</div>
            </div>
          </div>

          <Field label="Full Name" error={errors.name?.message}>
            <input style={inputStyle(!!errors.name)} {...register('name', { required: 'Name is required' })}
              onFocus={e => e.target.style.borderColor = '#f59e0b'}
              onBlur={e => e.target.style.borderColor = errors.name ? '#fca5a5' : '#e5e7eb'} />
          </Field>

          <Field label="Phone Number">
            <input placeholder="+92 300 1234567" style={inputStyle(false)} {...register('phone')}
              onFocus={e => e.target.style.borderColor = '#f59e0b'}
              onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
          </Field>

          <Field label="City">
            <select style={{ ...inputStyle(false), cursor: 'pointer' }} {...register('city')}
              onFocus={e => e.target.style.borderColor = '#f59e0b'}
              onBlur={e => e.target.style.borderColor = '#e5e7eb'}>
              <option value="">Select city</option>
              {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>

          <button
            type="submit"
            disabled={saving}
            style={{ width: '100%', background: saving ? '#fcd34d' : '#f59e0b', color: '#fff', fontWeight: 700, fontSize: 14, padding: '12px 0', borderRadius: 12, border: 'none', cursor: saving ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'background 0.15s', marginTop: 4 }}
            onMouseEnter={e => { if (!saving) e.currentTarget.style.background = '#d97706'; }}
            onMouseLeave={e => { if (!saving) e.currentTarget.style.background = '#f59e0b'; }}
          >
            {saving
              ? <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ animation: 'spin 0.7s linear infinite' }}><circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3"/><path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round"/></svg> Saving…</>
              : 'Save Changes'
            }
          </button>
        </form>
      </div>

      {/* ── Change password ── */}
      <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #f1f5f9', padding: 28, boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22, paddingBottom: 18, borderBottom: '1px solid #f1f5f9' }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Lock size={17} color="#16a34a" />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>Change Password</div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>Use a strong password of at least 6 characters</div>
          </div>
        </div>

        {pwSuccess && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 12, padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#15803d', fontWeight: 500 }}>
            <CheckCircle2 size={16} /> Password changed successfully!
          </div>
        )}

        <form onSubmit={handlePw(onChangePassword)} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Field label="Current Password" error={pwErrors.currentPassword?.message}>
            <input type="password" style={inputStyle(!!pwErrors.currentPassword)}
              {...regPw('currentPassword', { required: 'Current password is required' })}
              onFocus={e => e.target.style.borderColor = '#f59e0b'}
              onBlur={e => e.target.style.borderColor = pwErrors.currentPassword ? '#fca5a5' : '#e5e7eb'} />
          </Field>

          <Field label="New Password" error={pwErrors.newPassword?.message}>
            <input type="password" placeholder="Min. 6 characters" style={inputStyle(!!pwErrors.newPassword)}
              {...regPw('newPassword', { required: 'New password is required', minLength: { value: 6, message: 'Min. 6 characters' } })}
              onFocus={e => e.target.style.borderColor = '#f59e0b'}
              onBlur={e => e.target.style.borderColor = pwErrors.newPassword ? '#fca5a5' : '#e5e7eb'} />
          </Field>

          <Field label="Confirm New Password" error={pwErrors.confirmPassword?.message}>
            <input type="password" style={inputStyle(!!pwErrors.confirmPassword)}
              {...regPw('confirmPassword', {
                required: 'Please confirm your password',
                validate: v => v === newPw || 'Passwords do not match',
              })}
              onFocus={e => e.target.style.borderColor = '#f59e0b'}
              onBlur={e => e.target.style.borderColor = pwErrors.confirmPassword ? '#fca5a5' : '#e5e7eb'} />
          </Field>

          <button
            type="submit"
            disabled={changingPw}
            style={{ width: '100%', background: '#0f172a', color: '#fff', fontWeight: 700, fontSize: 14, padding: '12px 0', borderRadius: 12, border: 'none', cursor: changingPw ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'background 0.15s', opacity: changingPw ? 0.7 : 1 }}
            onMouseEnter={e => { if (!changingPw) e.currentTarget.style.background = '#1e293b'; }}
            onMouseLeave={e => { if (!changingPw) e.currentTarget.style.background = '#0f172a'; }}
          >
            {changingPw
              ? <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ animation: 'spin 0.7s linear infinite' }}><circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3"/><path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round"/></svg> Updating…</>
              : 'Update Password'
            }
          </button>
        </form>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
