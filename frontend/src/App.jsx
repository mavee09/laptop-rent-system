import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Staff from './pages/Staff';
import Categories from './pages/Categories';
import Rentals from './pages/Rentals';
import Payments from './pages/Payments';
import Maintenance from './pages/Maintenance';
import Reports from './pages/Reports';
import Landing from './pages/Landing';
import LaptopCatalog from './pages/LaptopCatalog';
import AuditLogs from './pages/AuditLogs';

export default function App() {
  return <BrowserRouter><Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/laptops" element={<LaptopCatalog />} />
      <Route path="/rentals" element={<Rentals />} />
      <Route path="/maintenance" element={<Maintenance />} />
      <Route element={<ProtectedRoute roles={['admin', 'staff']}><Outlet /></ProtectedRoute>}>
        <Route path="/customers" element={<Customers />} />
        <Route path="/staff" element={<Staff />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/audit-logs" element={<ProtectedRoute roles={['admin']}><AuditLogs /></ProtectedRoute>} />
      </Route>
    </Route>
    <Route path="/" element={<Landing />} />
  </Routes></BrowserRouter>;
}
