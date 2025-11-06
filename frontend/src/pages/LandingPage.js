import { Link } from 'react-router-dom';
import { ShoppingBag, Users, Package, TrendingUp, Calendar, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Calendar className="h-8 w-8 text-blue-900" />
              <span className="text-2xl font-bold text-blue-900">EventSphere</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/login">
                <Button variant="ghost" data-testid="nav-login-btn" className="text-slate-700 hover:text-blue-900">Login</Button>
              </Link>
              <Link to="/signup">
                <Button data-testid="nav-signup-btn" className="bg-orange-500 hover:bg-orange-600 text-white px-6 rounded-full btn-hover-lift">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center animate-fade-in">
            <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-900 px-4 py-2 rounded-full mb-6">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-medium">Professional Event Management Platform</span>
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-slate-900 mb-6 leading-tight">
              Plan Your Perfect
              <span className="block text-blue-900 mt-2">Event Experience</span>
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 mb-10 max-w-3xl mx-auto leading-relaxed">
              Connect with premium vendors, browse exclusive event supplies, and manage your entire event from one powerful platform.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
              <Link to="/signup">
                <Button data-testid="hero-get-started-btn" size="lg" className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-6 text-lg rounded-full btn-hover-lift">
                  Get Started Free
                </Button>
              </Link>
              <Link to="/admin-login">
                <Button data-testid="hero-admin-portal-btn" size="lg" variant="outline" className="px-8 py-6 text-lg rounded-full border-2 border-slate-300 hover:border-blue-900 btn-hover-lift">
                  Admin Portal
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Everything You Need</h2>
            <p className="text-xl text-slate-600">Comprehensive event management in one place</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={<ShoppingBag className="h-8 w-8" />}
              title="Browse Products"
              description="Explore a wide range of event supplies from verified vendors"
              color="bg-blue-100 text-blue-900"
            />
            <FeatureCard
              icon={<Package className="h-8 w-8" />}
              title="Easy Ordering"
              description="Simple cart and checkout process with real-time order tracking"
              color="bg-orange-100 text-orange-900"
            />
            <FeatureCard
              icon={<Users className="h-8 w-8" />}
              title="Vendor Network"
              description="Connect with professional vendors and manage your inventory"
              color="bg-purple-100 text-purple-900"
            />
            <FeatureCard
              icon={<TrendingUp className="h-8 w-8" />}
              title="Analytics Dashboard"
              description="Track sales, orders, and performance metrics in real-time"
              color="bg-green-100 text-green-900"
            />
            <FeatureCard
              icon={<Calendar className="h-8 w-8" />}
              title="Request Items"
              description="Can't find what you need? Request custom items from vendors"
              color="bg-pink-100 text-pink-900"
            />
            <FeatureCard
              icon={<Sparkles className="h-8 w-8" />}
              title="Seamless Experience"
              description="Intuitive interface designed for event professionals"
              color="bg-indigo-100 text-indigo-900"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-900 to-blue-800">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-6">Ready to Transform Your Events?</h2>
          <p className="text-xl text-blue-100 mb-8">Join thousands of event planners and vendors on EventSphere</p>
          <Link to="/signup">
            <Button data-testid="cta-join-now-btn" size="lg" className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-6 text-lg rounded-full btn-hover-lift">
              Join Now - It's Free
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Calendar className="h-6 w-6" />
            <span className="text-xl font-bold">EventSphere</span>
          </div>
          <p className="text-sm">© 2025 EventSphere. Professional Event Management Platform.</p>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, description, color }) => {
  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-shadow duration-300 border border-slate-100 card-hover">
      <div className={`inline-flex p-3 rounded-xl ${color} mb-4`}>
        {icon}
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
      <p className="text-slate-600 leading-relaxed">{description}</p>
    </div>
  );
};

export default LandingPage;