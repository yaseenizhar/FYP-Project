import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { Suspense, lazy, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import MainLayout from './components/layout/MainLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import PublicRoute from './routes/PublicRoute';
import PageLoader from './components/ui/PageLoader';
import { hydrateAuth } from './features/auth/authSlice';

// ── Eagerly loaded (critical first-render paths) ──────────────────────────────
import HomePage          from './pages/HomePage';
import LoginPage         from './pages/auth/LoginPage';
import RegisterPage      from './pages/auth/RegisterPage';
import ListingsPage      from './pages/listings/ListingsPage';
import CarRentalPage     from './pages/CarRentalPage';
import ListingDetailPage from './pages/listings/ListingDetailPage';
import ComparePage       from './pages/listings/ComparePage';
import FavoritesPage     from './pages/FavoritesPage';
import NotificationsPage from './pages/NotificationsPage';

// ── Lazily loaded (only on navigation) ───────────────────────────────────────
const CreateListingPage = lazy(() => import('./pages/listings/CreateListingPage'));
const EditListingPage   = lazy(() => import('./pages/listings/EditListingPage'));
const SellerProfilePage = lazy(() => import('./pages/SellerProfilePage'));
const ChatPage          = lazy(() => import('./pages/chat/ChatPage'));
const DashboardLayout   = lazy(() => import('./pages/dashboard/DashboardLayout'));
const DashboardOverview = lazy(() => import('./pages/dashboard/DashboardOverview'));
const MyListings        = lazy(() => import('./pages/dashboard/MyListings'));
const MyRentalListings  = lazy(() => import('./pages/dashboard/MyRentalListings'));
const ProfileSettings   = lazy(() => import('./pages/dashboard/ProfileSettings'));
const AdminLayout       = lazy(() => import('./pages/admin/AdminLayout'));
const AdminOverview     = lazy(() => import('./pages/admin/AdminOverview'));
const AdminUsers        = lazy(() => import('./pages/admin/AdminUsers'));
const AdminVehicles     = lazy(() => import('./pages/admin/AdminVehicles'));

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(hydrateAuth());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors closeButton />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Auth — no main layout */}
          <Route path="/login"    element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

          {/* Main layout wraps all public + protected pages */}
          <Route element={<MainLayout />}>
            <Route path="/"        element={<HomePage />} />
            <Route path="/vehicles" element={<ListingsPage />} />
            <Route path="/rentals"  element={<CarRentalPage />} />
            <Route path="/vehicles/:id" element={<ListingDetailPage />} />
            <Route path="/compare"      element={<ComparePage />} />
            <Route path="/sellers/:sellerId" element={<SellerProfilePage />} />

            {/* Seller-only */}
            <Route path="/vehicles/new" element={
              <ProtectedRoute roles={['seller', 'admin']}><CreateListingPage /></ProtectedRoute>
            } />
            <Route path="/vehicles/:id/edit" element={
              <ProtectedRoute roles={['seller', 'admin']}><EditListingPage /></ProtectedRoute>
            } />

            {/* Auth required */}
            <Route path="/favorites"     element={<ProtectedRoute><FavoritesPage /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
            <Route path="/chat"          element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
            <Route path="/chat/:id"      element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />

            {/* Seller dashboard */}
            <Route path="/dashboard" element={
              <ProtectedRoute roles={['seller', 'admin']}><DashboardLayout /></ProtectedRoute>
            }>
              <Route index          element={<DashboardOverview />} />
              <Route path="vehicles" element={<MyListings />} />
              <Route path="rentals"  element={<MyRentalListings />} />
              <Route path="profile"  element={<ProfileSettings />} />
            </Route>

            {/* Admin panel */}
            <Route path="/admin" element={
              <ProtectedRoute roles={['admin']}><AdminLayout /></ProtectedRoute>
            }>
              <Route index          element={<AdminOverview />} />
              <Route path="users"    element={<AdminUsers />} />
              <Route path="vehicles" element={<AdminVehicles />} />
            </Route>
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

function NotFoundPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
      <div style={{ textAlign: 'center', padding: '0 24px' }}>
        <div style={{ fontSize: 96, lineHeight: 1, marginBottom: 8 }}>🚗</div>
        <div style={{ fontSize: 72, fontWeight: 800, color: '#f1f5f9', fontFamily: 'Sora, sans-serif', lineHeight: 1, marginBottom: 16 }}>404</div>
        <div style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>Page not found</div>
        <div style={{ fontSize: 14, color: '#64748b', marginBottom: 28, maxWidth: 320, lineHeight: 1.6 }}>
          The page you're looking for doesn't exist or has been moved.
        </div>
        <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#f59e0b', color: '#fff', fontWeight: 700, fontSize: 14, padding: '12px 28px', borderRadius: 14, textDecoration: 'none', boxShadow: '0 4px 16px rgba(245,158,11,0.35)' }}>
          ← Back to Home
        </a>
      </div>
    </div>
  );
}
