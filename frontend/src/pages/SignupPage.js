import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Calendar, Mail, Lock, User, Phone } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const SignupPage = () => {
  const { signUp } = useAuth();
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

  const validateForm = () => {
    const { email, password } = formData;
    // Basic email regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error('Invalid email format');
      return false;
    }
    // Password strength: at least 6 chars
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);

    try {
      // Passing metadata (name, phone, role) to Supabase
      await signUp(formData.email, formData.password, {
        name: formData.name,
        phone: formData.phone,
        role: 'user' // Default role
      });
      toast.success('Account created successfully! Please check your email to confirm.');
      navigate('/login'); // Or dashboard if auto-confirm is on, but usually Supabase requires email confirm by default
    } catch (error) {
      toast.error(error.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center space-x-2 mb-4">
            <Calendar className="h-10 w-10 text-blue-900" />
            <span className="text-3xl font-bold text-blue-900">EventSphere</span>
          </Link>
          <h1 className="text-3xl font-bold text-slate-900 mt-6">Create Account</h1>
          <p className="text-slate-600 mt-2">Start planning amazing events</p>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label htmlFor="name" className="text-slate-700">Full Name</Label>
              <div className="relative mt-2">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  id="name"
                  name="name"
                  type="text"
                  data-testid="signup-name-input"
                  value={formData.name}
                  onChange={handleChange}
                  className="pl-10 h-12 border-slate-200 focus:border-blue-500"
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="email" className="text-slate-700">Email Address</Label>
              <div className="relative mt-2">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  data-testid="signup-email-input"
                  value={formData.email}
                  onChange={handleChange}
                  className="pl-10 h-12 border-slate-200 focus:border-blue-500"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="phone" className="text-slate-700">Phone Number</Label>
              <div className="relative mt-2">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  data-testid="signup-phone-input"
                  value={formData.phone}
                  onChange={handleChange}
                  className="pl-10 h-12 border-slate-200 focus:border-blue-500"
                  placeholder="+1 (555) 000-0000"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="password" className="text-slate-700">Password</Label>
              <div className="relative mt-2">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  id="password"
                  name="password"
                  type="password"
                  data-testid="signup-password-input"
                  value={formData.password}
                  onChange={handleChange}
                  className="pl-10 h-12 border-slate-200 focus:border-blue-500"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              data-testid="signup-submit-btn"
              disabled={loading}
              className="w-full h-12 bg-orange-500 hover:bg-orange-600 text-white text-lg rounded-full btn-hover-lift"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-slate-600">
              Already have an account?{' '}
              <Link to="/login" className="text-blue-900 font-semibold hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
