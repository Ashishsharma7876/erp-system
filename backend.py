

from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr, Field
from passlib.context import CryptContext
from jose import jwt, JWTError
from datetime import datetime, timedelta
from bson import ObjectId
from typing import Optional, List
import os
from dotenv import load_dotenv

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("DATABASE_NAME", "erp_db")
JWT_SECRET = os.getenv("JWT_SECRET_KEY")
JWT_ALGORITHM = "HS256"
TOKEN_EXPIRE_MINUTES = 1440  # 24 hours

client = AsyncIOMotorClient(MONGODB_URL)
db = client[DATABASE_NAME]

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def create_token(data: dict) -> str:
    to_encode = data.copy()
    to_encode.update({"exp": datetime.utcnow() + timedelta(minutes=TOKEN_EXPIRE_MINUTES)})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)


async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=401,
        detail="Invalid credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("user_id")
        if not user_id:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise credentials_exception
    user["_id"] = str(user["_id"])
    return user


def require_role(roles: List[str]):
    async def checker(user: dict = Depends(get_current_user)):
        if user.get("role") not in roles:
            raise HTTPException(status_code=403, detail="Access denied")
        return user
    return checker


class UserRegister(BaseModel):
    username: str = Field(..., min_length=3)
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: str
    role: str = "employee"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class EmployeeCreate(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    phone: str
    department: str
    position: str
    salary: float


class AttendanceCreate(BaseModel):
    employee_id: str
    date: str
    status: str


class ProductCreate(BaseModel):
    name: str
    category: str
    price: float = Field(..., gt=0)
    cost: float = Field(..., gt=0)
    quantity: int = Field(..., ge=0)
    reorder_level: int = 10


class TransactionCreate(BaseModel):
    type: str
    category: str
    amount: float = Field(..., gt=0)
    description: str
    payment_method: str = "cash"


class OrderItem(BaseModel):
    product_id: str
    quantity: int
    price: float


class OrderCreate(BaseModel):
    customer_name: str
    customer_email: str
    customer_phone: str
    items: List[OrderItem]


class VendorCreate(BaseModel):
    company_name: str
    contact_person: str
    email: EmailStr
    phone: str
    address: str


class PurchaseItem(BaseModel):
    product_id: str
    quantity: int
    price: float


class PurchaseOrderCreate(BaseModel):
    vendor_id: str
    items: List[PurchaseItem]


class RoleUpdate(BaseModel):
    role: str


class StatusUpdate(BaseModel):
    is_active: bool


app = FastAPI(title="ERP System API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    print("Connected to MongoDB")
    admin = await db.users.find_one({"email": "admin@erp.com"})
    if not admin:
        await db.users.insert_one({
            "username": "admin",
            "email": "admin@erp.com",
            "password": hash_password("admin123"),
            "full_name": "System Admin",
            "role": "admin",
            "is_active": True,
            "created_at": datetime.utcnow()
        })
        print("Default admin created: admin@erp.com / admin123")
    else:
        updates = {}
        if admin.get("role") != "admin":
            updates["role"] = "admin"
        if admin.get("is_active") is not True:
            updates["is_active"] = True
        if updates:
            await db.users.update_one({"_id": admin["_id"]}, {"$set": updates})
            print("Default admin account synchronized")


@app.get("/")
async def root():
    return {"message": " ERP System API is running!", "docs": "/docs"}


@app.get("/api/health")
async def health():
    return {"ok": True}



@app.post("/api/auth/register", tags=["Auth"])
async def register(user: UserRegister):
    existing = await db.users.find_one({"email": user.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user_dict = user.dict()
    user_dict["password"] = hash_password(user.password)
    user_dict["is_active"] = True
    user_dict["created_at"] = datetime.utcnow()

    result = await db.users.insert_one(user_dict)
    return {
        "id": str(result.inserted_id),
        "email": user.email,
        "message": "Registered successfully"
    }


@app.post("/api/auth/login", tags=["Auth"])
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if not user.get("is_active", True):
        raise HTTPException(status_code=403, detail="Account disabled")

    token = create_token({
        "user_id": str(user["_id"]),
        "email": user["email"],
        "role": user["role"]
    })
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(user["_id"]),
            "username": user["username"],
            "email": user["email"],
            "full_name": user["full_name"],
            "role": user["role"]
        }
    }


@app.get("/api/auth/me", tags=["Auth"])
async def get_me(user: dict = Depends(get_current_user)):
    user.pop("password", None)
    return user


@app.get("/api/dashboard/stats", tags=["Dashboard"])
async def get_stats(user: dict = Depends(get_current_user)):
    total_employees = await db.employees.count_documents({})
    total_products = await db.products.count_documents({})
    total_orders = await db.orders.count_documents({})
    total_vendors = await db.vendors.count_documents({})

    income = await db.transactions.aggregate([
        {"$match": {"type": "income"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
    ]).to_list(1)
    total_income = income[0]["total"] if income else 0

    expense = await db.transactions.aggregate([
        {"$match": {"type": "expense"}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
    ]).to_list(1)
    total_expense = expense[0]["total"] if expense else 0

    low_stock = await db.products.count_documents({
        "$expr": {"$lte": ["$quantity", "$reorder_level"]}
    })

    return {
        "total_employees": total_employees,
        "total_products": total_products,
        "total_orders": total_orders,
        "total_vendors": total_vendors,
        "total_income": total_income,
        "total_expense": total_expense,
        "net_profit": total_income - total_expense,
        "low_stock_alerts": low_stock
    }


@app.get("/api/dashboard/sales-chart", tags=["Dashboard"])
async def sales_chart(user: dict = Depends(get_current_user)):
    today = datetime.utcnow()
    labels, data = [], []
    for i in range(6, -1, -1):
        date = today - timedelta(days=i)
        start = datetime(date.year, date.month, date.day)
        end = start + timedelta(days=1)
        count = await db.orders.count_documents({"created_at": {"$gte": start, "$lt": end}})
        labels.append(date.strftime("%b %d"))
        data.append(count)
    return {"labels": labels, "data": data}


@app.get("/api/dashboard/revenue-chart", tags=["Dashboard"])
async def revenue_chart(user: dict = Depends(get_current_user)):
    labels, income_data, expense_data = [], [], []
    for i in range(5, -1, -1):
        date = datetime.utcnow() - timedelta(days=i * 30)
        start = datetime(date.year, date.month, 1)
        end = datetime(date.year + 1, 1, 1) if date.month == 12 else datetime(date.year, date.month + 1, 1)

        inc = await db.transactions.aggregate([
            {"$match": {"type": "income", "created_at": {"$gte": start, "$lt": end}}},
            {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
        ]).to_list(1)
        exp = await db.transactions.aggregate([
            {"$match": {"type": "expense", "created_at": {"$gte": start, "$lt": end}}},
            {"$group": {"_id": None, "total": {"$sum": "$amount"}}}
        ]).to_list(1)

        income_data.append(inc[0]["total"] if inc else 0)
        expense_data.append(exp[0]["total"] if exp else 0)
        labels.append(date.strftime("%b"))

    return {"labels": labels, "income": income_data, "expense": expense_data}


@app.post("/api/hr/employees", tags=["HR"])
async def create_employee(emp: EmployeeCreate, user: dict = Depends(require_role(["admin", "manager"]))):
    emp_dict = emp.dict()
    emp_dict["created_at"] = datetime.utcnow()
    emp_dict["status"] = "active"
    result = await db.employees.insert_one(emp_dict)
    emp_dict["_id"] = str(result.inserted_id)
    return emp_dict


@app.get("/api/hr/employees", tags=["HR"])
async def get_employees(user: dict = Depends(get_current_user)):
    employees = await db.employees.find().to_list(1000)
    for e in employees:
        e["_id"] = str(e["_id"])
    return employees


@app.delete("/api/hr/employees/{emp_id}", tags=["HR"])
async def delete_employee(emp_id: str, user: dict = Depends(require_role(["admin"]))):
    result = await db.employees.delete_one({"_id": ObjectId(emp_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"message": "Deleted"}


@app.post("/api/hr/attendance", tags=["HR"])
async def mark_attendance(att: AttendanceCreate, user: dict = Depends(get_current_user)):
    att_dict = att.dict()
    att_dict["created_at"] = datetime.utcnow()
    result = await db.attendance.insert_one(att_dict)
    att_dict["_id"] = str(result.inserted_id)
    return att_dict


@app.get("/api/hr/attendance", tags=["HR"])
async def get_attendance(user: dict = Depends(get_current_user)):
    records = await db.attendance.find().to_list(1000)
    for r in records:
        r["_id"] = str(r["_id"])
    return records


@app.post("/api/hr/payroll/{emp_id}", tags=["HR"])
async def generate_payroll(emp_id: str, user: dict = Depends(require_role(["admin", "manager"]))):
    emp = await db.employees.find_one({"_id": ObjectId(emp_id)})
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")

    payroll = {
        "employee_id": emp_id,
        "employee_name": f"{emp['first_name']} {emp['last_name']}",
        "base_salary": emp["salary"],
        "deductions": emp["salary"] * 0.1,
        "net_salary": emp["salary"] * 0.9,
        "month": datetime.utcnow().strftime("%Y-%m"),
        "status": "paid",
        "created_at": datetime.utcnow()
    }
    result = await db.payroll.insert_one(payroll)
    payroll["_id"] = str(result.inserted_id)
    return payroll


@app.get("/api/hr/payroll", tags=["HR"])
async def get_payroll(user: dict = Depends(get_current_user)):
    records = await db.payroll.find().to_list(1000)
    for r in records:
        r["_id"] = str(r["_id"])
    return records


@app.post("/api/finance/transactions", tags=["Finance"])
async def create_transaction(t: TransactionCreate, user: dict = Depends(get_current_user)):
    t_dict = t.dict()
    t_dict["created_at"] = datetime.utcnow()
    t_dict["created_by"] = user["_id"]
    result = await db.transactions.insert_one(t_dict)
    t_dict["_id"] = str(result.inserted_id)
    return t_dict


@app.get("/api/finance/transactions", tags=["Finance"])
async def get_transactions(user: dict = Depends(get_current_user)):
    trans = await db.transactions.find().sort("created_at", -1).to_list(1000)
    for t in trans:
        t["_id"] = str(t["_id"])
    return trans


@app.delete("/api/finance/transactions/{tid}", tags=["Finance"])
async def delete_transaction(tid: str, user: dict = Depends(require_role(["admin"]))):
    result = await db.transactions.delete_one({"_id": ObjectId(tid)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"message": "Deleted"}


@app.post("/api/inventory/products", tags=["Inventory"])
async def create_product(p: ProductCreate, user: dict = Depends(require_role(["admin", "manager"]))):
    p_dict = p.dict()
    p_dict["created_at"] = datetime.utcnow()
    result = await db.products.insert_one(p_dict)
    p_dict["_id"] = str(result.inserted_id)
    return p_dict


@app.get("/api/inventory/products", tags=["Inventory"])
async def get_products(user: dict = Depends(get_current_user)):
    products = await db.products.find().to_list(1000)
    for p in products:
        p["_id"] = str(p["_id"])
        p["low_stock"] = p["quantity"] <= p.get("reorder_level", 10)
    return products


@app.delete("/api/inventory/products/{pid}", tags=["Inventory"])
async def delete_product(pid: str, user: dict = Depends(require_role(["admin"]))):
    result = await db.products.delete_one({"_id": ObjectId(pid)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"message": "Deleted"}


@app.get("/api/inventory/alerts", tags=["Inventory"])
async def stock_alerts(user: dict = Depends(get_current_user)):
    products = await db.products.find({
        "$expr": {"$lte": ["$quantity", "$reorder_level"]}
    }).to_list(1000)
    for p in products:
        p["_id"] = str(p["_id"])
    return products


@app.post("/api/sales/orders", tags=["Sales"])
async def create_order(order: OrderCreate, user: dict = Depends(get_current_user)):
    order_dict = order.dict()
    total = sum(item["quantity"] * item["price"] for item in order_dict["items"])
    order_dict["total_amount"] = total
    order_dict["status"] = "confirmed"
    order_dict["created_at"] = datetime.utcnow()
    order_dict["created_by"] = user["_id"]

    for item in order_dict["items"]:
        await db.products.update_one(
            {"_id": ObjectId(item["product_id"])},
            {"$inc": {"quantity": -item["quantity"]}}
        )

    await db.transactions.insert_one({
        "type": "income",
        "category": "sales",
        "amount": total,
        "description": f"Order from {order_dict['customer_name']}",
        "payment_method": "cash",
        "created_at": datetime.utcnow()
    })

    result = await db.orders.insert_one(order_dict)
    order_dict["_id"] = str(result.inserted_id)
    return order_dict


@app.get("/api/sales/orders", tags=["Sales"])
async def get_orders(user: dict = Depends(get_current_user)):
    orders = await db.orders.find().sort("created_at", -1).to_list(1000)
    for o in orders:
        o["_id"] = str(o["_id"])
    return orders


@app.post("/api/purchase/vendors", tags=["Purchase"])
async def create_vendor(v: VendorCreate, user: dict = Depends(require_role(["admin", "manager"]))):
    v_dict = v.dict()
    v_dict["created_at"] = datetime.utcnow()
    result = await db.vendors.insert_one(v_dict)
    v_dict["_id"] = str(result.inserted_id)
    return v_dict


@app.get("/api/purchase/vendors", tags=["Purchase"])
async def get_vendors(user: dict = Depends(get_current_user)):
    vendors = await db.vendors.find().to_list(1000)
    for v in vendors:
        v["_id"] = str(v["_id"])
    return vendors


@app.delete("/api/purchase/vendors/{vid}", tags=["Purchase"])
async def delete_vendor(vid: str, user: dict = Depends(require_role(["admin"]))):
    result = await db.vendors.delete_one({"_id": ObjectId(vid)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"message": "Deleted"}


@app.post("/api/purchase/orders", tags=["Purchase"])
async def create_purchase_order(po: PurchaseOrderCreate, user: dict = Depends(require_role(["admin", "manager"]))):
    po_dict = po.dict()
    total = sum(item["quantity"] * item["price"] for item in po_dict["items"])
    po_dict["total_amount"] = total
    po_dict["status"] = "received"
    po_dict["created_at"] = datetime.utcnow()

    for item in po_dict["items"]:
        await db.products.update_one(
            {"_id": ObjectId(item["product_id"])},
            {"$inc": {"quantity": item["quantity"]}}
        )

    await db.transactions.insert_one({
        "type": "expense",
        "category": "purchase",
        "amount": total,
        "description": "Purchase order",
        "payment_method": "bank_transfer",
        "created_at": datetime.utcnow()
    })

    result = await db.purchase_orders.insert_one(po_dict)
    po_dict["_id"] = str(result.inserted_id)
    return po_dict


@app.get("/api/purchase/orders", tags=["Purchase"])
async def get_purchase_orders(user: dict = Depends(get_current_user)):
    orders = await db.purchase_orders.find().sort("created_at", -1).to_list(1000)
    for o in orders:
        o["_id"] = str(o["_id"])
    return orders


@app.get("/api/admin/users", tags=["Admin"])
async def get_users(user: dict = Depends(require_role(["admin"]))):
    users = await db.users.find({}, {"password": 0}).to_list(1000)
    for u in users:
        u["_id"] = str(u["_id"])
    return users


@app.put("/api/admin/users/{uid}/role", tags=["Admin"])
async def update_role(uid: str, data: RoleUpdate, user: dict = Depends(require_role(["admin"]))):
    result = await db.users.update_one({"_id": ObjectId(uid)}, {"$set": {"role": data.role}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"message": "Role updated"}


@app.put("/api/admin/users/{uid}/status", tags=["Admin"])
async def toggle_status(uid: str, data: StatusUpdate, user: dict = Depends(require_role(["admin"]))):
    result = await db.users.update_one({"_id": ObjectId(uid)}, {"$set": {"is_active": data.is_active}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"message": "Status updated"}


@app.delete("/api/admin/users/{uid}", tags=["Admin"])
async def delete_user(uid: str, user: dict = Depends(require_role(["admin"]))):
    result = await db.users.delete_one({"_id": ObjectId(uid)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"message": "Deleted"}


if __name__ == "__main__":
    import uvicorn
    print("\n" + "=" * 60)
    print(" ERP SYSTEM BACKEND STARTING...")
    print("=" * 60)
    print(" API: http://localhost:8000")
    print(" Docs: http://localhost:8000/docs")
    print(" Default Admin: admin@erp.com / admin123")
    print("=" * 60 + "\n")
    uvicorn.run(app, host="0.0.0.0", port=8000)
