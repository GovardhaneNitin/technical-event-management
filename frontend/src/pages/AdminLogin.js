import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Calendar, Mail, Lock, Shield } from 'lucide-react';

const AdminLogin = ({ login }) => {
  const [isSignup, setIsSignup] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isSignup ? '/admin/create-admin' : '/auth/login';
      const response = await axios.post(endpoint, formData);
      
      if (response.data.user.role !== 'admin') {
        toast.error('Admin access required');
        return;
      }
      
      toast.success(response.data.message);
      login(response.data.token, response.data.user);
      navigate('/admin/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center space-x-2 mb-4">
            <Calendar className="h-10 w-10 text-white" />
            <span className="text-3xl font-bold text-white">EventSphere</span>
          </Link>
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-orange-500 mb-4 mt-6">
            <Shield className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">{isSignup ? 'Create Admin Account' : 'Admin Portal'}</h1>
          <p className="text-blue-200 mt-2">{isSignup ? 'Setup your admin account' : 'Administrative access only'}</p>
        </div>

        <div className="bg-white/10 backdrop-blur-xl p-8 rounded-2xl shadow-2xl border border-white/20">
          <form onSubmit={handleSubmit} className="space-y-5">
            {isSignup && (
              <div>
                <Label htmlFor="name" className="text-white">Full Name</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  data-testid="admin-name-input"
                  value={formData.name}
                  onChange={handleChange}
                  className="mt-2 h-12 bg-white/10 border-white/20 text-white placeholder:text-white/50"
                  placeholder="Admin Name"
                  required
                />
              </div>
            )}

            <div>
              <Label htmlFor="email" className="text-white">Email Address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                data-testid="admin-email-input"
                value={formData.email}
                onChange={handleChange}
                className="mt-2 h-12 bg-white/10 border-white/20 text-white placeholder:text-white/50"
                placeholder="admin@eventsphere.com"
                required
              />
            </div>

            {isSignup && (
              <div>
                <Label htmlFor="phone" className="text-white">Phone Number</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  data-testid="admin-phone-input"
                  value={formData.phone}
                  onChange={handleChange}
                  className="mt-2 h-12 bg-white/10 border-white/20 text-white placeholder:text-white/50"
                  placeholder="+1 (555) 000-0000"
                  required
                />
              </div>
            )}

            <div>
              <Label htmlFor="password" className="text-white">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                data-testid="admin-password-input"
                value={formData.password}
                onChange={handleChange}
                className="mt-2 h-12 bg-white/10 border-white/20 text-white placeholder:text-white/50"
                placeholder="••••••••"
                required
              />
            </div>

            <Button
              type="submit"
              data-testid="admin-submit-btn"
              disabled={loading}
              className="w-full h-12 bg-orange-500 hover:bg-orange-600 text-white text-lg rounded-full btn-hover-lift"
            >
              {loading ? (isSignup ? 'Creating...' : 'Signing in...') : (isSignup ? 'Create Admin' : 'Sign In')}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => setIsSignup(!isSignup)}
              className="text-blue-200 hover:text-white font-semibold hover:underline"
            >
              {isSignup ? 'Already have an admin account? Sign in' : 'Create admin account'}
            </button>
            <p className="text-blue-200 mt-3">
              <Link to="/login" className="hover:text-white hover:underline">
                User Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;