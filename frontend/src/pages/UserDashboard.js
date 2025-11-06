import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Calendar, ShoppingBag, Package, FileText, LogOut, ShoppingCart, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

const UserDashboard = ({ user, logout }) => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalSpent: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const ordersRes = await axios.get('/orders');
      const orders = ordersRes.data;
      
      setStats({
        totalOrders: orders.length,
        pendingOrders: orders.filter(o => o.status === 'pending' || o.status === 'processing').length,
        completedOrders: orders.filter(o => o.status === 'completed').length,
        totalSpent: orders.reduce((sum, o) => sum + o.total, 0)
      });
      
      setRecentOrders(orders.slice(0, 5));
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/user/dashboard" className="flex items-center space-x-2">
              <Calendar className="h-7 w-7 text-blue-900" />
              <span className="text-xl font-bold text-blue-900">EventSphere</span>
            </Link>
            <div className="flex items-center space-x-6">
              <Link to="/user/dashboard" className="text-slate-700 hover:text-blue-900 font-medium">
                Dashboard
              </Link>
              <Link to="/user/products" className="text-slate-700 hover:text-blue-900 font-medium">
                Products
              </Link>
              <Link to="/user/orders" className="text-slate-700 hover:text-blue-900 font-medium">
                Orders
              </Link>
              <Link to="/user/request" className="text-slate-700 hover:text-blue-900 font-medium">
                Request Item
              </Link>
              <Link to="/user/cart">
                <Button data-testid="nav-cart-btn" variant="outline" className="rounded-full border-2">
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Cart
                </Button>
              </Link>
              <Button data-testid="nav-logout-btn" onClick={logout} variant="ghost" className="text-slate-700">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Welcome Section */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Welcome back, {user.name}!</h1>
          <p className="text-lg text-slate-600">Manage your event orders and discover new products</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard
            icon={<Package className="h-8 w-8" />}
            label="Total Orders"
            value={stats.totalOrders}
            color="bg-blue-100 text-blue-900"
          />
          <StatCard
            icon={<TrendingUp className="h-8 w-8" />}
            label="Pending Orders"
            value={stats.pendingOrders}
            color="bg-orange-100 text-orange-900"
          />
          <StatCard
            icon={<ShoppingBag className="h-8 w-8" />}
            label="Completed"
            value={stats.completedOrders}
            color="bg-green-100 text-green-900"
          />
          <StatCard
            icon={<FileText className="h-8 w-8" />}
            label="Total Spent"
            value={`$${stats.totalSpent.toFixed(2)}`}
            color="bg-purple-100 text-purple-900"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <Link to="/user/products">
            <div data-testid="browse-products-card" className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition-shadow border border-slate-100 card-hover cursor-pointer">
              <ShoppingBag className="h-10 w-10 text-blue-900 mb-3" />
              <h3 className="text-xl font-bold text-slate-900 mb-2">Browse Products</h3>
              <p className="text-slate-600">Explore event supplies from verified vendors</p>
            </div>
          </Link>
          <Link to="/user/orders">
            <div data-testid="track-orders-card" className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition-shadow border border-slate-100 card-hover cursor-pointer">
              <Package className="h-10 w-10 text-orange-900 mb-3" />
              <h3 className="text-xl font-bold text-slate-900 mb-2">Track Orders</h3>
              <p className="text-slate-600">View and manage your order status</p>
            </div>
          </Link>
          <Link to="/user/request">
            <div data-testid="request-item-card" className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition-shadow border border-slate-100 card-hover cursor-pointer">
              <FileText className="h-10 w-10 text-purple-900 mb-3" />
              <h3 className="text-xl font-bold text-slate-900 mb-2">Request Item</h3>
              <p className="text-slate-600">Can't find something? Request it here</p>
            </div>
          </Link>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Recent Orders</h2>
          {loading ? (
            <p className="text-slate-600">Loading...</p>
          ) : recentOrders.length === 0 ? (
            <div className="text-center py-10">
              <Package className="h-16 w-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600 mb-4">No orders yet</p>
              <Link to="/user/products">
                <Button data-testid="start-shopping-btn" className="bg-orange-500 hover:bg-orange-600 text-white rounded-full">
                  Start Shopping
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentOrders.map(order => (
                <div key={order.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                  <div>
                    <p className="font-semibold text-slate-900">Order #{order.id.slice(0, 8)}</p>
                    <p className="text-sm text-slate-600">{new Date(order.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">${order.total.toFixed(2)}</p>
                    <span className={`status-badge status-${order.status}`}>{order.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, color }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
      <div className={`inline-flex p-3 rounded-xl ${color} mb-3`}>
        {icon}
      </div>
      <p className="text-sm text-slate-600 mb-1">{label}</p>
      <p className="text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
};

export default UserDashboard;