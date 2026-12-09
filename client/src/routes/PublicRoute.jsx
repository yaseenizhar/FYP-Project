import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import PageLoader from '../components/ui/PageLoader';

export default function PublicRoute({ children }) {
  const { isAuthenticated, hydrating } = useSelector((s) => s.auth);
  if (hydrating) return <PageLoader />;
  return isAuthenticated ? <Navigate to="/" replace /> : children;
}
