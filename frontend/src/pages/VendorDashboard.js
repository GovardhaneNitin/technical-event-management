import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar, Package, DollarSign, TrendingUp, Plus, Edit, Trash2, LogOut } from 'lucide-react';
import { toast } from 'sonner';

const VendorDashboard = ({ user, logout }) => {
  const [stats, setStats] = useState({ total_products: 0, total_orders: 0, total_revenue: 0 });
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    image_url: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, productsRes, ordersRes, categoriesRes] = await Promise.all([
        axios.get('/vendor/stats'),
        axios.get('/vendor/products'),
        axios.get('/vendor/orders'),
        axios.get('/categories')
      ]);
      
      setStats(statsRes.data);
      setProducts(productsRes.data);
      setOrders(ordersRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleProductChange = (e) => {
    setProductForm({ ...productForm, [e.target.name]: e.target.value });
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/vendor/products', {
        ...productForm,
        price: parseFloat(productForm.price),
        stock: parseInt(productForm.stock)
      });
      toast.success('Product added successfully');
      setShowAddProduct(false);
      setProductForm({ name: '', description: '', price: '', category: '', stock: '', image_url: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to add product');
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/vendor/products/${editingProduct.id}`, {
        ...productForm,
        price: parseFloat(productForm.price),
        stock: parseInt(productForm.stock)
      });
      toast.success('Product updated successfully');
      setEditingProduct(null);
      setProductForm({ name: '', description: '', price: '', category: '', stock: '', image_url: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update product');
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    
    try {
      await axios.delete(`/vendor/products/${productId}`);
      toast.success('Product deleted successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete product');
    }
  };

  const startEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      stock: product.stock.toString(),
      image_url: product.image_url || ''
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/vendor/dashboard" className="flex items-center space-x-2">
              <Calendar className="h-7 w-7 text-blue-900" />
              <span className="text-xl font-bold text-blue-900">EventSphere Vendor</span>
            </Link>
            <Button data-testid="vendor-logout-btn" onClick={logout} variant="ghost" className="text-slate-700">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Vendor Dashboard</h1>
          <p className="text-lg text-slate-600">Manage your products and orders</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <StatCard icon={<Package className="h-8 w-8" />} label="Total Products" value={stats.total_products} color="bg-blue-100 text-blue-900" />
          <StatCard icon={<TrendingUp className="h-8 w-8" />} label="Total Orders" value={stats.total_orders} color="bg-orange-100 text-orange-900" />
          <StatCard icon={<DollarSign className="h-8 w-8" />} label="Total Revenue" value={`$${stats.total_revenue.toFixed(2)}`} color="bg-green-100 text-green-900" />
        </div>

        {/* Products Section */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-10">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-900">My Products</h2>
            <Dialog open={showAddProduct} onOpenChange={setShowAddProduct}>
              <DialogTrigger asChild>
                <Button data-testid="add-product-btn" className="bg-orange-500 hover:bg-orange-600 text-white rounded-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Product</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddProduct} className="space-y-4">
                  <div>
                    <Label>Product Name</Label>
                    <Input name="name" data-testid="product-name-input" value={productForm.name} onChange={handleProductChange} required />
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea name="description" data-testid="product-description-input" value={productForm.description} onChange={handleProductChange} required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Price ($)</Label>
                      <Input name="price" data-testid="product-price-input" type="number" step="0.01" value={productForm.price} onChange={handleProductChange} required />
                    </div>
                    <div>
                      <Label>Stock</Label>
                      <Input name="stock" data-testid="product-stock-input" type="number" value={productForm.stock} onChange={handleProductChange} required />
                    </div>
                  </div>
                  <div>
                    <Label>Category</Label>
                    <Select value={productForm.category} onValueChange={(value) => setProductForm({ ...productForm, category: value })}>
                      <SelectTrigger data-testid="product-category-select">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Image URL (optional)</Label>
                    <Input name="image_url" data-testid="product-image-input" value={productForm.image_url} onChange={handleProductChange} />
                  </div>
                  <Button data-testid="product-submit-btn" type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white">Add Product</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-4">
            {products.map(product => (
              <div key={product.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                <div className="flex-1">
                  <h3 className="font-bold text-slate-900">{product.name}</h3>
                  <p className="text-sm text-slate-600">{product.category} • Stock: {product.stock}</p>
                </div>
                <div className="flex items-center space-x-4">
                  <p className="font-semibold text-slate-900">${product.price}</p>
                  <span className={`status-badge status-${product.status}`}>{product.status}</span>
                  <Button data-testid={`edit-product-${product.id}-btn`} onClick={() => startEditProduct(product)} variant="outline" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button data-testid={`delete-product-${product.id}-btn`} onClick={() => handleDeleteProduct(product.id)} variant="outline" size="sm" className="text-red-600 hover:bg-red-50">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Edit Product Dialog */}
        <Dialog open={!!editingProduct} onOpenChange={() => setEditingProduct(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Product</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdateProduct} className="space-y-4">
              <div>
                <Label>Product Name</Label>
                <Input name="name" value={productForm.name} onChange={handleProductChange} required />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea name="description" value={productForm.description} onChange={handleProductChange} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Price ($)</Label>
                  <Input name="price" type="number" step="0.01" value={productForm.price} onChange={handleProductChange} required />
                </div>
                <div>
                  <Label>Stock</Label>
                  <Input name="stock" type="number" value={productForm.stock} onChange={handleProductChange} required />
                </div>
              </div>
              <div>
                <Label>Category</Label>
                <Select value={productForm.category} onValueChange={(value) => setProductForm({ ...productForm, category: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Image URL (optional)</Label>
                <Input name="image_url" value={productForm.image_url} onChange={handleProductChange} />
              </div>
              <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white">Update Product</Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Recent Orders */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Recent Orders</h2>
          <div className="space-y-4">
            {orders.slice(0, 10).map(order => (
              <div key={order.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-lg">
                <div>
                  <p className="font-semibold text-slate-900">Order #{order.id.slice(0, 8)}</p>
                  <p className="text-sm text-slate-600">{order.user_name} • {new Date(order.created_at).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-900">${order.total.toFixed(2)}</p>
                  <span className={`status-badge status-${order.status}`}>{order.status}</span>
                </div>
              </div>
            ))}
          </div>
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

export default VendorDashboard;