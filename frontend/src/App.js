import { useEffect, useState } from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';

// Pages
import LandingPage from '@/pages/LandingPage';
import LoginPage from '@/pages/LoginPage';
import SignupPage from '@/pages/SignupPage';
import AdminLogin from '@/pages/AdminLogin';
import UserDashboard from '@/pages/UserDashboard';
import VendorDashboard from '@/pages/VendorDashboard';
import AdminDashboard from '@/pages/AdminDashboard';
import ProductsPage from '@/pages/ProductsPage';
import CartPage from '@/pages/CartPage';
import CheckoutPage from '@/pages/CheckoutPage';
import OrdersPage from '@/pages/OrdersPage';
import RequestItemPage from '@/pages/RequestItemPage';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Setup axios defaults
axios.defaults.baseURL = API;

// Auth context
export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setLoading(false);
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  return { user, loading, login, logout };
};

function App() {
  const { user, loading, login, logout } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-xl font-medium text-slate-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="App">
      <Toaster position="top-right" richColors />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={user ? <Navigate to={getDashboardRoute(user.role)} /> : <LoginPage login={login} />} />
          <Route path="/signup" element={user ? <Navigate to={getDashboardRoute(user.role)} /> : <SignupPage login={login} />} />
          <Route path="/admin-login" element={user?.role === 'admin' ? <Navigate to="/admin/dashboard" /> : <AdminLogin login={login} />} />
          
          {/* User Routes */}
          <Route path="/user/dashboard" element={user?.role === 'user' ? <UserDashboard user={user} logout={logout} /> : <Navigate to="/login" />} />
          <Route path="/user/products" element={user?.role === 'user' ? <ProductsPage user={user} logout={logout} /> : <Navigate to="/login" />} />
          <Route path="/user/cart" element={user?.role === 'user' ? <CartPage user={user} logout={logout} /> : <Navigate to="/login" />} />
          <Route path="/user/checkout" element={user?.role === 'user' ? <CheckoutPage user={user} logout={logout} /> : <Navigate to="/login" />} />
          <Route path="/user/orders" element={user?.role === 'user' ? <OrdersPage user={user} logout={logout} /> : <Navigate to="/login" />} />
          <Route path="/user/request" element={user?.role === 'user' ? <RequestItemPage user={user} logout={logout} /> : <Navigate to="/login" />} />
          
          {/* Vendor Routes */}
          <Route path="/vendor/dashboard" element={user?.role === 'vendor' ? <VendorDashboard user={user} logout={logout} /> : <Navigate to="/login" />} />
          
          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={user?.role === 'admin' ? <AdminDashboard user={user} logout={logout} /> : <Navigate to="/admin-login" />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

function getDashboardRoute(role) {
  switch(role) {
    case 'admin': return '/admin/dashboard';
    case 'vendor': return '/vendor/dashboard';
    case 'user': return '/user/dashboard';
    default: return '/';
  }
}

export default App;