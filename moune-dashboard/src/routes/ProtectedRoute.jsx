import { Navigate, useLocation } from 'react-router-dom';
import { useSession } from '../hooks/useAuth';
import Sidebar from '../components/layout/Sidebar';

export default function ProtectedRoute({ role }) {
  const session = useSession();
  const { pathname } = useLocation();

  if (!session) return <Navigate to={`/${role.toLowerCase()}/login`} replace />;
  if (session.user.role !== role) {
    return <Navigate to={`/${session.user.role.toLowerCase()}/dashboard`} replace />;
  }
  return <Sidebar key={pathname} user={session.user} />;
}
