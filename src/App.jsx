import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import CatalogPage from './pages/public/CatalogPage';
import ProductPage from './pages/public/ProductPage';
import RequestPage from './pages/public/RequestPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import EquipmentPage from './pages/admin/EquipmentPage';
import ProductsAdminPage from './pages/admin/ProductsAdminPage';
import RequestsAdminPage from './pages/admin/RequestsAdminPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/request" element={<RequestPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/equipment" element={<EquipmentPage />} />
        <Route path="/admin/products" element={<ProductsAdminPage />} />
        <Route path="/admin/requests" element={<RequestsAdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}