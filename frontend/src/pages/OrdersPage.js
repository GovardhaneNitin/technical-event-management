import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Calendar, Package, LogOut, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'sonner';

const OrdersPage = ({ user, logout }) => {
  const [orders, setOrders] = useState([]);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/orders');
      setOrders(response.data);
    } catch (error) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const toggleOrder = (orderId) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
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
              <Link to="/user/orders" className="text-blue-900 font-semibold">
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
          <h1 className="text-4xl font-bold text-slate-900 mb-2">My Orders</h1>
          <p className="text-lg text-slate-600">Track and manage your orders</p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <Package className="h-16 w-16 text-slate-300 mx-auto mb-4 animate-pulse" />
            <p className="text-slate-600">Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-12 text-center">
            <Package className="h-20 w-20 text-slate-300 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-slate-900 mb-2">No orders yet</h3>
            <p className="text-slate-600 mb-6">Start shopping to place your first order</p>
            <Link to="/user/products">
              <Button data-testid="browse-products-btn" className="bg-orange-500 hover:bg-orange-600 text-white rounded-full">
                Browse Products
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <div key={order.id} data-testid={`order-${order.id}`} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div
                  className="p-6 cursor-pointer hover:bg-slate-50 transition-colors"
                  onClick={() => toggleOrder(order.id)}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-xl font-bold text-slate-900">Order #{order.id.slice(0, 8)}</h3>
                        <span className={`status-badge status-${order.status}`}>{order.status}</span>
                      </div>
                      <p className="text-sm text-slate-600 mb-1">
                        Placed on {new Date(order.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                      <p className="text-sm text-slate-600">{order.items.length} item(s)</p>
                    </div>
                    <div className="text-right flex items-start space-x-4">
                      <div>
                        <p className="text-2xl font-bold text-blue-900">${order.total.toFixed(2)}</p>
                      </div>
                      {expandedOrder === order.id ? (
                        <ChevronUp className="h-6 w-6 text-slate-400" />
                      ) : (
                        <ChevronDown className="h-6 w-6 text-slate-400" />
                      )}
                    </div>
                  </div>
                </div>

                {expandedOrder === order.id && (
                  <div className="border-t border-slate-200 p-6 bg-slate-50">
                    <h4 className="font-bold text-slate-900 mb-4">Order Items</h4>
                    <div className="space-y-3 mb-6">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 bg-white rounded-lg">
                          <div>
                            <p className="font-semibold text-slate-900">{item.product_name}</p>
                            <p className="text-sm text-slate-600">Quantity: {item.quantity}</p>
                          </div>
                          <p className="font-semibold text-slate-900">${(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-slate-200 pt-4">
                      <h4 className="font-bold text-slate-900 mb-3">Shipping Details</h4>
                      <p className="text-sm text-slate-700 mb-2">
                        <span className="font-semibold">Address:</span> {order.shipping_address}
                      </p>
                      <p className="text-sm text-slate-700 mb-2">
                        <span className="font-semibold">Phone:</span> {order.phone}
                      </p>
                      {order.notes && (
                        <p className="text-sm text-slate-700">
                          <span className="font-semibold">Notes:</span> {order.notes}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;