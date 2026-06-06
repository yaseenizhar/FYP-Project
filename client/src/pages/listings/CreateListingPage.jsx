import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, ChevronRight, ChevronLeft, Check, ArrowLeft, Image } from 'lucide-react';
import api from '../../utils/axios';
import { MAKES, FUEL_TYPES, BODY_TYPES, TRANSMISSIONS, CITIES } from '../../utils/formatters';
import { toast } from 'sonner';

const CURRENT_YEAR = new Date().getFullYear();

const schema = z.object({
  title:        z.string().min(5, 'Title must be at least 5 characters'),
  make:         z.string().min(1, 'Make is required'),
  model:        z.string().min(1, 'Model is required'),
  year:         z.coerce.number().min(1980, 'Year must be 1980 or later').max(CURRENT_YEAR + 1, `Max year is ${CURRENT_YEAR + 1}`),
  price:        z.coerce.number().min(1, 'Price is required'),
  mileage:      z.coerce.number().min(0).default(0),
  fuelType:     z.string().min(1, 'Fuel type is required'),
  transmission: z.string().min(1, 'Transmission is required'),
  city:         z.string().min(1, 'City is required'),
  condition:    z.string().default('used'),
  variant:      z.string().optional(),
  color:        z.string().optional(),
  bodyType:     z.string().optional(),
  province:     z.string().optional(),
  description:  z.string().optional(),
});

const STEPS = [
  { label: 'Basic Info',  desc: 'Make, model, year'   },
  { label: 'Specs',       desc: 'Price, fuel, features' },
  { label: 'Location',    desc: 'City & description'   },
  { label: 'Photos',      desc: 'Upload images'        },
];

const inputSt = (err) => ({
  width: '100%', padding: '11px 14px', borderRadius: 12,
  border: `1.5px solid ${err ? '#fca5a5' : '#e5e7eb'}`,
  background: err ? '#fff5f5' : '#f9fafb',
  fontSize: 14, color: '#111827', outline: 'none',
  fontFamily: 'inherit', boxSizing: 'border-box',
  transition: 'border-color 0.15s',
});

const selectSt = (err) => ({ ...inputSt(err), cursor: 'pointer' });

function Field({ label, error, required, hint, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <label style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>
        {label} {required && <span style={{ color: '#ef4444' }}>*</span>}
        {hint && <span style={{ fontWeight: 400, color: '#94a3b8', marginLeft: 4 }}>({hint})</span>}
      </label>
      {children}
      {error && <span style={{ fontSize: 12, color: '#ef4444' }}>{error}</span>}
    </div>
  );
}

function StepIndicator({ steps, current }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 32, overflowX: 'auto', paddingBottom: 4 }}>
      {steps.map((s, i) => (
        <div key={s.label} style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 700, transition: 'all 0.2s',
              background: i < current ? '#22c55e' : i === current ? '#f59e0b' : '#f1f5f9',
              color: i <= current ? '#fff' : '#94a3b8',
              boxShadow: i === current ? '0 0 0 4px rgba(245,158,11,0.2)' : 'none',
            }}>
              {i < current ? <Check size={14} /> : i + 1}
            </div>
            <div style={{ display: 'none' }} className="step-label">
              <div style={{ fontSize: 12, fontWeight: 700, color: i === current ? '#0f172a' : '#94a3b8' }}>{s.label}</div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>{s.desc}</div>
            </div>
          </div>
          {i < steps.length - 1 && (
            <div style={{ width: 40, height: 2, background: i < current ? '#22c55e' : '#f1f5f9', margin: '0 8px', flexShrink: 0, borderRadius: 2, transition: 'background 0.3s' }} />
          )}
        </div>
      ))}
      <style>{`@media(min-width:640px){ .step-label { display: block !important; } }`}</style>
    </div>
  );
}

export default function CreateListingPage() {
  const [step, setStep]         = useState(0);
  const [images, setImages]     = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  const { register, handleSubmit, trigger, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { condition: 'used', mileage: 0 },
  });

  const stepFields = [
    ['title', 'make', 'model', 'year'],
    ['price', 'mileage', 'fuelType', 'transmission', 'condition'],
    ['city', 'description'],
    [],
  ];

  const nextStep = async () => {
    const valid = await trigger(stepFields[step]);
    if (valid) setStep(s => s + 1);
    else toast.error('Please fill all required fields');
  };

  const addImages = (e) => {
    const slots = 10 - images.length;
    if (slots <= 0) { toast.info('Maximum 10 photos'); return; }
    const files = Array.from(e.target.files).slice(0, slots);
    setImages(p => [...p, ...files]);
    setPreviews(p => [...p, ...files.map(f => URL.createObjectURL(f))]);
    e.target.value = '';
  };

  const removeImg = (i) => {
    URL.revokeObjectURL(previews[i]);
    setImages(p => p.filter((_, idx) => idx !== i));
    setPreviews(p => p.filter((_, idx) => idx !== i));
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(data).forEach(([k, v]) => { if (v !== undefined && v !== '') fd.append(k, v); });
      images.forEach(img => fd.append('images', img));
      const res = await api.post('/vehicles', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Listing published successfully!');
      navigate(`/vehicles/${res.data.vehicle._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create listing');
    } finally { setLoading(false); }
  };

  const capFirst = s => s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: '32px 24px 60px' }}>
      {/* Back link */}
      <Link to="/dashboard/vehicles" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#64748b', textDecoration: 'none', marginBottom: 24 }}>
        <ArrowLeft size={14} /> My Listings
      </Link>

      <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', fontFamily: 'Sora, sans-serif', letterSpacing: '-0.4px', marginBottom: 6 }}>
        Post a Vehicle
      </h1>
      <p style={{ fontSize: 14, color: '#64748b', marginBottom: 28 }}>
        Fill in the details to list your vehicle for sale. It's completely free.
      </p>

      <StepIndicator steps={STEPS} current={step} />

      {/* Card */}
      <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #f1f5f9', padding: '28px 28px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
        {/* Step title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24, paddingBottom: 18, borderBottom: '1px solid #f8fafc' }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: '#fffbeb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#f59e0b' }}>
            {step + 1}
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>{STEPS[step].label}</div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>{STEPS[step].desc}</div>
          </div>
        </div>

        <form onSubmit={step === STEPS.length - 1 ? handleSubmit(onSubmit) : (e) => e.preventDefault()}>
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.18 }}
              style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
            >
              {/* ── Step 0: Basic Info ── */}
              {step === 0 && (
                <>
                  <Field label="Listing Title" required error={errors.title?.message}>
                    <input placeholder="e.g. Toyota Corolla 2020 GLI — Excellent Condition" style={inputSt(!!errors.title)} {...register('title')}
                      onFocus={e => e.target.style.borderColor = '#f59e0b'} onBlur={e => e.target.style.borderColor = errors.title ? '#fca5a5' : '#e5e7eb'} />
                  </Field>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <Field label="Make" required error={errors.make?.message}>
                      <select style={selectSt(!!errors.make)} {...register('make')}
                        onFocus={e => e.target.style.borderColor = '#f59e0b'} onBlur={e => e.target.style.borderColor = errors.make ? '#fca5a5' : '#e5e7eb'}>
                        <option value="">Select make</option>
                        {MAKES.map(m => <option key={m} value={m}>{m}</option>)}
                      </select>
                    </Field>
                    <Field label="Model" required error={errors.model?.message}>
                      <input placeholder="e.g. Corolla" style={inputSt(!!errors.model)} {...register('model')}
                        onFocus={e => e.target.style.borderColor = '#f59e0b'} onBlur={e => e.target.style.borderColor = errors.model ? '#fca5a5' : '#e5e7eb'} />
                    </Field>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <Field label="Year" required error={errors.year?.message}>
                      <input type="number" placeholder={String(CURRENT_YEAR)} style={inputSt(!!errors.year)} {...register('year')}
                        onFocus={e => e.target.style.borderColor = '#f59e0b'} onBlur={e => e.target.style.borderColor = errors.year ? '#fca5a5' : '#e5e7eb'} />
                    </Field>
                    <Field label="Variant" hint="optional">
                      <input placeholder="e.g. GLI, 1.8 Altis" style={inputSt(false)} {...register('variant')}
                        onFocus={e => e.target.style.borderColor = '#f59e0b'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                    </Field>
                  </div>
                </>
              )}

              {/* ── Step 1: Specs ── */}
              {step === 1 && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <Field label="Price (PKR)" required error={errors.price?.message}>
                      <input type="number" placeholder="e.g. 2500000" style={inputSt(!!errors.price)} {...register('price')}
                        onFocus={e => e.target.style.borderColor = '#f59e0b'} onBlur={e => e.target.style.borderColor = errors.price ? '#fca5a5' : '#e5e7eb'} />
                    </Field>
                    <Field label="Mileage (km)" hint="optional">
                      <input type="number" placeholder="e.g. 50000" style={inputSt(false)} {...register('mileage')}
                        onFocus={e => e.target.style.borderColor = '#f59e0b'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                    </Field>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <Field label="Fuel Type" required error={errors.fuelType?.message}>
                      <select style={selectSt(!!errors.fuelType)} {...register('fuelType')}
                        onFocus={e => e.target.style.borderColor = '#f59e0b'} onBlur={e => e.target.style.borderColor = errors.fuelType ? '#fca5a5' : '#e5e7eb'}>
                        <option value="">Select fuel type</option>
                        {FUEL_TYPES.map(f => <option key={f} value={f}>{capFirst(f)}</option>)}
                      </select>
                    </Field>
                    <Field label="Transmission" required error={errors.transmission?.message}>
                      <select style={selectSt(!!errors.transmission)} {...register('transmission')}
                        onFocus={e => e.target.style.borderColor = '#f59e0b'} onBlur={e => e.target.style.borderColor = errors.transmission ? '#fca5a5' : '#e5e7eb'}>
                        <option value="">Select</option>
                        {TRANSMISSIONS.map(t => <option key={t} value={t}>{capFirst(t)}</option>)}
                      </select>
                    </Field>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <Field label="Body Type" hint="optional">
                      <select style={selectSt(false)} {...register('bodyType')}
                        onFocus={e => e.target.style.borderColor = '#f59e0b'} onBlur={e => e.target.style.borderColor = '#e5e7eb'}>
                        <option value="">Any type</option>
                        {BODY_TYPES.map(b => <option key={b} value={b}>{capFirst(b)}</option>)}
                      </select>
                    </Field>
                    <Field label="Color" hint="optional">
                      <input placeholder="e.g. White" style={inputSt(false)} {...register('color')}
                        onFocus={e => e.target.style.borderColor = '#f59e0b'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                    </Field>
                  </div>
                  <Field label="Condition">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      {[{ v: 'used', l: 'Used', desc: 'Previously owned' }, { v: 'new', l: 'New', desc: 'Brand new vehicle' }].map(({ v, l, desc }) => {
                        // Use a hidden input approach
                        return (
                          <label key={v} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 12, border: '1.5px solid #e5e7eb', cursor: 'pointer', background: '#f9fafb', transition: 'all 0.15s' }}>
                            <input type="radio" value={v} style={{ accentColor: '#f59e0b' }} {...register('condition')} />
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{l}</div>
                              <div style={{ fontSize: 11, color: '#94a3b8' }}>{desc}</div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </Field>
                </>
              )}

              {/* ── Step 2: Location ── */}
              {step === 2 && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <Field label="City" required error={errors.city?.message}>
                      <select style={selectSt(!!errors.city)} {...register('city')}
                        onFocus={e => e.target.style.borderColor = '#f59e0b'} onBlur={e => e.target.style.borderColor = errors.city ? '#fca5a5' : '#e5e7eb'}>
                        <option value="">Select city</option>
                        {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </Field>
                    <Field label="Province" hint="optional">
                      <input placeholder="e.g. Sindh" style={inputSt(false)} {...register('province')}
                        onFocus={e => e.target.style.borderColor = '#f59e0b'} onBlur={e => e.target.style.borderColor = '#e5e7eb'} />
                    </Field>
                  </div>
                  <Field label="Description" hint="optional">
                    <textarea
                      rows={5}
                      placeholder="Describe the vehicle's condition, history, modifications, and any issues. Be honest — buyers appreciate transparency."
                      style={{ ...inputSt(false), resize: 'vertical', lineHeight: 1.6 }}
                      {...register('description')}
                      onFocus={e => e.target.style.borderColor = '#f59e0b'}
                      onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                    />
                  </Field>
                </>
              )}

              {/* ── Step 3: Photos ── */}
              {step === 3 && (
                <div>
                  {/* Upload zone */}
                  {images.length < 10 && (
                    <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', border: '2px dashed #e5e7eb', borderRadius: 16, background: '#fafafa', cursor: 'pointer', transition: 'all 0.15s', marginBottom: 16 }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = '#f59e0b'; e.currentTarget.style.background = '#fffbeb'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.background = '#fafafa'; }}
                    >
                      <div style={{ width: 52, height: 52, borderRadius: 14, background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                        <Image size={24} color="#94a3b8" />
                      </div>
                      <div style={{ fontSize: 15, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Click to upload photos</div>
                      <div style={{ fontSize: 12, color: '#94a3b8' }}>
                        {images.length === 0 ? 'Up to 10 photos' : `${images.length}/10 uploaded — add ${10 - images.length} more`} · JPG, PNG, WebP
                      </div>
                      <input type="file" multiple accept="image/*" style={{ display: 'none' }} onChange={addImages} />
                    </label>
                  )}

                  {/* Preview grid */}
                  {previews.length > 0 && (
                    <>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 10 }}>
                        {previews.length} photo{previews.length !== 1 ? 's' : ''} selected
                        {previews.length > 0 && <span style={{ color: '#94a3b8', fontWeight: 400 }}> · First photo is the cover</span>}
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 10 }}>
                        {previews.map((src, i) => (
                          <div key={i} style={{ position: 'relative', aspectRatio: '4/3', borderRadius: 12, overflow: 'hidden', background: '#f1f5f9', border: i === 0 ? '2px solid #f59e0b' : '2px solid transparent' }}>
                            <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                            {i === 0 && (
                              <div style={{ position: 'absolute', bottom: 4, left: 4, background: '#f59e0b', color: '#fff', fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 20 }}>Cover</div>
                            )}
                            <button type="button" onClick={() => removeImg(i)}
                              style={{ position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: '50%', background: 'rgba(15,23,42,0.7)', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {images.length === 0 && (
                    <div style={{ marginTop: 16, padding: '12px 16px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 12, fontSize: 12, color: '#92400e' }}>
                      💡 Listings with photos get 5x more inquiries. Add at least 3 photos for best results.
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Nav buttons */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 28, paddingTop: 20, borderTop: '1px solid #f8fafc' }}>
            {step > 0 ? (
              <button type="button" onClick={() => setStep(s => s - 1)}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 20px', borderRadius: 12, border: '1.5px solid #e5e7eb', background: '#fff', fontSize: 13, fontWeight: 600, color: '#374151', cursor: 'pointer', transition: 'all 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#94a3b8'}
                onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e7eb'}>
                <ChevronLeft size={15} /> Back
              </button>
            ) : <div />}

            {step < STEPS.length - 1 ? (
              <button type="button" onClick={nextStep}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 24px', borderRadius: 12, background: '#f59e0b', color: '#fff', fontSize: 13, fontWeight: 700, border: 'none', cursor: 'pointer', boxShadow: '0 2px 8px rgba(245,158,11,0.3)', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = '#d97706'}
                onMouseLeave={e => e.currentTarget.style.background = '#f59e0b'}>
                Continue <ChevronRight size={15} />
              </button>
            ) : (
              <button type="submit" disabled={loading}
                style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 28px', borderRadius: 12, background: loading ? '#fcd34d' : '#f59e0b', color: '#fff', fontSize: 14, fontWeight: 700, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 16px rgba(245,158,11,0.35)', transition: 'background 0.15s' }}
                onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#d97706'; }}
                onMouseLeave={e => { if (!loading) e.currentTarget.style.background = loading ? '#fcd34d' : '#f59e0b'; }}>
                {loading
                  ? <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ animation: 'spin 0.7s linear infinite' }}><circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3"/><path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round"/></svg> Publishing…</>
                  : <>🚗 Publish Listing</>
                }
              </button>
            )}
          </div>
        </form>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
