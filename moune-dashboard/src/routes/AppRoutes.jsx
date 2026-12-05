import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import LoginPage from '../features/auth/pages/LoginPage';
import DashboardPage from '../features/dashboard/pages/DashboardPage';
import GrandmasPage from '../features/grandmas/pages/GrandmasPage';
import ProductsPage from '../features/products/pages/ProductsPage';
import CategoriesPage from '../features/categories/pages/CategoriesPage';
import BoxesPage from '../features/boxes/pages/BoxesPage';
import OrdersPage from '../features/orders/pages/OrdersPage';
import SubscriptionsPage from '../features/subscriptions/pages/SubscriptionsPage';
import GrandmaProfilePage from '../features/grandma/profile/pages/GrandmaProfilePage';
import GrandmaWalletPage from '../features/grandma/wallet/pages/GrandmaWalletPage';
import { PageFeedback } from '../components/ui/Resource';
import { useSession } from '../hooks/useAuth';

export default function AppRoutes() {
  const session = useSession();
  const home = session ? `/${session.user.role.toLowerCase()}/dashboard` : '/admin/login';
  return <Routes>
    <Route path="/admin/login" element={<LoginPage key="admin" />} />
    <Route path="/grandma/login" element={<LoginPage key="grandma" role="GRANDMA" />} />
    <Route element={<ProtectedRoute role="ADMIN" />}>
      <Route path="/admin/dashboard" element={<DashboardPage />} />
      <Route path="/admin/grandmas" element={<GrandmasPage />} />
      <Route path="/admin/customers" element={<PageFeedback><GrandmasPage customers /></PageFeedback>} />
      <Route path="/admin/products" element={<PageFeedback><ProductsPage /></PageFeedback>} />
      <Route path="/admin/categories" element={<CategoriesPage />} />
      <Route path="/admin/boxes" element={<PageFeedback><BoxesPage /></PageFeedback>} />
      <Route path="/admin/orders" element={<PageFeedback><OrdersPage /></PageFeedback>} />
      <Route path="/admin/subscriptions" element={<SubscriptionsPage />} />
    </Route>
    <Route element={<ProtectedRoute role="GRANDMA" />}>
      <Route path="/grandma/dashboard" element={<DashboardPage mine />} />
      <Route path="/grandma/products" element={<PageFeedback><ProductsPage mine /></PageFeedback>} />
      <Route path="/grandma/boxes" element={<PageFeedback><BoxesPage mine /></PageFeedback>} />
      <Route path="/grandma/orders" element={<OrdersPage mine />} />
      <Route path="/grandma/wallet" element={<GrandmaWalletPage />} />
      <Route path="/grandma/profile" element={<PageFeedback><GrandmaProfilePage /></PageFeedback>} />
    </Route>
    <Route path="*" element={<Navigate to={home} replace />} />
  </Routes>;
}
