import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar, FileText, LogOut, Send } from 'lucide-react';
import { toast } from 'sonner';

const RequestItemPage = ({ user, logout }) => {
  const [formData, setFormData] = useState({
    product_name: '',
    description: '',
    category: ''
  });
  const [categories, setCategories] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [categoriesRes, requestsRes] = await Promise.all([
        axios.get('/categories'),
        axios.get('/requests')
      ]);
      setCategories(categoriesRes.data);
      setRequests(requestsRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post('/requests', formData);
      toast.success('Request submitted successfully!');
      setFormData({ product_name: '', description: '', category: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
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
              <Link to="/user/request" className="text-blue-900 font-semibold">
                Request Item
              </Link>
              <Button onClick={logout} variant="ghost" className="text-slate-700">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Request Item</h1>
          <p className="text-lg text-slate-600">Can't find what you're looking for? Let us know!</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Request Form */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-8">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-3 bg-orange-100 rounded-full">
                <Send className="h-6 w-6 text-orange-900" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Submit Request</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="product_name" className="text-slate-700">Product Name *</Label>
                <Input
                  id="product_name"
                  name="product_name"
                  data-testid="request-product-name-input"
                  value={formData.product_name}
                  onChange={handleChange}
                  className="mt-2 h-12"
                  placeholder="What item do you need?"
                  required
                />
              </div>

              <div>
                <Label htmlFor="category" className="text-slate-700">Category *</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                  <SelectTrigger data-testid="request-category-select" className="mt-2 h-12">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="description" className="text-slate-700">Description *</Label>
                <Textarea
                  id="description"
                  name="description"
                  data-testid="request-description-input"
                  value={formData.description}
                  onChange={handleChange}
                  className="mt-2 min-h-32"
                  placeholder="Provide detailed information about the item you need..."
                  required
                />
              </div>

              <Button
                data-testid="submit-request-btn"
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-orange-500 hover:bg-orange-600 text-white text-lg rounded-full btn-hover-lift"
              >
                {loading ? 'Submitting...' : 'Submit Request'}
              </Button>
            </form>
          </div>

          {/* My Requests */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-8">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-3 bg-blue-100 rounded-full">
                <FileText className="h-6 w-6 text-blue-900" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">My Requests</h2>
            </div>

            <div className="space-y-4 max-h-[600px] overflow-y-auto">
              {requests.length === 0 ? (
                <div className="text-center py-10">
                  <FileText className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-600">No requests yet</p>
                </div>
              ) : (
                requests.map(request => (
                  <div key={request.id} data-testid={`request-${request.id}`} className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-slate-900">{request.product_name}</h3>
                      <span className={`status-badge status-${request.status}`}>{request.status}</span>
                    </div>
                    <p className="text-sm text-slate-600 mb-2">
                      <span className="font-semibold">Category:</span> {request.category}
                    </p>
                    <p className="text-sm text-slate-700 mb-2">{request.description}</p>
                    <p className="text-xs text-slate-500">
                      Submitted on {new Date(request.created_at).toLocaleDateString()}
                    </p>
                    {request.admin_response && (
                      <div className="mt-3 p-3 bg-blue-50 rounded border border-blue-200">
                        <p className="text-sm font-semibold text-blue-900 mb-1">Admin Response:</p>
                        <p className="text-sm text-blue-800">{request.admin_response}</p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RequestItemPage;