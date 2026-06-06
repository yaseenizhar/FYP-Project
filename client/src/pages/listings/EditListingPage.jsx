import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, ChevronLeft, Check, ArrowLeft, Image } from 'lucide-react';
import api from '../../utils/axios';
import { MAKES, FUEL_TYPES, BODY_TYPES, TRANSMISSIONS, CITIES } from '../../utils/formatters';
import { toast } from 'sonner';

const CURRENT_YEAR = new Date().getFullYear();

const schema = z.object({
  title:        z.string().min(5, 'Title must be at least 5 characters'),
  make:         z.string().min(1, 'Make is required'),
  model:        z.string().min(1, 'Model is required'),
  year:         z.coerce.number().min(1980).max(CURRENT_YEAR + 1),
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
  { label: 'Basic Info',  desc: 'Make, model, year'    },
  { label: 'Specs',       desc: 'Price, fuel, features' },
  { label: 'Location',    desc: 'City & description'    },
  { label: 'Photos',      desc: 'Manage images'         },
];

const inp = (err) => ({
  width: '100%', padding: '11px 14px', borderRadius: 12,
  border: `1.5px solid ${err ? '#fca5a5' : '#e5e7eb'}`,
  background: err ? '#fff5f5' : '#f9fafb',
  fontSize: 14, color: '#111827', outline: 'none',
  fontFamily: 'inherit', boxSizing: 'border-box',
});
const sel = (err) => ({ ...inp(err), cursor: 'pointer' });
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function Field({ label, required, hint, error, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <label style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>
        {label}
        {required && <span style={{ color: '#ef4444', marginLeft: 2 }}>*</span>}
        {hint && <span style={{ color: '#9ca3af', fontWeight: 400, marginLeft: 4 }}>({hint})</span>}
      </label>
      {children}
      {error && <span style={{ fontSize: 12, color: '#ef4444' }}>{error}</span>}
    </div>
  );
}

export default function EditListingPage() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const [step, setStep]                   = useState(0);
  const [existingImages, setExistingImages] = useState([]);
  const [removedImages, setRemovedImages]   = useState([]);
  const [newImages, setNewImages]           = useState([]);
  const [newPreviews, setNewPreviews]       = useState([]);
  const [pageLoading, setPageLoading]       = useState(true);
  const [saving, setSaving]                 = useState(false);

  const { register, handleSubmit, trigger, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    api.get(`/vehicles/${id}`)
      .then(res => {
        const v = res.data.vehicle;
        reset({
          title: v.title, make: v.make, model: v.model, year: v.year,
          variant: v.variant || '', price: v.price, mileage: v.mileage || 0,
          fuelType: v.fuelType, transmission: v.transmission,
          bodyType: v.bodyType || '', color: v.color || '',
          condition: v.condition, city: v.city,
          province: v.province || '', description: v.description || '',
        });
        setExistingImages(v.images || []);
      })
      .catch(() => { toast.error('Failed to load listing'); navigate('/dashboard/vehicles'); })
      .finally(() => setPageLoading(false));
  }, [id]);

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
    const slots = 10 - existingImages.length - newImages.length;
    if (slots <= 0) return;
    const files = Array.from(e.target.files).slice(0, slots);
    setNewImages(p => [...p, ...files]);
    setNewPreviews(p => [...p, ...files.map(f => URL.createObjectURL(f))]);
    e.target.value = '';
  };

  const removeExisting = (publicId) => {
    setExistingImages(p => p.filter(img => img.publicId !== publicId));
    setRemovedImages(p => [...p, publicId]);
  };

  const removeNew = (i) => {
    URL.revokeObjectURL(newPreviews[i]);
    setNewImages(p => p.filter((_, idx) => idx !== i));
    setNewPreviews(p => p.filter((_, idx) => idx !== i));
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(data).forEach(([k, v]) => { if (v !== undefined && v !== '') fd.append(k, v); });
      newImages.forEach(img => fd.append('images', img));
      removedImages.forEach(pid => fd.append('removedImages', pid));
      await api.put(`/vehicles/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Listing updated!');
      navigate(`/vehicles/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update listing');
    } finally { setSaving(false); }
  };

  if (pageLoading) return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: '40px 24px' }}>
      {Array(4).fill(0).map((_, i) => (
        <div key={i} style={{ height: 52, background: '#f1f5f9', borderRadius: 12, marginBottom: 16, animation: 'pulse 1.5s ease-in-out infinite' }} />
      ))}
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}`}</style>
    </div>
  );

  const totalImages = existingImages.length + newImages.length;

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: '32px 24px 60px' }}>
      <Link to="/dashboard/vehicles" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#64748b', textDecoration: 'none', marginBottom: 24 }}>
        <ArrowLeft size={14} /> My Listings
      </Link>

      <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', fontFamily: 'Sora, sans-serif', letterSpacing: '-0.4px', marginBottom: 6 }}>Edit Listing</h1>
      <p style={{ fontSize: 14, color: '#64748b', marginBottom: 28 }}>Update your vehicle details. Changes go live immediately.</p>

      {/* Stepper */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 28, overflowX: 'auto', paddingBottom: 4 }}>
        {STEPS.map((s, i) => (
          <div key={s.label} style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
            <button type="button" onClick={() => setStep(i)} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
              <div style={{ width: 30, height: 30, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, background: i < step ? '#22c55e' : i === step ? '#f59e0b' : '#f1f5f9', color: i <= step ? '#fff' : '#94a3b8', boxShadow: i === step ? '0 0 0 4px rgba(245,158,11,0.2)' : 'none', transition: 'all 0.2s' }}>
                {i < step ? <Check size={13} /> : i + 1}
              </div>
              <span style={{ fontSize: 12, fontWeight: 600, color: i === step ? '#0f172a' : '#94a3b8', display: 'none' }} className="step-lbl">{s.label}</span>
            </button>
            {i < STEPS.length - 1 && <div style={{ width: 36, height: 2, background: i < step ? '#22c55e' : '#f1f5f9', margin: '0 6px', borderRadius: 2 }} />}
          </div>
        ))}
      </div>

      <div style={{ background: '#fff', borderRadius: 20, border: '1px solid #f1f5f9', padding: '28px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22, paddingBottom: 16, borderBottom: '1px solid #f8fafc' }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: '#fffbeb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#f59e0b' }}>{step + 1}</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>{STEPS[step].label}</div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>{STEPS[step].desc}</div>
          </div>
        </div>

        <form onSubmit={step === STEPS.length - 1 ? handleSubmit(onSubmit) : (e) => e.preventDefault()}>
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14 }} transition={{ duration: 0.15 }} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

              {step === 0 && <>
                <Field label="Listing Title" required error={errors.title?.message}>
                  <input style={inp(!!errors.title)} {...register('title')} onFocus={e=>e.target.style.borderColor='#f59e0b'} onBlur={e=>e.target.style.borderColor=errors.title?'#fca5a5':'#e5e7eb'} />
                </Field>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <Field label="Make" required error={errors.make?.message}>
                    <select style={sel(!!errors.make)} {...register('make')} onFocus={e=>e.target.style.borderColor='#f59e0b'} onBlur={e=>e.target.style.borderColor=errors.make?'#fca5a5':'#e5e7eb'}>
                      <option value="">Select make</option>
                      {MAKES.map(m=><option key={m} value={m}>{m}</option>)}
                    </select>
                  </Field>
                  <Field label="Model" required error={errors.model?.message}>
                    <input style={inp(!!errors.model)} {...register('model')} onFocus={e=>e.target.style.borderColor='#f59e0b'} onBlur={e=>e.target.style.borderColor=errors.model?'#fca5a5':'#e5e7eb'} />
                  </Field>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <Field label="Year" required error={errors.year?.message}>
                    <input type="number" style={inp(!!errors.year)} {...register('year')} onFocus={e=>e.target.style.borderColor='#f59e0b'} onBlur={e=>e.target.style.borderColor=errors.year?'#fca5a5':'#e5e7eb'} />
                  </Field>
                  <Field label="Variant" hint="optional">
                    <input style={inp(false)} {...register('variant')} onFocus={e=>e.target.style.borderColor='#f59e0b'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
                  </Field>
                </div>
              </>}

              {step === 1 && <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <Field label="Price (PKR)" required error={errors.price?.message}>
                    <input type="number" style={inp(!!errors.price)} {...register('price')} onFocus={e=>e.target.style.borderColor='#f59e0b'} onBlur={e=>e.target.style.borderColor=errors.price?'#fca5a5':'#e5e7eb'} />
                  </Field>
                  <Field label="Mileage (km)" hint="optional">
                    <input type="number" style={inp(false)} {...register('mileage')} onFocus={e=>e.target.style.borderColor='#f59e0b'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
                  </Field>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <Field label="Fuel Type" required error={errors.fuelType?.message}>
                    <select style={sel(!!errors.fuelType)} {...register('fuelType')} onFocus={e=>e.target.style.borderColor='#f59e0b'} onBlur={e=>e.target.style.borderColor=errors.fuelType?'#fca5a5':'#e5e7eb'}>
                      <option value="">Select</option>
                      {FUEL_TYPES.map(f=><option key={f} value={f}>{cap(f)}</option>)}
                    </select>
                  </Field>
                  <Field label="Transmission" required error={errors.transmission?.message}>
                    <select style={sel(!!errors.transmission)} {...register('transmission')} onFocus={e=>e.target.style.borderColor='#f59e0b'} onBlur={e=>e.target.style.borderColor=errors.transmission?'#fca5a5':'#e5e7eb'}>
                      <option value="">Select</option>
                      {TRANSMISSIONS.map(t=><option key={t} value={t}>{cap(t)}</option>)}
                    </select>
                  </Field>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <Field label="Body Type" hint="optional">
                    <select style={sel(false)} {...register('bodyType')} onFocus={e=>e.target.style.borderColor='#f59e0b'} onBlur={e=>e.target.style.borderColor='#e5e7eb'}>
                      <option value="">Any</option>
                      {BODY_TYPES.map(b=><option key={b} value={b}>{cap(b)}</option>)}
                    </select>
                  </Field>
                  <Field label="Color" hint="optional">
                    <input style={inp(false)} {...register('color')} onFocus={e=>e.target.style.borderColor='#f59e0b'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
                  </Field>
                </div>
                <Field label="Condition">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    {[{v:'used',l:'Used'},{v:'new',l:'New'}].map(({v,l})=>(
                      <label key={v} style={{ display:'flex',alignItems:'center',gap:10,padding:'11px 14px',borderRadius:12,border:'1.5px solid #e5e7eb',cursor:'pointer',background:'#f9fafb' }}>
                        <input type="radio" value={v} style={{ accentColor:'#f59e0b' }} {...register('condition')} />
                        <span style={{ fontSize:13,fontWeight:600,color:'#0f172a' }}>{l}</span>
                      </label>
                    ))}
                  </div>
                </Field>
              </>}

              {step === 2 && <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <Field label="City" required error={errors.city?.message}>
                    <select style={sel(!!errors.city)} {...register('city')} onFocus={e=>e.target.style.borderColor='#f59e0b'} onBlur={e=>e.target.style.borderColor=errors.city?'#fca5a5':'#e5e7eb'}>
                      <option value="">Select city</option>
                      {CITIES.map(c=><option key={c} value={c}>{c}</option>)}
                    </select>
                  </Field>
                  <Field label="Province" hint="optional">
                    <input style={inp(false)} {...register('province')} onFocus={e=>e.target.style.borderColor='#f59e0b'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
                  </Field>
                </div>
                <Field label="Description" hint="optional">
                  <textarea rows={5} style={{ ...inp(false), resize:'vertical', lineHeight:1.6 }} {...register('description')}
                    onFocus={e=>e.target.style.borderColor='#f59e0b'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
                </Field>
              </>}

              {step === 3 && <div>
                {/* Existing images */}
                {existingImages.length > 0 && <>
                  <div style={{ fontSize:12,fontWeight:600,color:'#64748b',marginBottom:10 }}>
                    Current photos ({existingImages.length}) <span style={{ color:'#94a3b8',fontWeight:400 }}>· First is cover</span>
                  </div>
                  <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(110px,1fr))',gap:10,marginBottom:16 }}>
                    {existingImages.map((img,i)=>(
                      <div key={img.publicId||i} style={{ position:'relative',aspectRatio:'4/3',borderRadius:12,overflow:'hidden',background:'#f1f5f9',border:i===0?'2.5px solid #f59e0b':'2px solid transparent' }}>
                        <img src={img.url} alt="" style={{ width:'100%',height:'100%',objectFit:'cover',display:'block' }} />
                        {i===0&&<div style={{ position:'absolute',bottom:4,left:4,background:'#f59e0b',color:'#fff',fontSize:9,fontWeight:700,padding:'2px 6px',borderRadius:20 }}>Cover</div>}
                        <button type="button" onClick={()=>removeExisting(img.publicId)}
                          style={{ position:'absolute',top:4,right:4,width:22,height:22,borderRadius:'50%',background:'rgba(15,23,42,0.75)',border:'none',color:'#fff',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center' }}>
                          <X size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                </>}

                {/* Add new */}
                {totalImages < 10 && (
                  <label style={{ display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'32px 20px',border:'2px dashed #e5e7eb',borderRadius:16,background:'#fafafa',cursor:'pointer',marginBottom:16,transition:'all 0.15s' }}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor='#f59e0b';e.currentTarget.style.background='#fffbeb';}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor='#e5e7eb';e.currentTarget.style.background='#fafafa';}}>
                    <Image size={28} color="#94a3b8" style={{ marginBottom:8 }} />
                    <div style={{ fontSize:14,fontWeight:600,color:'#374151',marginBottom:3 }}>Add more photos</div>
                    <div style={{ fontSize:12,color:'#94a3b8' }}>Up to {10-totalImages} more · JPG, PNG, WebP</div>
                    <input type="file" multiple accept="image/*" style={{ display:'none' }} onChange={addImages} />
                  </label>
                )}

                {/* New previews */}
                {newPreviews.length > 0 && <>
                  <div style={{ fontSize:12,fontWeight:600,color:'#64748b',marginBottom:10 }}>New photos ({newPreviews.length})</div>
                  <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(110px,1fr))',gap:10 }}>
                    {newPreviews.map((src,i)=>(
                      <div key={i} style={{ position:'relative',aspectRatio:'4/3',borderRadius:12,overflow:'hidden',background:'#f1f5f9',border:'2px solid #22c55e' }}>
                        <img src={src} alt="" style={{ width:'100%',height:'100%',objectFit:'cover',display:'block' }} />
                        <button type="button" onClick={()=>removeNew(i)}
                          style={{ position:'absolute',top:4,right:4,width:22,height:22,borderRadius:'50%',background:'rgba(15,23,42,0.75)',border:'none',color:'#fff',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center' }}>
                          <X size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                </>}
              </div>}

            </motion.div>
          </AnimatePresence>

          {/* Nav */}
          <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:26,paddingTop:20,borderTop:'1px solid #f8fafc' }}>
            {step > 0 ? (
              <button type="button" onClick={()=>setStep(s=>s-1)}
                style={{ display:'flex',alignItems:'center',gap:6,padding:'10px 20px',borderRadius:12,border:'1.5px solid #e5e7eb',background:'#fff',fontSize:13,fontWeight:600,color:'#374151',cursor:'pointer' }}>
                <ChevronLeft size={15} /> Back
              </button>
            ) : <div />}

            {step < STEPS.length-1 ? (
              <button type="button" onClick={nextStep}
                style={{ display:'flex',alignItems:'center',gap:6,padding:'10px 24px',borderRadius:12,background:'#f59e0b',color:'#fff',fontSize:13,fontWeight:700,border:'none',cursor:'pointer',boxShadow:'0 2px 8px rgba(245,158,11,0.3)' }}
                onMouseEnter={e=>e.currentTarget.style.background='#d97706'}
                onMouseLeave={e=>e.currentTarget.style.background='#f59e0b'}>
                Continue <ChevronRight size={15} />
              </button>
            ) : (
              <button type="submit" disabled={saving}
                style={{ display:'flex',alignItems:'center',gap:8,padding:'12px 28px',borderRadius:12,background:saving?'#fcd34d':'#f59e0b',color:'#fff',fontSize:14,fontWeight:700,border:'none',cursor:saving?'not-allowed':'pointer',boxShadow:'0 4px 14px rgba(245,158,11,0.35)' }}
                onMouseEnter={e=>{if(!saving)e.currentTarget.style.background='#d97706';}}
                onMouseLeave={e=>{if(!saving)e.currentTarget.style.background='#f59e0b';}}>
                {saving
                  ? <><svg width="15" height="15" viewBox="0 0 24 24" fill="none" style={{ animation:'spin 0.7s linear infinite' }}><circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3"/><path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round"/></svg> Saving…</>
                  : '💾 Save Changes'
                }
              </button>
            )}
          </div>
        </form>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @media(min-width:640px){.step-lbl{display:inline!important}}`}</style>
    </div>
  );
}
