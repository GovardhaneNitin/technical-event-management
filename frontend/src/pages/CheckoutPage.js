import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar, LogOut, CreditCard } from 'lucide-react';
import { toast } from 'sonner';

const CheckoutPage = ({ user, logout }) => {
  const [formData, setFormData] = useState({
    shipping_address: '',
    phone: user.phone || '',
    notes: ''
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
      const response = await axios.post('/orders', formData);
      toast.success('Order placed successfully!');
      navigate('/user/orders');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to place order');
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
            <Button onClick={logout} variant="ghost" className="text-slate-700">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Checkout</h1>
          <p className="text-lg text-slate-600">Complete your order details</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-8">
          <div className="flex items-center space-x-3 mb-8">
            <div className="p-3 bg-orange-100 rounded-full">
              <CreditCard className="h-6 w-6 text-orange-900" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Order Information</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="shipping_address" className="text-slate-700">Shipping Address *</Label>
              <Textarea
                id="shipping_address"
                name="shipping_address"
                data-testid="checkout-address-input"
                value={formData.shipping_address}
                onChange={handleChange}
                className="mt-2 min-h-24"
                placeholder="Enter your complete shipping address"
                required
              />
            </div>

            <div>
              <Label htmlFor="phone" className="text-slate-700">Contact Phone *</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                data-testid="checkout-phone-input"
                value={formData.phone}
                onChange={handleChange}
                className="mt-2 h-12"
                placeholder="+1 (555) 000-0000"
                required
              />
            </div>

            <div>
              <Label htmlFor="notes" className="text-slate-700">Order Notes (Optional)</Label>
              <Textarea
                id="notes"
                name="notes"
                data-testid="checkout-notes-input"
                value={formData.notes}
                onChange={handleChange}
                className="mt-2"
                placeholder="Any special instructions for your order"
              />
            </div>

            <div className="border-t border-slate-200 pt-6 mt-6">
              <div className="bg-blue-50 p-4 rounded-lg mb-6">
                <p className="text-sm text-slate-700">
                  By placing this order, you agree to our terms of service. Your order will be processed and you'll receive a confirmation email shortly.
                </p>
              </div>

              <div className="flex space-x-4">
                <Link to="/user/cart" className="flex-1">
                  <Button data-testid="back-to-cart-btn" type="button" variant="outline" className="w-full h-12 text-lg">
                    Back to Cart
                  </Button>
                </Link>
                <Button
                  data-testid="place-order-btn"
                  type="submit"
                  disabled={loading}
                  className="flex-1 h-12 bg-orange-500 hover:bg-orange-600 text-white text-lg rounded-full btn-hover-lift"
                >
                  {loading ? 'Placing Order...' : 'Place Order'}
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;