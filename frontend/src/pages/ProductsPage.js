import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar, ShoppingCart, Package, Plus, LogOut } from 'lucide-react';
import { toast } from 'sonner';

const ProductsPage = ({ user, logout }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, [selectedCategory]);

  const fetchData = async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        axios.get(`/products${selectedCategory !== 'all' ? `?category=${selectedCategory}` : ''}`),
        axios.get('/categories')
      ]);
      
      setProducts(productsRes.data);
      setCategories(['all', ...categoriesRes.data]);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId) => {
    try {
      await axios.post('/cart', { product_id: productId, quantity: 1 });
      toast.success('Added to cart');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to add to cart');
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
              <Link to="/user/products" className="text-blue-900 font-semibold">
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
              <Button onClick={logout} variant="ghost" className="text-slate-700">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Browse Products</h1>
            <p className="text-lg text-slate-600">Discover event supplies from verified vendors</p>
          </div>
          <div className="w-64">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger data-testid="category-filter-select">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>
                    {cat === 'all' ? 'All Categories' : cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <Package className="h-16 w-16 text-slate-300 mx-auto mb-4 animate-pulse" />
            <p className="text-slate-600">Loading products...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <Package className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600">No products found in this category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map(product => (
              <div key={product.id} data-testid={`product-card-${product.id}`} className="bg-white rounded-xl shadow-sm hover:shadow-xl transition-shadow border border-slate-100 overflow-hidden card-hover">
                <div className="h-48 bg-gradient-to-br from-blue-100 to-orange-100 flex items-center justify-center">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <Package className="h-20 w-20 text-slate-400" />
                  )}
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-slate-900">{product.name}</h3>
                    <span className="text-sm px-3 py-1 bg-blue-100 text-blue-900 rounded-full font-medium">
                      {product.category}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mb-2">by {product.vendor_name}</p>
                  <p className="text-slate-700 mb-4 line-clamp-2">{product.description}</p>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-2xl font-bold text-blue-900">${product.price.toFixed(2)}</p>
                      <p className="text-sm text-slate-600">Stock: {product.stock}</p>
                    </div>
                    <Button
                      data-testid={`add-to-cart-${product.id}-btn`}
                      onClick={() => addToCart(product.id)}
                      className="bg-orange-500 hover:bg-orange-600 text-white rounded-full"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add to Cart
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;