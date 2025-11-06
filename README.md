# Technical Event Management Platform

## 📋 System Summary

A comprehensive web-based event management platform designed to streamline the procurement and management of event-related products and services. The system facilitates seamless interaction between three key stakeholders: **Administrators**, **Vendors**, and **Users**, each with distinct roles and permissions for efficient event planning and resource management.

### Key Features

- **Multi-role Authentication System** (Admin, Vendor, User)
- **Product Catalog Management** with vendor-specific inventories
- **Shopping Cart & Checkout System** with order tracking
- **Request Management** for custom product requirements
- **Real-time Order Status Updates** across all stakeholders
- **Administrative Dashboard** for system oversight
- **Vendor Portal** for inventory and order management
- **User Portal** for browsing, purchasing, and tracking

## 📸 Application Screenshots

### Landing Page & Authentication

![Landing Page](<./images/Screenshot%20(104).png>)
_Clean and professional landing page with role-based authentication options_

### User Portal

![User Dashboard](<./images/Screenshot%20(105).png>)
_Intuitive user dashboard with easy navigation to products, cart, and orders_

### Product Management

![Products Page](<./images/Screenshot%20(106).png>)
_Comprehensive product catalog with category filtering and detailed product information_

### Shopping Experience

![Shopping Cart](<./images/Screenshot%20(107).png>)
_Streamlined shopping cart with real-time updates and quantity management_

### Admin Dashboard

![Admin Panel](<./images/Screenshot%20(108).png>)
_Powerful admin dashboard with system analytics and management tools_

### Order Management

![Order Tracking](<./images/Screenshot%20(109).png>)
_Complete order tracking system with status updates and detailed order information_

## 🏗️ System Architecture

### Tech Stack

**Backend**

- **Framework**: FastAPI (Python)
- **Database**: MongoDB with Motor (Async driver)
- **Authentication**: JWT (JSON Web Tokens) with bcrypt password hashing
- **API Architecture**: RESTful API with role-based access control
- **CORS**: Configured for cross-origin requests

**Frontend**

- **Framework**: React.js
- **UI Library**: Radix UI components with Tailwind CSS
- **Routing**: React Router for SPA navigation
- **HTTP Client**: Axios for API communication
- **State Management**: React hooks and context

**DevOps & Deployment**

- **Containerization**: Ready for Docker deployment
- **Environment Management**: dotenv for configuration
- **Package Management**: pip (Python), npm (JavaScript)

## 👥 Feature Breakdown by Role

### 🔐 Authentication System

- **User Registration/Login**: Email-based authentication with secure password hashing
- **Admin Login**: Separate admin portal with elevated privileges
- **Vendor Management**: Admin-controlled vendor account creation
- **JWT Token Management**: Secure session handling with automatic expiration

### 👤 User Portal Features

1. **Product Browsing**

   - Browse categorized event products
   - Filter by categories (Venue Decoration, Catering, A/V Equipment, etc.)
   - View product details with vendor information

2. **Shopping Cart Management**

   - Add/remove items with quantity selection
   - Real-time stock validation
   - Persistent cart across sessions

3. **Order Processing**

   - Secure checkout with shipping information
   - Order confirmation and tracking
   - Order history with status updates

4. **Request Management**
   - Submit custom product requests
   - Track request status and admin responses
   - Category-based request organization

### 🏪 Vendor Portal Features

1. **Product Management**

   - Add new products with detailed information
   - Update product details, pricing, and stock levels
   - Manage product availability and categories

2. **Order Management**

   - View orders containing vendor products
   - Update order status for vendor-specific items
   - Track sales and revenue

3. **Dashboard Analytics**
   - Total products overview
   - Order statistics
   - Revenue tracking

### 🛡️ Admin Portal Features

1. **User Management**

   - View all registered users
   - Activate/deactivate user accounts
   - Monitor user activity

2. **Vendor Management**

   - Create and manage vendor accounts
   - Approve vendor registrations
   - Monitor vendor performance

3. **Request Management**

   - Review user product requests
   - Approve/reject requests with comments
   - Track request resolution

4. **System Analytics**
   - Comprehensive dashboard with system metrics
   - User, vendor, and product statistics
   - Revenue and order analytics

## 🗄️ Database Schema

### Core Collections

#### Users Collection

```json
{
  "id": "string (UUID)",
  "email": "string (unique)",
  "password": "string (hashed)",
  "name": "string",
  "phone": "string",
  "role": "enum [user, vendor, admin]",
  "status": "enum [active, inactive]",
  "company_name": "string (vendors only)",
  "contact_person": "string (vendors only)",
  "created_at": "datetime"
}
```

#### Products Collection

```json
{
  "id": "string (UUID)",
  "name": "string",
  "description": "string",
  "price": "float",
  "category": "string",
  "stock": "integer",
  "vendor_id": "string (FK)",
  "vendor_name": "string",
  "status": "enum [active, inactive]",
  "image_url": "string (optional)",
  "created_at": "datetime"
}
```

#### Orders Collection

```json
{
  "id": "string (UUID)",
  "user_id": "string (FK)",
  "user_name": "string",
  "user_email": "string",
  "items": [
    {
      "product_id": "string",
      "product_name": "string",
      "quantity": "integer",
      "price": "float",
      "vendor_id": "string"
    }
  ],
  "total": "float",
  "status": "enum [pending, processing, shipped, delivered, completed, cancelled]",
  "shipping_address": "string",
  "phone": "string",
  "notes": "string (optional)",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

#### Cart Collection

```json
{
  "id": "string (UUID)",
  "user_id": "string (FK)",
  "product_id": "string (FK)",
  "quantity": "integer",
  "added_at": "datetime"
}
```

#### Product Requests Collection

```json
{
  "id": "string (UUID)",
  "user_id": "string (FK)",
  "user_name": "string",
  "product_name": "string",
  "description": "string",
  "category": "string",
  "status": "enum [pending, approved, rejected]",
  "admin_response": "string (optional)",
  "created_at": "datetime"
}
```

## 🔌 API Endpoints

### Authentication Endpoints

- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User authentication
- `GET /api/auth/me` - Get current user info

### Admin Endpoints

- `POST /api/admin/create-admin` - Create admin account
- `GET /api/admin/users` - Get all users
- `GET /api/admin/vendors` - Get all vendors
- `POST /api/admin/vendors` - Create vendor account
- `PUT /api/admin/users/{user_id}/status` - Update user status
- `GET /api/admin/requests` - Get all product requests
- `PUT /api/admin/requests/{request_id}` - Update request status
- `GET /api/admin/orders` - Get all orders
- `GET /api/admin/stats` - Get system statistics

### Product Endpoints

- `GET /api/products` - Get all active products (with optional category filter)
- `GET /api/products/{product_id}` - Get specific product
- `GET /api/categories` - Get product categories

### Vendor Endpoints

- `POST /api/vendor/products` - Create new product
- `GET /api/vendor/products` - Get vendor's products
- `PUT /api/vendor/products/{product_id}` - Update product
- `DELETE /api/vendor/products/{product_id}` - Deactivate product
- `GET /api/vendor/orders` - Get vendor's orders
- `GET /api/vendor/stats` - Get vendor statistics

### Cart Endpoints

- `POST /api/cart` - Add item to cart
- `GET /api/cart` - Get user's cart
- `PUT /api/cart/{product_id}` - Update cart item quantity
- `DELETE /api/cart/{product_id}` - Remove item from cart
- `DELETE /api/cart` - Clear entire cart

### Order Endpoints

- `POST /api/orders` - Create new order
- `GET /api/orders` - Get user's orders
- `GET /api/orders/{order_id}` - Get specific order
- `PUT /api/orders/{order_id}/status` - Update order status

### Request Endpoints

- `POST /api/requests` - Create product request
- `GET /api/requests` - Get user's requests

## 🔄 State Transition Rules

### Order Lifecycle

```
pending → processing → shipped → delivered → completed
                   ↘ cancelled (can be cancelled at any stage before shipped)
```

### Product Request Lifecycle

```
pending → approved/rejected (with admin response)
```

### User Account States

```
active ⇄ inactive (admin controlled)
```

### Product States

```
active ⇄ inactive (vendor/admin controlled)
```

## ✅ Validation Rules

### Authentication

- **Email Format**: Valid email address required
- **Password**: Minimum security requirements (handled by bcrypt)
- **Unique Email**: No duplicate emails across the system

### Product Management

- **Stock Validation**: Cannot add more items to cart than available stock
- **Price Validation**: Must be positive numbers
- **Vendor Association**: Products must be associated with valid vendors

### Order Processing

- **Cart Validation**: Cannot place order with empty cart
- **Stock Check**: Final stock validation before order confirmation
- **Automatic Stock Update**: Stock decremented upon order placement

### Access Control

- **Role-based Permissions**: Strict role checking for all operations
- **Resource Ownership**: Users can only access their own data
- **Vendor Isolation**: Vendors can only manage their own products

## 🚀 Implementation Roadmap

### Phase 1: MVP (Minimum Viable Product)

1. **Core Authentication System**

   - User registration and login
   - Admin account creation
   - JWT token management

2. **Basic Product Catalog**

   - Product CRUD operations
   - Simple categorization
   - Basic vendor management

3. **Order Processing**
   - Shopping cart functionality
   - Order creation and tracking
   - Basic status updates

### Phase 2: Enhanced Features

1. **Advanced Admin Panel**

   - User and vendor management
   - Request handling system
   - Analytics dashboard

2. **Vendor Portal**

   - Product management interface
   - Order status updates
   - Vendor analytics

3. **User Experience**
   - Enhanced product browsing
   - Request submission system
   - Order history

### Phase 3: Advanced Features

1. **Notifications System**

   - Email notifications for order updates
   - Admin alerts for new requests
   - Vendor notifications for new orders

2. **Payment Integration**

   - Secure payment processing
   - Multiple payment options
   - Payment history tracking

3. **Advanced Analytics**
   - Detailed reporting
   - Trend analysis
   - Performance metrics

## 🔐 Security Features

### Data Protection

- **Password Hashing**: bcrypt for secure password storage
- **JWT Security**: Token-based authentication with expiration
- **Input Validation**: Pydantic models for request validation
- **SQL Injection Prevention**: MongoDB's inherent protection against injection attacks

### Access Control

- **Role-Based Access Control (RBAC)**: Strict role-based permissions
- **Resource Isolation**: Users can only access authorized resources
- **API Security**: All endpoints protected with appropriate authentication

### Best Practices

- **HTTPS Ready**: Configured for secure connections
- **CORS Configuration**: Properly configured cross-origin policies
- **Environment Variables**: Sensitive data stored in environment variables
- **Audit Trail**: Timestamps on all critical operations

## 🛠️ Setup and Installation

### Prerequisites

- **Python 3.8+** - [Download from python.org](https://www.python.org/downloads/)
- **Node.js 14+** - [Download from nodejs.org](https://nodejs.org/)
- **MongoDB 4.4+** - [Download MongoDB Community Server](https://www.mongodb.com/try/download/community)
- **Git** - [Download from git-scm.com](https://git-scm.com/)

### 📥 Project Setup

#### 1. Clone the Repository

```bash
git clone <repository-url>
cd technical-event-management
```

#### 2. Database Setup (MongoDB)

**Option A: Local MongoDB Installation**

1. Install MongoDB Community Server
2. Start MongoDB service:

   - **Windows**: MongoDB starts automatically as a service
   - **macOS**: `brew services start mongodb/brew/mongodb-community`
   - **Linux**: `sudo systemctl start mongod`

3. Verify MongoDB is running:

```bash
mongo --eval "db.adminCommand('ismaster')"
```

**Option B: MongoDB Atlas (Cloud)**

1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get connection string from "Connect" button
4. Use the connection string in your `.env` file

### 🔧 Backend Setup

#### 1. Navigate to Backend Directory

```bash
cd backend
```

#### 2. Create Virtual Environment (Recommended)

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

#### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

#### 4. Environment Configuration

Create `.env` file in the `backend` directory:

```env
# Database Configuration
MONGO_URL=mongodb://localhost:27017
DB_NAME=event_management

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# CORS Configuration
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000

# Server Configuration (Optional)
HOST=0.0.0.0
PORT=8000
```

**For MongoDB Atlas, use:**

```env
MONGO_URL=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
```

#### 5. Start Backend Server

```bash
# Development mode (with auto-reload)
uvicorn server:app --reload --host 0.0.0.0 --port 8000

# Or simply
python server.py
```

**Backend will be running at:** `http://localhost:8000`
**API Documentation:** `http://localhost:8000/docs` (FastAPI auto-generated docs)

### ⚛️ Frontend Setup

#### 1. Navigate to Frontend Directory

Open a new terminal and navigate to frontend:

```bash
cd frontend
```

#### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

#### 3. Environment Configuration

Create `.env` file in the `frontend` directory:

```env
# Backend API URL
REACT_APP_BACKEND_URL=http://localhost:8000

# Optional: Additional configurations
REACT_APP_NAME="Technical Event Management"
REACT_APP_VERSION="1.0.0"
```

#### 4. Start Frontend Development Server

```bash
npm start
# or
yarn start
```

**Frontend will be running at:** `http://localhost:3000`

## 🚀 How to Run the Project

### Step-by-Step Running Guide

#### 1. **Start MongoDB Service**

```bash
# Ensure MongoDB is running
# Windows: Check Services app for "MongoDB Server"
# macOS: brew services list | grep mongodb
# Linux: sudo systemctl status mongod
```

#### 2. **Start Backend Server**

```bash
# Terminal 1: Navigate to backend directory
cd backend

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Start the server
python server.py
```

✅ **Backend Ready:** You should see:

```
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
```

#### 3. **Start Frontend Application**

```bash
# Terminal 2: Navigate to frontend directory
cd frontend

# Start React development server
npm start
```

✅ **Frontend Ready:** Browser should automatically open `http://localhost:3000`

### 🎯 First Run Setup

#### 1. **Create Admin Account**

- Navigate to `http://localhost:3000/admin-login`
- Click "Create Admin Account" (available only if no admin exists)
- Fill in admin details and create account

#### 2. **Test the System**

1. **Admin Login**: Test admin dashboard access
2. **Create Vendor**: Use admin panel to create vendor accounts
3. **User Signup**: Create regular user accounts
4. **Add Products**: Login as vendor and add some products
5. **Test Shopping**: Login as user and test shopping cart flow

### 🔍 Verification Steps

#### Backend Health Check

```bash
# Test API endpoint
curl http://localhost:8000/api/categories

# Check API documentation
# Open http://localhost:8000/docs in browser
```

#### Frontend Health Check

- Open `http://localhost:3000`
- Should see the landing page
- Navigation should work properly
- No console errors in browser developer tools

### 🐳 Docker Setup (Alternative)

#### 1. Create Docker Compose (Optional)

Create `docker-compose.yml` in project root:

```yaml
version: "3.8"
services:
  mongodb:
    image: mongo:4.4
    container_name: event_mongodb
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db

  backend:
    build: ./backend
    container_name: event_backend
    ports:
      - "8000:8000"
    environment:
      - MONGO_URL=mongodb://mongodb:27017
      - DB_NAME=event_management
    depends_on:
      - mongodb

  frontend:
    build: ./frontend
    container_name: event_frontend
    ports:
      - "3000:3000"
    environment:
      - REACT_APP_BACKEND_URL=http://localhost:8000
    depends_on:
      - backend

volumes:
  mongodb_data:
```

#### 2. Run with Docker

```bash
# Build and run all services
docker-compose up --build

# Run in background
docker-compose up -d
```

### ⚠️ Troubleshooting

#### Common Issues and Solutions

**1. MongoDB Connection Issues**

```bash
# Check if MongoDB is running
# Windows:
net start MongoDB

# macOS:
brew services start mongodb-community

# Linux:
sudo systemctl start mongod
```

**2. Port Already in Use**

```bash
# Check what's using port 8000 or 3000
# Windows:
netstat -an | findstr :8000

# macOS/Linux:
lsof -i :8000

# Kill process using the port
# Windows:
taskkill /PID <process_id> /F

# macOS/Linux:
kill -9 <process_id>
```

**3. Python Virtual Environment Issues**

```bash
# Recreate virtual environment
rm -rf venv  # or rmdir /s venv on Windows
python -m venv venv

# Activate and reinstall
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
```

**4. Node.js Dependencies Issues**

```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

**5. CORS Issues**

- Ensure `CORS_ORIGINS` in backend `.env` includes frontend URL
- Check browser console for CORS errors
- Verify backend is running on expected port

### 📱 Development Workflow

#### Making Changes

**Backend Changes:**

1. Server auto-reloads with `--reload` flag
2. Check `http://localhost:8000/docs` for API changes
3. Test endpoints using the interactive docs

**Frontend Changes:**

1. React app auto-reloads on save
2. Check browser console for errors
3. Use React Developer Tools for debugging

#### Database Management

```bash
# Connect to MongoDB shell
mongo event_management

# View collections
show collections

# Query users
db.users.find().pretty()

# Clear all data (be careful!)
db.dropDatabase()
```

### 🔐 Production Deployment Notes

**Environment Variables for Production:**

```env
# Backend (.env)
MONGO_URL=<production-mongodb-url>
JWT_SECRET=<strong-random-secret>
CORS_ORIGINS=<production-frontend-url>

# Frontend (.env)
REACT_APP_BACKEND_URL=<production-backend-url>
```

**Security Checklist:**

- [ ] Change default JWT secret
- [ ] Use HTTPS in production
- [ ] Secure MongoDB instance
- [ ] Configure proper CORS origins
- [ ] Set up proper logging
- [ ] Enable rate limiting
- [ ] Regular security updates

## 📊 System Metrics

### Performance Targets

- **Response Time**: < 200ms for API calls
- **Concurrent Users**: Support for 100+ simultaneous users
- **Database Operations**: Optimized queries with indexing

### Scalability Considerations

- **Horizontal Scaling**: Stateless API design for easy scaling
- **Database Optimization**: Proper indexing and query optimization
- **Caching Strategy**: Ready for Redis integration for improved performance

## 🧪 Testing Strategy

### Backend Testing

- **Unit Tests**: Individual function testing
- **Integration Tests**: API endpoint testing
- **Security Tests**: Authentication and authorization testing

### Frontend Testing

- **Component Tests**: React component testing
- **E2E Testing**: Full user flow testing
- **Accessibility Testing**: WCAG compliance testing

## 📈 Future Enhancements

1. **Mobile Application**: React Native mobile app
2. **Real-time Features**: WebSocket integration for live updates
3. **Advanced Search**: Elasticsearch integration for better search
4. **Multi-language Support**: Internationalization features
5. **Advanced Analytics**: Machine learning for demand prediction
6. **API Gateway**: Microservices architecture with API gateway

## 📝 License

This project is designed for educational and commercial use. Please ensure compliance with all dependencies' licenses.

## 👨‍💻 Development Team

This technical event management platform demonstrates modern full-stack development practices with a focus on scalability, security, and user experience.

---

_For detailed API documentation, refer to the FastAPI auto-generated docs at `/docs` endpoint when running the server._
