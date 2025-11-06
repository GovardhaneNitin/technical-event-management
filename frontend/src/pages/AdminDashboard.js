import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Calendar, Users, Package, DollarSign, ShoppingBag, FileText, Plus, LogOut, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';

const AdminDashboard = ({ user, logout }) => {
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [requests, setRequests] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showAddVendor, setShowAddVendor] = useState(false);
  const [vendorForm, setVendorForm] = useState({
    email: '',
    password: '',
    company_name: '',
    contact_person: '',
    phone: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, usersRes, vendorsRes, requestsRes, ordersRes] = await Promise.all([
        axios.get('/admin/stats'),
        axios.get('/admin/users'),
        axios.get('/admin/vendors'),
        axios.get('/admin/requests'),
        axios.get('/admin/orders')
      ]);
      
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setVendors(vendorsRes.data);
      setRequests(requestsRes.data);
      setOrders(ordersRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    }
  };

  const handleAddVendor = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/admin/vendors', vendorForm);
      toast.success('Vendor created successfully');
      setShowAddVendor(false);
      setVendorForm({ email: '', password: '', company_name: '', contact_person: '', phone: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create vendor');
    }
  };

  const handleUserStatusChange = async (userId, status) => {
    try {
      await axios.put(`/admin/users/${userId}/status?status=${status}`);
      toast.success('User status updated');
      fetchData();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const handleRequestUpdate = async (requestId, status, response = '') => {
    try {
      await axios.put(`/admin/requests/${requestId}?status=${status}&admin_response=${response}`);
      toast.success('Request updated');
      fetchData();
    } catch (error) {
      toast.error('Failed to update request');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <nav className="bg-slate-900 border-b border-slate-700 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/admin/dashboard" className="flex items-center space-x-2">
              <Calendar className="h-7 w-7 text-orange-500" />
              <span className="text-xl font-bold text-white">EventSphere Admin</span>
            </Link>
            <Button data-testid="admin-logout-btn" onClick={logout} variant="ghost" className="text-white hover:bg-slate-800">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Admin Dashboard</h1>
          <p className="text-lg text-slate-600">Manage users, vendors, and platform operations</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard icon={<Users className="h-8 w-8" />} label="Total Users" value={stats.total_users} color="bg-blue-100 text-blue-900" />
          <StatCard icon={<Package className="h-8 w-8" />} label="Total Vendors" value={stats.total_vendors} color="bg-purple-100 text-purple-900" />
          <StatCard icon={<ShoppingBag className="h-8 w-8" />} label="Total Products" value={stats.total_products} color="bg-green-100 text-green-900" />
          <StatCard icon={<DollarSign className="h-8 w-8" />} label="Total Revenue" value={`$${(stats.total_revenue || 0).toFixed(2)}`} color="bg-orange-100 text-orange-900" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <StatCard icon={<FileText className="h-8 w-8" />} label="Total Orders" value={stats.total_orders} color="bg-indigo-100 text-indigo-900" />
          <StatCard icon={<FileText className="h-8 w-8" />} label="Pending Requests" value={stats.pending_requests} color="bg-yellow-100 text-yellow-900" />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="users" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger data-testid="tab-users" value="users">Users</TabsTrigger>
            <TabsTrigger data-testid="tab-vendors" value="vendors">Vendors</TabsTrigger>
            <TabsTrigger data-testid="tab-requests" value="requests">Requests</TabsTrigger>
            <TabsTrigger data-testid="tab-orders" value="orders">Orders</TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Manage Users</h2>
              <div className="space-y-4">
                {users.map(u => (
                  <div key={u.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-lg">
                    <div>
                      <p className="font-semibold text-slate-900">{u.name}</p>
                      <p className="text-sm text-slate-600">{u.email} • {u.phone}</p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className={`status-badge status-${u.status}`}>{u.status}</span>
                      <Button
                        data-testid={`user-status-${u.id}-btn`}
                        onClick={() => handleUserStatusChange(u.id, u.status === 'active' ? 'inactive' : 'active')}
                        variant="outline"
                        size="sm"
                      >
                        {u.status === 'active' ? 'Deactivate' : 'Activate'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="vendors">
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Manage Vendors</h2>
                <Dialog open={showAddVendor} onOpenChange={setShowAddVendor}>
                  <DialogTrigger asChild>
                    <Button data-testid="add-vendor-btn" className="bg-orange-500 hover:bg-orange-600 text-white rounded-full">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Vendor
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create New Vendor</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddVendor} className="space-y-4">
                      <div>
                        <Label>Company Name</Label>
                        <Input data-testid="vendor-company-input" value={vendorForm.company_name} onChange={(e) => setVendorForm({ ...vendorForm, company_name: e.target.value })} required />
                      </div>
                      <div>
                        <Label>Contact Person</Label>
                        <Input data-testid="vendor-contact-input" value={vendorForm.contact_person} onChange={(e) => setVendorForm({ ...vendorForm, contact_person: e.target.value })} required />
                      </div>
                      <div>
                        <Label>Email</Label>
                        <Input data-testid="vendor-email-input" type="email" value={vendorForm.email} onChange={(e) => setVendorForm({ ...vendorForm, email: e.target.value })} required />
                      </div>
                      <div>
                        <Label>Phone</Label>
                        <Input data-testid="vendor-phone-input" value={vendorForm.phone} onChange={(e) => setVendorForm({ ...vendorForm, phone: e.target.value })} required />
                      </div>
                      <div>
                        <Label>Password</Label>
                        <Input data-testid="vendor-password-input" type="password" value={vendorForm.password} onChange={(e) => setVendorForm({ ...vendorForm, password: e.target.value })} required />
                      </div>
                      <Button data-testid="vendor-submit-btn" type="submit" className="w-full bg-orange-500 hover:bg-orange-600">Create Vendor</Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
              <div className="space-y-4">
                {vendors.map(v => (
                  <div key={v.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-lg">
                    <div>
                      <p className="font-semibold text-slate-900">{v.company_name || v.name}</p>
                      <p className="text-sm text-slate-600">{v.email} • {v.phone}</p>
                    </div>
                    <span className={`status-badge status-${v.status}`}>{v.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="requests">
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Product Requests</h2>
              <div className="space-y-4">
                {requests.map(req => (
                  <div key={req.id} className="p-4 bg-slate-50 rounded-lg">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-semibold text-slate-900">{req.product_name}</p>
                        <p className="text-sm text-slate-600">Requested by: {req.user_name}</p>
                        <p className="text-sm text-slate-600">Category: {req.category}</p>
                      </div>
                      <span className={`status-badge status-${req.status}`}>{req.status}</span>
                    </div>
                    <p className="text-slate-700 mb-3">{req.description}</p>
                    {req.status === 'pending' && (
                      <div className="flex space-x-2">
                        <Button
                          data-testid={`approve-request-${req.id}-btn`}
                          onClick={() => handleRequestUpdate(req.id, 'approved', 'Request approved')}
                          size="sm"
                          className="bg-green-500 hover:bg-green-600 text-white"
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          data-testid={`reject-request-${req.id}-btn`}
                          onClick={() => handleRequestUpdate(req.id, 'rejected', 'Request rejected')}
                          size="sm"
                          variant="outline"
                          className="text-red-600 hover:bg-red-50"
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    )}
                    {req.admin_response && (
                      <p className="text-sm text-slate-600 mt-2">Admin response: {req.admin_response}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="orders">
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">All Orders</h2>
              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order.id} className="p-4 bg-slate-50 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-slate-900">Order #{order.id.slice(0, 8)}</p>
                        <p className="text-sm text-slate-600">{order.user_name} • {order.user_email}</p>
                        <p className="text-sm text-slate-600">{new Date(order.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-slate-900">${order.total.toFixed(2)}</p>
                        <span className={`status-badge status-${order.status}`}>{order.status}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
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

export default AdminDashboard;