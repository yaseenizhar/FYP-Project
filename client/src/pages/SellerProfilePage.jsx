import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Calendar, Star, MessageCircle, Car } from 'lucide-react';
import api from '../utils/axios';
import VehicleCard from '../components/vehicles/VehicleCard';
import { VehicleCardSkeleton } from '../components/ui/Skeleton';
import { formatDate, formatPrice } from '../utils/formatters';
import { useSelector } from 'react-redux';
import { toast } from 'sonner';

function StarRating({ rating, interactive = false, value, onChange }) {
  const [hovered, setHovered] = useState(0);
  const display = interactive ? (hovered || value || 0) : rating;
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type={interactive ? 'button' : undefined}
          disabled={!interactive}
          onClick={interactive ? () => onChange(n) : undefined}
          onMouseEnter={interactive ? () => setHovered(n) : undefined}
          onMouseLeave={interactive ? () => setHovered(0) : undefined}
          style={{ cursor: interactive ? 'pointer' : 'default', background: 'none', border: 'none', padding: 1 }}
        >
          <Star
            size={interactive ? 22 : 14}
            fill={n <= display ? '#f59e0b' : 'none'}
            color={n <= display ? '#f59e0b' : '#d1d5db'}
          />
        </button>
      ))}
    </div>
  );
}

export default function SellerProfilePage() {
  const { sellerId } = useParams();
  const { isAuthenticated, user } = useSelector(s => s.auth);

  const [seller, setSeller] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [myReview, setMyReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get(`/users/${sellerId}`),
      api.get(`/vehicles/seller/${sellerId}`),
      api.get(`/reviews/${sellerId}`),
      isAuthenticated && user?._id !== sellerId ? api.get(`/reviews/${sellerId}/mine`) : Promise.resolve(null),
    ]).then(([sellerRes, vehiclesRes, reviewsRes, myReviewRes]) => {
      setSeller(sellerRes.data.user);
      setVehicles(vehiclesRes.data.vehicles || []);
      setReviews(reviewsRes.data.reviews || []);
      setAvgRating(reviewsRes.data.avgRating || 0);
      setReviewCount(reviewsRes.data.reviewCount || 0);
      if (myReviewRes?.data?.review) {
        setMyReview(myReviewRes.data.review);
        setReviewRating(myReviewRes.data.review.rating);
        setReviewComment(myReviewRes.data.review.comment || '');
      }
    }).catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, [sellerId]);

  const submitReview = async (e) => {
    e.preventDefault();
    if (!reviewRating) { toast.error('Please select a rating'); return; }
    setSubmitting(true);
    try {
      const res = await api.post(`/reviews/${sellerId}`, { rating: reviewRating, comment: reviewComment });
      setMyReview(res.data.review);
      setShowReviewForm(false);
      toast.success(myReview ? 'Review updated!' : 'Review submitted!');
      // Refresh reviews
      const r = await api.get(`/reviews/${sellerId}`);
      setReviews(r.data.reviews);
      setAvgRating(r.data.avgRating);
      setReviewCount(r.data.reviewCount);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally { setSubmitting(false); }
  };

  if (loading) return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 32 }}>
        <div style={{ height: 320, background: '#f1f5f9', borderRadius: 20 }} className="animate-pulse" />
        <div className="space-y-4">{Array(3).fill(0).map((_, i) => <VehicleCardSkeleton key={i} />)}</div>
      </div>
    </div>
  );

  if (!seller) return (
    <div style={{ textAlign: 'center', padding: '80px 24px' }}>
      <p style={{ color: '#64748b' }}>Seller not found.</p>
      <Link to="/vehicles" style={{ color: '#f59e0b', textDecoration: 'none', fontWeight: 600, marginTop: 12, display: 'inline-block' }}>Browse Vehicles</Link>
    </div>
  );

  const canReview = isAuthenticated && user?.role === 'buyer' && user?._id !== sellerId;

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 32 }} className="seller-profile-grid">

        {/* Sidebar */}
        <div>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            style={{ background: '#fff', borderRadius: 20, border: '1px solid #e2e8f0', padding: 28, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            {/* Avatar */}
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 32, fontWeight: 700, overflow: 'hidden', margin: '0 auto 12px' }}>
                {seller.avatar ? <img src={seller.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : seller.name?.[0]}
              </div>
              <h1 style={{ fontSize: 20, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>{seller.name}</h1>
              <span style={{ fontSize: 11, fontWeight: 600, background: '#fef3c7', color: '#92400e', padding: '3px 10px', borderRadius: 20, textTransform: 'capitalize' }}>{seller.role}</span>
            </div>

            {/* Rating */}
            {reviewCount > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 16 }}>
                <StarRating rating={avgRating} />
                <span style={{ fontSize: 13, color: '#475569', fontWeight: 600 }}>{avgRating.toFixed(1)}</span>
                <span style={{ fontSize: 12, color: '#94a3b8' }}>({reviewCount} reviews)</span>
              </div>
            )}

            {/* Info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20, paddingTop: 16, borderTop: '1px solid #f1f5f9' }}>
              {seller.city && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#64748b' }}>
                  <MapPin size={14} color="#f59e0b" /> {seller.city}
                </span>
              )}
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#64748b' }}>
                <Calendar size={14} color="#f59e0b" /> Member since {formatDate(seller.createdAt)}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#64748b' }}>
                <Car size={14} color="#f59e0b" /> {vehicles.length} active listing{vehicles.length !== 1 ? 's' : ''}
              </span>
            </div>

            {/* Write review */}
            {canReview && (
              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                style={{ width: '100%', background: showReviewForm ? '#f8fafc' : '#f59e0b', color: showReviewForm ? '#475569' : '#fff', border: showReviewForm ? '1px solid #e2e8f0' : 'none', fontWeight: 600, fontSize: 13, padding: '10px 0', borderRadius: 12, cursor: 'pointer', transition: 'all 0.15s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                <Star size={14} /> {myReview ? 'Update Your Review' : 'Write a Review'}
              </button>
            )}

            {/* Review form */}
            {showReviewForm && canReview && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                onSubmit={submitReview}
                style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f1f5f9' }}
              >
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#475569', display: 'block', marginBottom: 6 }}>Rating *</label>
                  <StarRating interactive value={reviewRating} onChange={setReviewRating} />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#475569', display: 'block', marginBottom: 6 }}>Comment (optional)</label>
                  <textarea
                    value={reviewComment}
                    onChange={e => setReviewComment(e.target.value)}
                    placeholder="Share your experience..."
                    rows={3}
                    style={{ width: '100%', borderRadius: 10, border: '1px solid #e2e8f0', padding: '8px 12px', fontSize: 13, resize: 'none', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }}
                  />
                </div>
                <button type="submit" disabled={submitting}
                  style={{ width: '100%', background: '#f59e0b', color: '#fff', fontWeight: 600, fontSize: 13, padding: '9px 0', borderRadius: 10, border: 'none', cursor: 'pointer', opacity: submitting ? 0.7 : 1 }}>
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </motion.form>
            )}
          </motion.div>
        </div>

        {/* Main content */}
        <div>
          {/* Listings */}
          {vehicles.length > 0 && (
            <section style={{ marginBottom: 40 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 16 }}>
                Listings by {seller.name?.split(' ')[0]}
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
                {vehicles.slice(0, 6).map((v, i) => (
                  <motion.div key={v._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                    <VehicleCard vehicle={v} />
                  </motion.div>
                ))}
              </div>
            </section>
          )}

          {/* Reviews */}
          <section>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 16 }}>
              Reviews {reviewCount > 0 && <span style={{ fontSize: 14, fontWeight: 500, color: '#94a3b8' }}>({reviewCount})</span>}
            </h2>

            {reviews.length === 0 ? (
              <div style={{ background: '#fafafa', borderRadius: 16, padding: '40px 24px', textAlign: 'center', border: '1px solid #f1f5f9' }}>
                <Star size={32} color="#e2e8f0" style={{ margin: '0 auto 12px' }} />
                <p style={{ fontSize: 14, color: '#94a3b8' }}>No reviews yet.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {reviews.map((r, i) => (
                  <motion.div key={r._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                    style={{ background: '#fff', borderRadius: 16, border: '1px solid #f1f5f9', padding: '16px 20px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 14, overflow: 'hidden', flexShrink: 0 }}>
                        {r.reviewer?.avatar ? <img src={r.reviewer.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : r.reviewer?.name?.[0]}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{r.reviewer?.name}</span>
                          <StarRating rating={r.rating} />
                        </div>
                        <span style={{ fontSize: 11, color: '#94a3b8' }}>{formatDate(r.createdAt)}</span>
                      </div>
                    </div>
                    {r.comment && <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.6 }}>{r.comment}</p>}
                  </motion.div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .seller-profile-grid { grid-template-columns: 280px 1fr !important; }
        }
      `}</style>
    </div>
  );
}
