import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar, ShoppingCart, Trash2, Plus, Minus, LogOut, Package } from 'lucide-react';
import { toast } from 'sonner';

const CartPage = ({ user, logout }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const response = await axios.get('/cart');
      setCartItems(response.data);
    } catch (error) {
      toast.error('Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    
    try {
      await axios.put(`/cart/${productId}?quantity=${newQuantity}`);
      fetchCart();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update cart');
    }
  };

  const removeItem = async (productId) => {
    try {
      await axios.delete(`/cart/${productId}`);
      toast.success('Item removed from cart');
      fetchCart();
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  const total = cartItems.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);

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
              <Link to="/user/request" className="text-slate-700 hover:text-blue-900 font-medium">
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
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Shopping Cart</h1>
          <p className="text-lg text-slate-600">Review your items before checkout</p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <ShoppingCart className="h-16 w-16 text-slate-300 mx-auto mb-4 animate-pulse" />
            <p className="text-slate-600">Loading cart...</p>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-12 text-center">
            <ShoppingCart className="h-20 w-20 text-slate-300 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Your cart is empty</h3>
            <p className="text-slate-600 mb-6">Start adding items to your cart</p>
            <Link to="/user/products">
              <Button data-testid="browse-products-btn" className="bg-orange-500 hover:bg-orange-600 text-white rounded-full">
                Browse Products
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map(item => (
                <div key={item.product_id} data-testid={`cart-item-${item.product_id}`} className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      {item.product.image_url ? (
                        <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <Package className="h-10 w-10 text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-slate-900 mb-1">{item.product.name}</h3>
                      <p className="text-sm text-slate-600 mb-2">{item.product.vendor_name}</p>
                      <p className="text-lg font-semibold text-blue-900">${item.product.price.toFixed(2)}</p>
                    </div>
                    <div className="flex flex-col items-end space-y-3">
                      <Button
                        data-testid={`remove-item-${item.product_id}-btn`}
                        onClick={() => removeItem(item.product_id)}
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <div className="flex items-center space-x-2">
                        <Button
                          data-testid={`decrease-qty-${item.product_id}-btn`}
                          onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                          variant="outline"
                          size="sm"
                          className="h-8 w-8 p-0"
                          disabled={item.quantity <= 1}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span data-testid={`item-quantity-${item.product_id}`} className="w-12 text-center font-semibold">{item.quantity}</span>
                        <Button
                          data-testid={`increase-qty-${item.product_id}-btn`}
                          onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                          variant="outline"
                          size="sm"
                          className="h-8 w-8 p-0"
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 sticky top-24">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Order Summary</h2>
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span data-testid="cart-subtotal">${total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Items</span>
                    <span data-testid="cart-item-count">{cartItems.reduce((sum, item) => sum + item.quantity, 0)}</span>
                  </div>
                  <div className="border-t border-slate-200 pt-3 mt-3">
                    <div className="flex justify-between text-lg font-bold text-slate-900">
                      <span>Total</span>
                      <span data-testid="cart-total">${total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <Button
                  data-testid="proceed-to-checkout-btn"
                  onClick={() => navigate('/user/checkout')}
                  className="w-full h-12 bg-orange-500 hover:bg-orange-600 text-white text-lg rounded-full btn-hover-lift"
                >
                  Proceed to Checkout
                </Button>
                <Link to="/user/products">
                  <Button data-testid="continue-shopping-btn" variant="outline" className="w-full mt-3">
                    Continue Shopping
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;