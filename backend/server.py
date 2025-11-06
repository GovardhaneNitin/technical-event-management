from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# ============ Models ============

class UserSignup(BaseModel):
    email: EmailStr
    password: str
    name: str
    phone: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    phone: str
    role: str = "user"  # user, vendor, admin
    status: str = "active"  # active, inactive
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class VendorCreate(BaseModel):
    email: EmailStr
    password: str
    company_name: str
    contact_person: str
    phone: str

class Vendor(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    company_name: str
    contact_person: str
    phone: str
    role: str = "vendor"
    status: str = "pending"  # pending, active, inactive
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductCreate(BaseModel):
    name: str
    description: str
    price: float
    category: str
    stock: int
    image_url: Optional[str] = None

class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    price: float
    category: str
    stock: int
    vendor_id: str
    vendor_name: str
    status: str = "active"  # active, inactive
    image_url: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CartItemCreate(BaseModel):
    product_id: str
    quantity: int

class CartItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    product_id: str
    quantity: int
    added_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderCreate(BaseModel):
    shipping_address: str
    phone: str
    notes: Optional[str] = None

class OrderItem(BaseModel):
    product_id: str
    product_name: str
    quantity: int
    price: float
    vendor_id: str

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    user_name: str
    user_email: str
    items: List[OrderItem]
    total: float
    status: str = "pending"  # pending, processing, shipped, delivered, completed, cancelled
    shipping_address: str
    phone: str
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductRequestCreate(BaseModel):
    product_name: str
    description: str
    category: str

class ProductRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    user_name: str
    product_name: str
    description: str
    category: str
    status: str = "pending"  # pending, approved, rejected
    admin_response: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ============ Helper Functions ============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

def create_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_admin_user(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

async def get_vendor_user(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "vendor":
        raise HTTPException(status_code=403, detail="Vendor access required")
    return current_user

# ============ Auth Routes ============

@api_router.post("/auth/signup")
async def signup(user_data: UserSignup):
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user_dict = user_data.model_dump()
    hashed_pw = hash_password(user_dict.pop("password"))
    user_obj = User(**user_dict)
    
    doc = user_obj.model_dump()
    doc['password'] = hashed_pw
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.users.insert_one(doc)
    
    token = create_token(user_obj.id, user_obj.email, user_obj.role)
    return {"token": token, "user": user_obj, "message": "Signup successful"}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if user.get("status") == "inactive":
        raise HTTPException(status_code=403, detail="Account is inactive")
    
    token = create_token(user["id"], user["email"], user["role"])
    user_obj = {"id": user["id"], "email": user["email"], "name": user["name"], "role": user["role"]}
    return {"token": token, "user": user_obj, "message": "Login successful"}

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user["user_id"]}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# ============ Admin Routes ============

@api_router.post("/admin/create-admin")
async def create_admin(user_data: UserSignup):
    # Check if any admin exists
    admin_count = await db.users.count_documents({"role": "admin"})
    
    # Check if user exists
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_dict = user_data.model_dump()
    hashed_pw = hash_password(user_dict.pop("password"))
    user_obj = User(**user_dict, role="admin")
    
    doc = user_obj.model_dump()
    doc['password'] = hashed_pw
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.users.insert_one(doc)
    
    token = create_token(user_obj.id, user_obj.email, user_obj.role)
    return {"token": token, "user": user_obj, "message": "Admin created successfully"}

@api_router.get("/admin/users")
async def get_users(current_user: dict = Depends(get_admin_user)):
    users = await db.users.find({"role": "user"}, {"_id": 0, "password": 0}).to_list(1000)
    return users

@api_router.get("/admin/vendors")
async def get_vendors(current_user: dict = Depends(get_admin_user)):
    vendors = await db.users.find({"role": "vendor"}, {"_id": 0, "password": 0}).to_list(1000)
    return vendors

@api_router.post("/admin/vendors")
async def create_vendor(vendor_data: VendorCreate, current_user: dict = Depends(get_admin_user)):
    existing = await db.users.find_one({"email": vendor_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    vendor_dict = vendor_data.model_dump()
    hashed_pw = hash_password(vendor_dict.pop("password"))
    vendor_obj = Vendor(**vendor_dict)
    
    doc = vendor_obj.model_dump()
    doc['password'] = hashed_pw
    doc['name'] = vendor_dict['company_name']
    doc['created_at'] = doc['created_at'].isoformat()
    doc['status'] = 'active'
    
    await db.users.insert_one(doc)
    return {"message": "Vendor created successfully", "vendor": vendor_obj}

@api_router.put("/admin/users/{user_id}/status")
async def update_user_status(user_id: str, status: str, current_user: dict = Depends(get_admin_user)):
    result = await db.users.update_one({"id": user_id}, {"$set": {"status": status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User status updated"}

@api_router.get("/admin/requests")
async def get_requests(current_user: dict = Depends(get_admin_user)):
    requests = await db.product_requests.find({}, {"_id": 0}).to_list(1000)
    return requests

@api_router.put("/admin/requests/{request_id}")
async def update_request(request_id: str, status: str, admin_response: Optional[str] = None, current_user: dict = Depends(get_admin_user)):
    update_data = {"status": status}
    if admin_response:
        update_data["admin_response"] = admin_response
    
    result = await db.product_requests.update_one({"id": request_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Request not found")
    return {"message": "Request updated"}

@api_router.get("/admin/orders")
async def get_all_orders(current_user: dict = Depends(get_admin_user)):
    orders = await db.orders.find({}, {"_id": 0}).to_list(1000)
    return orders

@api_router.get("/admin/stats")
async def get_admin_stats(current_user: dict = Depends(get_admin_user)):
    total_users = await db.users.count_documents({"role": "user"})
    total_vendors = await db.users.count_documents({"role": "vendor"})
    total_products = await db.products.count_documents({"status": "active"})
    total_orders = await db.orders.count_documents({})
    pending_requests = await db.product_requests.count_documents({"status": "pending"})
    
    orders = await db.orders.find({}, {"_id": 0}).to_list(1000)
    total_revenue = sum(order.get("total", 0) for order in orders)
    
    return {
        "total_users": total_users,
        "total_vendors": total_vendors,
        "total_products": total_products,
        "total_orders": total_orders,
        "pending_requests": pending_requests,
        "total_revenue": total_revenue
    }

# ============ Product Routes ============

@api_router.get("/products")
async def get_products(category: Optional[str] = None):
    query = {"status": "active", "stock": {"$gt": 0}}
    if category:
        query["category"] = category
    products = await db.products.find(query, {"_id": 0}).to_list(1000)
    return products

@api_router.get("/products/{product_id}")
async def get_product(product_id: str):
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@api_router.post("/vendor/products")
async def create_product(product_data: ProductCreate, current_user: dict = Depends(get_vendor_user)):
    vendor = await db.users.find_one({"id": current_user["user_id"]})
    
    product_dict = product_data.model_dump()
    product_obj = Product(**product_dict, vendor_id=current_user["user_id"], vendor_name=vendor.get("company_name", vendor.get("name")))
    
    doc = product_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.products.insert_one(doc)
    return {"message": "Product created successfully", "product": product_obj}

@api_router.get("/vendor/products")
async def get_vendor_products(current_user: dict = Depends(get_vendor_user)):
    products = await db.products.find({"vendor_id": current_user["user_id"]}, {"_id": 0}).to_list(1000)
    return products

@api_router.put("/vendor/products/{product_id}")
async def update_product(product_id: str, product_data: ProductCreate, current_user: dict = Depends(get_vendor_user)):
    product = await db.products.find_one({"id": product_id, "vendor_id": current_user["user_id"]})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    update_data = product_data.model_dump()
    result = await db.products.update_one({"id": product_id}, {"$set": update_data})
    return {"message": "Product updated successfully"}

@api_router.delete("/vendor/products/{product_id}")
async def delete_product(product_id: str, current_user: dict = Depends(get_vendor_user)):
    result = await db.products.update_one(
        {"id": product_id, "vendor_id": current_user["user_id"]},
        {"$set": {"status": "inactive"}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted successfully"}

@api_router.get("/vendor/orders")
async def get_vendor_orders(current_user: dict = Depends(get_vendor_user)):
    all_orders = await db.orders.find({}, {"_id": 0}).to_list(1000)
    vendor_orders = []
    for order in all_orders:
        vendor_items = [item for item in order["items"] if item["vendor_id"] == current_user["user_id"]]
        if vendor_items:
            vendor_order = order.copy()
            vendor_order["items"] = vendor_items
            vendor_order["total"] = sum(item["price"] * item["quantity"] for item in vendor_items)
            vendor_orders.append(vendor_order)
    return vendor_orders

@api_router.get("/vendor/stats")
async def get_vendor_stats(current_user: dict = Depends(get_vendor_user)):
    total_products = await db.products.count_documents({"vendor_id": current_user["user_id"], "status": "active"})
    
    all_orders = await db.orders.find({}, {"_id": 0}).to_list(1000)
    total_orders = 0
    total_revenue = 0
    
    for order in all_orders:
        vendor_items = [item for item in order["items"] if item["vendor_id"] == current_user["user_id"]]
        if vendor_items:
            total_orders += 1
            total_revenue += sum(item["price"] * item["quantity"] for item in vendor_items)
    
    return {
        "total_products": total_products,
        "total_orders": total_orders,
        "total_revenue": total_revenue
    }

# ============ Cart Routes ============

@api_router.post("/cart")
async def add_to_cart(item: CartItemCreate, current_user: dict = Depends(get_current_user)):
    product = await db.products.find_one({"id": item.product_id})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    if product["stock"] < item.quantity:
        raise HTTPException(status_code=400, detail="Insufficient stock")
    
    existing = await db.cart.find_one({"user_id": current_user["user_id"], "product_id": item.product_id})
    
    if existing:
        new_quantity = existing["quantity"] + item.quantity
        if product["stock"] < new_quantity:
            raise HTTPException(status_code=400, detail="Insufficient stock")
        await db.cart.update_one(
            {"user_id": current_user["user_id"], "product_id": item.product_id},
            {"$set": {"quantity": new_quantity}}
        )
    else:
        cart_item = CartItem(user_id=current_user["user_id"], product_id=item.product_id, quantity=item.quantity)
        doc = cart_item.model_dump()
        doc['added_at'] = doc['added_at'].isoformat()
        await db.cart.insert_one(doc)
    
    return {"message": "Item added to cart"}

@api_router.get("/cart")
async def get_cart(current_user: dict = Depends(get_current_user)):
    cart_items = await db.cart.find({"user_id": current_user["user_id"]}, {"_id": 0}).to_list(1000)
    
    enriched_items = []
    for item in cart_items:
        product = await db.products.find_one({"id": item["product_id"]}, {"_id": 0})
        if product:
            enriched_items.append({
                **item,
                "product": product
            })
    
    return enriched_items

@api_router.put("/cart/{product_id}")
async def update_cart_item(product_id: str, quantity: int, current_user: dict = Depends(get_current_user)):
    if quantity <= 0:
        await db.cart.delete_one({"user_id": current_user["user_id"], "product_id": product_id})
        return {"message": "Item removed from cart"}
    
    product = await db.products.find_one({"id": product_id})
    if product["stock"] < quantity:
        raise HTTPException(status_code=400, detail="Insufficient stock")
    
    result = await db.cart.update_one(
        {"user_id": current_user["user_id"], "product_id": product_id},
        {"$set": {"quantity": quantity}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Cart item not found")
    return {"message": "Cart updated"}

@api_router.delete("/cart/{product_id}")
async def remove_from_cart(product_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.cart.delete_one({"user_id": current_user["user_id"], "product_id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Cart item not found")
    return {"message": "Item removed from cart"}

@api_router.delete("/cart")
async def clear_cart(current_user: dict = Depends(get_current_user)):
    await db.cart.delete_many({"user_id": current_user["user_id"]})
    return {"message": "Cart cleared"}

# ============ Order Routes ============

@api_router.post("/orders")
async def create_order(order_data: OrderCreate, current_user: dict = Depends(get_current_user)):
    cart_items = await db.cart.find({"user_id": current_user["user_id"]}, {"_id": 0}).to_list(1000)
    
    if not cart_items:
        raise HTTPException(status_code=400, detail="Cart is empty")
    
    order_items = []
    total = 0
    
    for item in cart_items:
        product = await db.products.find_one({"id": item["product_id"]})
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item['product_id']} not found")
        
        if product["stock"] < item["quantity"]:
            raise HTTPException(status_code=400, detail=f"Insufficient stock for {product['name']}")
        
        order_item = OrderItem(
            product_id=product["id"],
            product_name=product["name"],
            quantity=item["quantity"],
            price=product["price"],
            vendor_id=product["vendor_id"]
        )
        order_items.append(order_item)
        total += product["price"] * item["quantity"]
        
        # Update stock
        await db.products.update_one(
            {"id": product["id"]},
            {"$inc": {"stock": -item["quantity"]}}
        )
    
    user = await db.users.find_one({"id": current_user["user_id"]})
    
    order = Order(
        user_id=current_user["user_id"],
        user_name=user["name"],
        user_email=user["email"],
        items=[item.model_dump() for item in order_items],
        total=total,
        shipping_address=order_data.shipping_address,
        phone=order_data.phone,
        notes=order_data.notes
    )
    
    doc = order.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    
    await db.orders.insert_one(doc)
    await db.cart.delete_many({"user_id": current_user["user_id"]})
    
    return {"message": "Order placed successfully", "order": order}

@api_router.get("/orders")
async def get_orders(current_user: dict = Depends(get_current_user)):
    orders = await db.orders.find({"user_id": current_user["user_id"]}, {"_id": 0}).to_list(1000)
    return orders

@api_router.get("/orders/{order_id}")
async def get_order(order_id: str, current_user: dict = Depends(get_current_user)):
    order = await db.orders.find_one({"id": order_id, "user_id": current_user["user_id"]}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@api_router.put("/orders/{order_id}/status")
async def update_order_status(order_id: str, status: str, current_user: dict = Depends(get_current_user)):
    # Vendor or Admin can update
    order = await db.orders.find_one({"id": order_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if current_user["role"] == "vendor":
        # Check if vendor has items in this order
        has_items = any(item["vendor_id"] == current_user["user_id"] for item in order["items"])
        if not has_items:
            raise HTTPException(status_code=403, detail="Not authorized")
    elif current_user["role"] not in ["admin", "vendor"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    result = await db.orders.update_one(
        {"id": order_id},
        {"$set": {"status": status, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    return {"message": "Order status updated"}

# ============ Product Request Routes ============

@api_router.post("/requests")
async def create_request(request_data: ProductRequestCreate, current_user: dict = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user["user_id"]})
    
    request_obj = ProductRequest(
        user_id=current_user["user_id"],
        user_name=user["name"],
        **request_data.model_dump()
    )
    
    doc = request_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.product_requests.insert_one(doc)
    return {"message": "Request submitted successfully", "request": request_obj}

@api_router.get("/requests")
async def get_user_requests(current_user: dict = Depends(get_current_user)):
    requests = await db.product_requests.find({"user_id": current_user["user_id"]}, {"_id": 0}).to_list(1000)
    return requests

@api_router.get("/categories")
async def get_categories():
    return [
        "Venue Decoration",
        "Catering",
        "Audio/Visual Equipment",
        "Furniture",
        "Lighting",
        "Stage Setup",
        "Photography Equipment",
        "Other"
    ]

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()