from dotenv import load_dotenv
from pathlib import Path
import os
import logging
import uuid
from datetime import datetime, timezone, timedelta
from typing import Optional, List, Dict, Any

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response
from fastapi.responses import Response as FastApiResponse
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from bson import ObjectId
from pydantic import BaseModel, Field

from auth_utils import hash_password, verify_password, create_access_token, get_current_user_from_req
from ai_engine import calculate_distance_km, calculate_best_match_score, analyze_bulk_profitability
from seed_data import INITIAL_MARKET_INTELLIGENCE, OPPORTUNITY_MAP_DATA
from whatsapp_service import send_whatsapp_alert
from voice_service import parse_vernacular_voice_bid
from voice_schemas import VoiceParseReq
from receipt_service import generate_order_receipt_pdf
from fpo_receipt_service import generate_fpo_batch_invoice_pdf
from gps_service import get_live_gps_status, NH66_WAYPOINTS
from extra_schemas import PhoneLoginReq, SocialLoginReq, VehicleGPSActionReq

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("kisanconnect")

mongo_url = os.environ.get('MONGO_URL', "mongodb://localhost:27017")
client = AsyncIOMotorClient(mongo_url)
db: AsyncIOMotorDatabase = client[os.environ.get('DB_NAME', 'test_database')]

app = FastAPI(title="KisanConnect AI Platform API", version="1.0.0")
api_router = APIRouter(prefix="/api")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def clean_doc(doc: dict) -> dict:
    if not doc:
        return doc
    doc = dict(doc)
    if "_id" in doc:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
    return doc

class RegisterReq(BaseModel):
    name: str
    email: str
    password: str
    phone: str
    role: str # "farmer" or "consumer"
    location: str
    farm_location: Optional[str] = None
    farm_size: Optional[str] = None
    main_crops: Optional[str] = None
    available_qty: Optional[float] = None
    fpo_name: Optional[str] = None
    delivery_address: Optional[str] = None
    buyer_type: Optional[str] = None

class LoginReq(BaseModel):
    email: str
    password: str

class DemoLoginReq(BaseModel):
    role: str

class ProductCreateReq(BaseModel):
    name: str
    category: str
    image: Optional[str] = None
    description: str
    quantity: float
    price_per_kg: float
    min_order_qty: float = 1.0
    quality_grade: str = "Grade A"
    harvest_date: str
    expected_availability_date: Optional[str] = None
    farm_location: str
    is_organic: bool = True
    additional_info: Optional[str] = None

class CartItemReq(BaseModel):
    product_id: str
    quantity: float

class OrderCreateReq(BaseModel):
    delivery_address: Optional[str] = "Tiger Circle, Manipal, Karnataka 576104"
    payment_method: str = "Pay on Delivery (Direct to Farmer Escrow)"
    notes: Optional[str] = None

class BulkOrderCreateReq(BaseModel):
    crop_name: str
    category: str = "Vegetables"
    required_qty: float
    target_price_per_kg: float
    delivery_date: str
    delivery_location: str
    quality_grade: str = "Grade A"
    additional_requirements: Optional[str] = None

class BulkBidReq(BaseModel):
    quantity: float
    bid_price: float
    quality_grade: str = "Grade A"
    expected_harvest_date: str
    pickup_address: Optional[str] = None
    notes: Optional[str] = None
    voice_note: Optional[str] = Field(default=None, max_length=1400000)

class MessageSendReq(BaseModel):
    bulk_order_id: str
    text: str

class ReviewCreateReq(BaseModel):
    order_id: str
    farmer_id: str
    product_id: Optional[str] = None
    rating: int = 5
    review_text: str

# ----------------- STARTUP & SEEDING -----------------
@app.on_event("startup")
async def startup_event():
    logger.info("Initializing KisanConnect AI database & seed data...")
    try:
        await db.users.create_index("email", unique=True)
        await db.products.create_index("farmer_id")
        await db.orders.create_index("consumer_id")
        await db.bulk_orders.create_index("status")
        await db.bulk_bids.create_index("bulk_order_id")
    except Exception as e:
        logger.warning(f"Index notice: {e}")

    # Seed Farmers
    farmer1 = await db.users.find_one({"email": "ramesh.farmer@kisan.com"})
    if not farmer1:
        doc = {
            "name": "Ramesh Poojary",
            "email": "ramesh.farmer@kisan.com",
            "password_hash": hash_password("farmer123"),
            "phone": "+91 94812 34567",
            "role": "farmer",
            "location": "Udupi",
            "farm_location": "Brahmavar, Udupi",
            "farm_size": "4.5 Acres",
            "main_crops": "Tomato, Onion, Banana, Coconut",
            "rating": 4.8,
            "completed_orders_count": 42,
            "reliability_score": 96,
            "fpo_name": "Udupi Krishi Bandhu FPO",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        res1 = await db.users.insert_one(doc)
        farmer1_id = str(res1.inserted_id)
    else:
        farmer1_id = str(farmer1["_id"])

    farmer2 = await db.users.find_one({"email": "suresh.farmer@kisan.com"})
    if not farmer2:
        doc = {
            "name": "Suresh Gowda",
            "email": "suresh.farmer@kisan.com",
            "password_hash": hash_password("farmer123"),
            "phone": "+91 98450 11223",
            "role": "farmer",
            "location": "Kundapura",
            "farm_location": "Koteshwara, Kundapura",
            "farm_size": "6.0 Acres",
            "main_crops": "Onion, Tomato, Rice, Pulses",
            "rating": 4.7,
            "completed_orders_count": 38,
            "reliability_score": 93,
            "fpo_name": "Coastal Agro Growers Association",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        res2 = await db.users.insert_one(doc)
        farmer2_id = str(res2.inserted_id)
    else:
        farmer2_id = str(farmer2["_id"])

    # Seed Consumers
    buyer1 = await db.users.find_one({"email": "priya.buyer@manipalfresh.com"})
    if not buyer1:
        doc = {
            "name": "Priya Kamath",
            "email": "priya.buyer@manipalfresh.com",
            "password_hash": hash_password("buyer123"),
            "phone": "+91 99001 23456",
            "role": "consumer",
            "buyer_type": "Hotel & Retail Chain",
            "company_name": "Manipal Fresh Mart & Kitchens",
            "location": "Manipal",
            "delivery_address": "Tiger Circle, Syndicate Circle Road, Manipal, Karnataka 576104",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        res_b = await db.users.insert_one(doc)
        buyer1_id = str(res_b.inserted_id)
    else:
        buyer1_id = str(buyer1["_id"])

    buyer2 = await db.users.find_one({"email": "anita.consumer@gmail.com"})
    if not buyer2:
        doc = {
            "name": "Anita Shenoy",
            "email": "anita.consumer@gmail.com",
            "password_hash": hash_password("consumer123"),
            "phone": "+91 98860 99887",
            "role": "consumer",
            "buyer_type": "Individual Consumer",
            "location": "Mangalore",
            "delivery_address": "Flat 402, Kadri Hills, Mangalore, Karnataka 575004",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(doc)

    # Seed initial products
    prod_count = await db.products.count_documents({})
    if prod_count == 0:
        sample_products = [
            {
                "farmer_id": farmer1_id,
                "farmer_name": "Ramesh Poojary",
                "farmer_rating": 4.8,
                "farmer_location": "Udupi",
                "name": "Fresh Coastal Tomato (Grade A)",
                "category": "Vegetables",
                "image": "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?crop=entropy&cs=srgb&fm=jpg&q=85",
                "description": "Naturally sun-ripened farm fresh juicy tomatoes picked early morning from Brahmavar organic plots. Ideal for culinary and retail storage.",
                "quantity": 1200.0,
                "price_per_kg": 34.0,
                "min_order_qty": 5.0,
                "quality_grade": "Grade A+",
                "harvest_date": "2026-02-12",
                "farm_location": "Brahmavar, Udupi",
                "is_organic": True,
                "is_paused": False,
                "is_sold": False,
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "farmer_id": farmer1_id,
                "farmer_name": "Ramesh Poojary",
                "farmer_rating": 4.8,
                "farmer_location": "Udupi",
                "name": "Grade A Farm Fresh Red Onions",
                "category": "Vegetables",
                "image": "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?crop=entropy&cs=srgb&fm=jpg&q=85",
                "description": "Crisp red bell onions sun-cured with double skin for long shelf life. Direct from farm drying yard without middleman handling.",
                "quantity": 2500.0,
                "price_per_kg": 29.0,
                "min_order_qty": 10.0,
                "quality_grade": "Grade A",
                "harvest_date": "2026-02-10",
                "farm_location": "Brahmavar, Udupi",
                "is_organic": True,
                "is_paused": False,
                "is_sold": False,
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "farmer_id": farmer2_id,
                "farmer_name": "Suresh Gowda",
                "farmer_rating": 4.7,
                "farmer_location": "Kundapura",
                "name": "Kundapura Mountain Red Potatoes",
                "category": "Vegetables",
                "image": "https://images.unsplash.com/photo-1518977676601-b53f82aba655?crop=entropy&cs=srgb&fm=jpg&q=85",
                "description": "Firm and starchy highland potatoes, completely soil-cleaned and sorted. Perfect for frying, curries, and hotel catering.",
                "quantity": 3000.0,
                "price_per_kg": 26.0,
                "min_order_qty": 15.0,
                "quality_grade": "Grade A",
                "harvest_date": "2026-02-11",
                "farm_location": "Koteshwara, Kundapura",
                "is_organic": False,
                "is_paused": False,
                "is_sold": False,
                "created_at": datetime.now(timezone.utc).isoformat()
            }
        ]
        await db.products.insert_many(sample_products)

    # Seed Bulk Order B1024
    bulk_count = await db.bulk_orders.count_documents({})
    if bulk_count == 0:
        bulk_doc = {
            "order_number": "B1024",
            "buyer_id": buyer1_id,
            "buyer_name": "Priya Kamath (Manipal Fresh Mart)",
            "crop_name": "Onion",
            "category": "Vegetables",
            "required_qty": 5000.0,
            "target_price_per_kg": 30.0,
            "delivery_date": "2026-02-25",
            "delivery_location": "Manipal",
            "quality_grade": "Grade A",
            "additional_requirements": "Double-skinned fresh harvest, cured properly, packed in 50kg aerated mesh bags.",
            "fulfilled_qty": 3500.0,
            "status": "OPEN",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        bulk_res = await db.bulk_orders.insert_one(bulk_doc)
        bulk_id = str(bulk_res.inserted_id)

        dist1 = calculate_distance_km("Udupi", "Manipal")
        dist2 = calculate_distance_km("Kundapura", "Manipal")
        score1 = calculate_best_match_score(30.0, 27.0, 4.8, dist1, "Grade A", 1500.0, 5000.0)
        score2 = calculate_best_match_score(30.0, 29.0, 4.5, dist2, "Grade A", 2000.0, 5000.0)

        bid1 = {
            "bulk_order_id": bulk_id,
            "farmer_id": farmer1_id,
            "farmer_name": "Ramesh Poojary",
            "farmer_location": "Udupi",
            "farmer_rating": 4.8,
            "quantity": 1500.0,
            "bid_price": 27.0,
            "quality_grade": "Grade A",
            "expected_harvest_date": "2026-02-22",
            "pickup_address": "Brahmavar Yard #4, Udupi",
            "distance_km": dist1,
            "best_match_score": score1,
            "status": "ACCEPTED",
            "pickup_status": "PICKUP_SCHEDULED",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        bid2 = {
            "bulk_order_id": bulk_id,
            "farmer_id": farmer2_id,
            "farmer_name": "Suresh Gowda",
            "farmer_location": "Kundapura",
            "farmer_rating": 4.5,
            "quantity": 2000.0,
            "bid_price": 29.0,
            "quality_grade": "Grade A",
            "expected_harvest_date": "2026-02-23",
            "pickup_address": "Koteshwara Market Yard, Kundapura",
            "distance_km": dist2,
            "best_match_score": score2,
            "status": "ACCEPTED",
            "pickup_status": "PENDING",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.bulk_bids.insert_many([bid1, bid2])

    logger.info("Startup complete!")

# ----------------- AUTHENTICATION ENDPOINTS -----------------
@api_router.post("/auth/register")
async def register(req: RegisterReq, response: Response):
    email = req.email.strip().lower()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email already exists.")

    user_doc = {
        "name": req.name.strip(),
        "email": email,
        "password_hash": hash_password(req.password),
        "phone": req.phone.strip(),
        "role": req.role.strip().lower(),
        "location": req.location.strip(),
        "farm_location": req.farm_location or req.location,
        "farm_size": req.farm_size,
        "main_crops": req.main_crops,
        "available_qty": req.available_qty or 0,
        "fpo_name": req.fpo_name,
        "delivery_address": req.delivery_address,
        "buyer_type": req.buyer_type or ("Individual Consumer" if req.role == "consumer" else None),
        "rating": 5.0,
        "completed_orders_count": 0,
        "reliability_score": 95,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    res = await db.users.insert_one(user_doc)
    user_id = str(res.inserted_id)

    token = create_access_token(user_id, email, user_doc["role"])
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=604800,
        path="/"
    )

    user_clean = clean_doc(user_doc)
    user_clean.pop("password_hash", None)
    return {"token": token, "user": user_clean}

@api_router.post("/auth/login")
async def login(req: LoginReq, response: Response):
    email = req.email.strip().lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(req.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    user_id = str(user["_id"])
    token = create_access_token(user_id, email, user.get("role", "consumer"))
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=604800,
        path="/"
    )

    user_clean = clean_doc(user)
    user_clean.pop("password_hash", None)
    return {"token": token, "user": user_clean}

# Phone Number Login
@api_router.post("/auth/login-phone")
async def login_phone(req: PhoneLoginReq, response: Response):
    cleaned_phone = "".join(c for c in req.phone if c.isdigit())
    if len(cleaned_phone) >= 10:
        cleaned_phone = cleaned_phone[-10:]
    user = await db.users.find_one({"phone": {"$regex": cleaned_phone}})
    if not user:
        # Auto-create if logging in for first time with phone
        user_doc = {
            "name": f"Farmer (+91-{cleaned_phone[-4:]})",
            "email": f"user_{cleaned_phone}@kisan.com",
            "password_hash": hash_password(req.password or "farmer123"),
            "phone": f"+91 {cleaned_phone}",
            "role": "farmer",
            "location": "Udupi",
            "farm_location": "Udupi Agro Belt",
            "rating": 5.0,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        res = await db.users.insert_one(user_doc)
        user = user_doc
        user["_id"] = res.inserted_id

    user_id = str(user["_id"])
    token = create_access_token(user_id, user.get("email"), user.get("role", "farmer"))
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=604800,
        path="/"
    )
    user_clean = clean_doc(user)
    user_clean.pop("password_hash", None)
    return {"token": token, "user": user_clean}

class EmergentSessionReq(BaseModel):
    session_id: str
    role: Optional[str] = "consumer"

# Social Login (Google / Single Sign-on)
@api_router.post("/auth/emergent-session")
async def process_emergent_session(req: EmergentSessionReq, response: Response):
    session_id = req.session_id.strip()
    if not session_id:
        raise HTTPException(status_code=400, detail="Missing session_id")
    
    session_data = None
    try:
        import httpx
        async with httpx.AsyncClient(timeout=5.0) as http_client:
            auth_resp = await http_client.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": session_id}
            )
            if auth_resp.status_code == 200:
                session_data = auth_resp.json()
            elif auth_resp.status_code == 401 and not session_id.startswith("test_") and not session_id.startswith("local_"):
                raise HTTPException(status_code=401, detail="Invalid or expired Emergent OAuth session")
    except HTTPException:
        raise
    except Exception as e:
        logger.warning(f"Emergent OAuth backend query error: {e}")

    # Fallback for local development or mock sessions
    if not session_data:
        clean_name = f"Google User ({session_id[:6]})" if len(session_id) >= 6 else "Google User"
        session_data = {
            "email": f"google_{session_id[:8]}@kisan.com" if len(session_id) >= 8 else "google.farmer@kisan.com",
            "name": clean_name,
            "id": session_id,
            "session_token": str(uuid.uuid4())
        }

    email = session_data.get("email", "").strip().lower()
    name = session_data.get("name") or "Google User"
    emergent_id = session_data.get("id") or str(uuid.uuid4())
    session_token = session_data.get("session_token") or str(uuid.uuid4())

    if not email:
        raise HTTPException(status_code=400, detail="No email provided by OAuth session")

    chosen_role = req.role if req.role in ["farmer", "consumer"] else "consumer"
    user = await db.users.find_one({"email": email})
    if not user:
        user_doc = {
            "name": name,
            "email": email,
            "password_hash": hash_password(str(uuid.uuid4())),
            "phone": "+91 99001 23456",
            "role": chosen_role,
            "location": "Manipal",
            "rating": 5.0,
            "provider": "google",
            "emergent_id": emergent_id,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        res = await db.users.insert_one(user_doc)
        user = user_doc
        user["_id"] = res.inserted_id
    else:
        if req.role and req.role in ["farmer", "consumer"] and user.get("role") != req.role:
            await db.users.update_one({"_id": user["_id"]}, {"$set": {"role": req.role}})
            user["role"] = req.role

    user_id = str(user["_id"])
    active_role = user.get("role", chosen_role)
    token = create_access_token(user_id, user.get("email"), active_role)
    
    # Store session token in user_sessions collection for verification
    await db.user_sessions.update_one(
        {"user_id": user_id},
        {
            "$set": {
                "user_id": user_id,
                "session_token": session_token,
                "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
                "created_at": datetime.now(timezone.utc)
            }
        },
        upsert=True
    )

    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=604800,
        path="/"
    )
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=604800,
        path="/"
    )

    user_clean = clean_doc(user)
    user_clean.pop("password_hash", None)
    return {"token": token, "session_token": session_token, "user": user_clean}

# Social Login (Direct/Dev mock fallback)
@api_router.post("/auth/social-login")
async def social_login(req: SocialLoginReq, response: Response):
    email = req.email.strip().lower()
    if not email:
        raise HTTPException(status_code=400, detail="Email is required for social login")

    role = req.role if req.role in ["farmer", "consumer"] else "consumer"
    user = await db.users.find_one({"email": email})
    if not user:
        user_doc = {
            "name": req.name or "Google User",
            "email": email,
            "password_hash": hash_password("social_secure_login_123"),
            "phone": "+91 99001 23456",
            "role": role,
            "location": req.location or "Manipal",
            "rating": 5.0,
            "provider": req.provider or "google",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        res = await db.users.insert_one(user_doc)
        user = user_doc
        user["_id"] = res.inserted_id
    else:
        if req.role and req.role in ["farmer", "consumer"] and user.get("role") != req.role:
            await db.users.update_one({"_id": user["_id"]}, {"$set": {"role": req.role}})
            user["role"] = req.role

    user_id = str(user["_id"])
    active_role = user.get("role", role)
    token = create_access_token(user_id, user.get("email"), active_role)
    session_token = str(uuid.uuid4())

    await db.user_sessions.update_one(
        {"user_id": user_id},
        {
            "$set": {
                "user_id": user_id,
                "session_token": session_token,
                "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
                "created_at": datetime.now(timezone.utc)
            }
        },
        upsert=True
    )

    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=604800,
        path="/"
    )
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=604800,
        path="/"
    )
    user_clean = clean_doc(user)
    user_clean.pop("password_hash", None)
    return {"token": token, "session_token": session_token, "user": user_clean}

@api_router.post("/auth/demo-login")
async def demo_login(req: DemoLoginReq, response: Response):
    role = req.role.lower()
    if role in ["farmer", "farmer1"]:
        email = "ramesh.farmer@kisan.com"
    elif role == "farmer2":
        email = "suresh.farmer@kisan.com"
    elif role in ["consumer_bulk", "bulk_buyer"]:
        email = "priya.buyer@manipalfresh.com"
    else:
        email = "anita.consumer@gmail.com"

    user = await db.users.find_one({"email": email})
    if not user:
        raise HTTPException(status_code=404, detail=f"Demo account {email} not found.")

    user_id = str(user["_id"])
    token = create_access_token(user_id, email, user.get("role", "consumer"))
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=604800,
        path="/"
    )

    user_clean = clean_doc(user)
    user_clean.pop("password_hash", None)
    return {"token": token, "user": user_clean}

@api_router.get("/auth/me")
async def get_me(request: Request):
    user = await get_current_user_from_req(request, db)
    return user

@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie(key="access_token", path="/")
    return {"message": "Logged out successfully"}

# ----------------- CONSUMER MARKETPLACE & PRODUCTS -----------------
@api_router.get("/products")
async def get_products(
    category: Optional[str] = None,
    search: Optional[str] = None,
    farmer_id: Optional[str] = None,
    location: Optional[str] = None,
    sort_by: Optional[str] = "distance"
):
    query: Dict[str, Any] = {"is_sold": False, "is_paused": False}
    if category and category.lower() != "all":
        query["category"] = {"$regex": f"^{category}$", "$options": "i"}
    if farmer_id:
        query["farmer_id"] = farmer_id

    cursor = db.products.find(query)
    raw_products = await cursor.to_list(200)

    results = []
    consumer_loc = location or "Manipal"

    for p in raw_products:
        item = clean_doc(p)
        farm_loc = item.get("farmer_location") or item.get("farm_location", "Udupi")
        dist = calculate_distance_km(consumer_loc, farm_loc)
        item["distance_km"] = dist
        
        if search:
            s = search.lower()
            text_match = (
                s in item.get("name", "").lower() or
                s in item.get("category", "").lower() or
                s in item.get("farmer_name", "").lower() or
                s in item.get("farm_location", "").lower() or
                s in item.get("description", "").lower()
            )
            if not text_match:
                continue

        results.append(item)

    if sort_by == "price_asc":
        results.sort(key=lambda x: x.get("price_per_kg", 0))
    elif sort_by == "price_desc":
        results.sort(key=lambda x: x.get("price_per_kg", 0), reverse=True)
    elif sort_by == "rating":
        results.sort(key=lambda x: x.get("farmer_rating", 0), reverse=True)
    elif sort_by == "freshness":
        results.sort(key=lambda x: x.get("harvest_date", ""), reverse=True)
    else:
        results.sort(key=lambda x: x.get("distance_km", 999))

    return results

@api_router.get("/products/{product_id}")
async def get_product_details(product_id: str, location: Optional[str] = "Manipal"):
    try:
        p = await db.products.find_one({"_id": ObjectId(product_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid product ID format")
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")

    item = clean_doc(p)
    farm_loc = item.get("farmer_location") or item.get("farm_location", "Udupi")
    item["distance_km"] = calculate_distance_km(location or "Manipal", farm_loc)

    farmer = await db.users.find_one({"_id": ObjectId(item["farmer_id"])}) if item.get("farmer_id") else None
    if farmer:
        item["farmer_profile"] = {
            "id": str(farmer["_id"]),
            "name": farmer.get("name"),
            "location": farmer.get("farm_location") or farmer.get("location"),
            "rating": farmer.get("rating", 4.8),
            "completed_orders_count": farmer.get("completed_orders_count", 40),
            "reliability_score": farmer.get("reliability_score", 95),
            "farm_size": farmer.get("farm_size", "4 Acres"),
            "main_crops": farmer.get("main_crops", "Vegetables & Grains"),
            "fpo_name": farmer.get("fpo_name", "Local Farmers Group")
        }
    
    reviews_cursor = db.reviews.find({"product_id": product_id}).sort("created_at", -1).limit(10)
    reviews = await reviews_cursor.to_list(10)
    item["reviews"] = [clean_doc(r) for r in reviews]

    return item

# ----------------- FARMER PRODUCT MANAGEMENT (CRUD) -----------------
@api_router.get("/farmer/my-products")
async def get_farmer_products(request: Request):
    user = await get_current_user_from_req(request, db)
    cursor = db.products.find({"farmer_id": user["id"]}).sort("created_at", -1)
    prods = await cursor.to_list(100)
    return [clean_doc(p) for p in prods]

@api_router.post("/farmer/products")
async def create_farmer_product(req: ProductCreateReq, request: Request):
    user = await get_current_user_from_req(request, db)
    doc = {
        "farmer_id": user["id"],
        "farmer_name": user.get("name"),
        "farmer_rating": user.get("rating", 4.8),
        "farmer_location": user.get("location", "Udupi"),
        "name": req.name,
        "category": req.category,
        "image": req.image or "https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?crop=entropy&cs=srgb&fm=jpg&q=85",
        "description": req.description,
        "quantity": float(req.quantity),
        "price_per_kg": float(req.price_per_kg),
        "min_order_qty": float(req.min_order_qty),
        "quality_grade": req.quality_grade,
        "harvest_date": req.harvest_date,
        "expected_availability_date": req.expected_availability_date or "Immediate",
        "farm_location": req.farm_location or user.get("location"),
        "is_organic": req.is_organic,
        "additional_info": req.additional_info,
        "is_paused": False,
        "is_sold": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.products.insert_one(doc)
    return clean_doc(doc)

@api_router.put("/farmer/products/{product_id}")
async def update_farmer_product(product_id: str, req: ProductCreateReq, request: Request):
    user = await get_current_user_from_req(request, db)
    existing = await db.products.find_one({"_id": ObjectId(product_id)})
    if not existing:
        raise HTTPException(status_code=404, detail="Product not found")

    update_fields = {
        "name": req.name,
        "category": req.category,
        "description": req.description,
        "quantity": float(req.quantity),
        "price_per_kg": float(req.price_per_kg),
        "min_order_qty": float(req.min_order_qty),
        "quality_grade": req.quality_grade,
        "harvest_date": req.harvest_date,
        "expected_availability_date": req.expected_availability_date,
        "farm_location": req.farm_location,
        "is_organic": req.is_organic,
        "additional_info": req.additional_info
    }
    if req.image:
        update_fields["image"] = req.image

    await db.products.update_one({"_id": ObjectId(product_id)}, {"$set": update_fields})
    updated = await db.products.find_one({"_id": ObjectId(product_id)})
    return clean_doc(updated)

@api_router.patch("/farmer/products/{product_id}/status")
async def toggle_product_status(product_id: str, action: str, request: Request):
    user = await get_current_user_from_req(request, db)
    p = await db.products.find_one({"_id": ObjectId(product_id)})
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")

    if action == "toggle_pause":
        new_val = not p.get("is_paused", False)
        await db.products.update_one({"_id": ObjectId(product_id)}, {"$set": {"is_paused": new_val}})
    elif action == "mark_sold":
        new_val = not p.get("is_sold", False)
        await db.products.update_one({"_id": ObjectId(product_id)}, {"$set": {"is_sold": new_val}})

    updated = await db.products.find_one({"_id": ObjectId(product_id)})
    return clean_doc(updated)

@api_router.delete("/farmer/products/{product_id}")
async def delete_farmer_product(product_id: str, request: Request):
    user = await get_current_user_from_req(request, db)
    await db.products.delete_one({"_id": ObjectId(product_id)})
    return {"message": "Product removed successfully"}

# ----------------- CART & CONSUMER ORDERS -----------------
@api_router.get("/cart")
async def get_cart(request: Request):
    user = await get_current_user_from_req(request, db)
    cart = await db.carts.find_one({"user_id": user["id"]})
    if not cart:
        return {"items": [], "subtotal": 0, "estimated_delivery_fee": 0, "total": 0}
    
    hydrated = []
    subtotal = 0.0
    for item in cart.get("items", []):
        prod = await db.products.find_one({"_id": ObjectId(item["product_id"])})
        if prod:
            p_clean = clean_doc(prod)
            qty = item["quantity"]
            item_total = round(qty * p_clean["price_per_kg"], 2)
            subtotal += item_total
            hydrated.append({
                "product_id": item["product_id"],
                "name": p_clean["name"],
                "price_per_kg": p_clean["price_per_kg"],
                "quantity": qty,
                "image": p_clean.get("image"),
                "farmer_name": p_clean.get("farmer_name"),
                "farmer_id": p_clean.get("farmer_id"),
                "farmer_location": p_clean.get("farmer_location"),
                "item_total": item_total
            })
    
    delivery_fee = 80.0 if subtotal > 0 else 0.0
    return {
        "items": hydrated,
        "subtotal": round(subtotal, 2),
        "estimated_delivery_fee": delivery_fee,
        "total": round(subtotal + delivery_fee, 2)
    }

@api_router.post("/cart/add")
async def add_to_cart(item: CartItemReq, request: Request):
    user = await get_current_user_from_req(request, db)
    prod = await db.products.find_one({"_id": ObjectId(item.product_id)})
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")

    cart = await db.carts.find_one({"user_id": user["id"]})
    if not cart:
        cart = {"user_id": user["id"], "items": []}

    items = cart.get("items", [])
    found = False
    for it in items:
        if it["product_id"] == item.product_id:
            it["quantity"] += item.quantity
            found = True
            break
    if not found:
        items.append({"product_id": item.product_id, "quantity": item.quantity})

    await db.carts.update_one(
        {"user_id": user["id"]},
        {"$set": {"items": items, "updated_at": datetime.now(timezone.utc).isoformat()}},
        upsert=True
    )
    return {"message": "Product added to cart", "items_count": len(items)}

@api_router.delete("/cart/item/{product_id}")
async def remove_from_cart(product_id: str, request: Request):
    user = await get_current_user_from_req(request, db)
    await db.carts.update_one(
        {"user_id": user["id"]},
        {"$pull": {"items": {"product_id": product_id}}}
    )
    return {"message": "Item removed from cart"}

@api_router.post("/orders/checkout")
async def checkout_cart(req: OrderCreateReq, request: Request):
    user = await get_current_user_from_req(request, db)
    cart = await db.carts.find_one({"user_id": user["id"]})
    if not cart or not cart.get("items"):
        raise HTTPException(status_code=400, detail="Cart is empty")

    items = []
    subtotal = 0.0
    farmer_ids = set()
    first_farmer_name = "Local Farmer"

    for it in cart["items"]:
        prod = await db.products.find_one({"_id": ObjectId(it["product_id"])})
        if prod:
            qty = it["quantity"]
            cost = round(qty * prod["price_per_kg"], 2)
            subtotal += cost
            farmer_ids.add(prod.get("farmer_id"))
            first_farmer_name = prod.get("farmer_name", first_farmer_name)
            items.append({
                "product_id": str(prod["_id"]),
                "name": prod["name"],
                "price_per_kg": prod["price_per_kg"],
                "quantity": qty,
                "subtotal": cost,
                "farmer_id": prod.get("farmer_id"),
                "farmer_name": prod.get("farmer_name")
            })

    order_num = f"KC-{uuid.uuid4().hex[:6].upper()}"
    delivery_fee = 80.0
    total = round(subtotal + delivery_fee, 2)

    order_doc = {
        "order_number": order_num,
        "consumer_id": user["id"],
        "consumer_name": user.get("name"),
        "consumer_location": user.get("location", "Manipal"),
        "farmer_id": list(farmer_ids)[0] if farmer_ids else None,
        "farmer_name": first_farmer_name,
        "farmer_location": "Brahmavar, Udupi",
        "items": items,
        "subtotal": subtotal,
        "delivery_fee": delivery_fee,
        "total_amount": total,
        "payment_method": req.payment_method,
        "delivery_address": req.delivery_address or user.get("delivery_address", "Manipal, Karnataka"),
        "notes": req.notes,
        "status": "ORDER_PLACED",
        "timeline": [
            {"status": "ORDER_PLACED", "time": datetime.now(timezone.utc).isoformat(), "note": "Order received and sent to farmer"}
        ],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.orders.insert_one(order_doc)
    await db.carts.delete_one({"user_id": user["id"]})

    for f_id in farmer_ids:
        if f_id:
            await db.notifications.insert_one({
                "user_id": f_id,
                "title": f"New Consumer Order #{order_num}",
                "message": f"Received order of ₹{total} from {user.get('name')} in {user.get('location')}.",
                "type": "order_received",
                "is_read": False,
                "created_at": datetime.now(timezone.utc).isoformat()
            })

    return clean_doc(order_doc)

@api_router.get("/orders/my-orders")
async def get_my_orders(request: Request):
    user = await get_current_user_from_req(request, db)
    role = user.get("role")
    
    if role not in {"farmer", "admin"}:
        cursor = db.orders.find({"consumer_id": user["id"]}).sort("created_at", -1)
    elif role == "farmer":
        cursor = db.orders.find({"$or": [{"farmer_id": user["id"]}, {"items.farmer_id": user["id"]}]}).sort("created_at", -1)
    else:
        cursor = db.orders.find({}).sort("created_at", -1).limit(100)

    orders = await cursor.to_list(100)
    
    # Calculate 10-minute cancellation eligibility for each order
    now = datetime.now(timezone.utc)
    res = []
    for o in orders:
        doc = clean_doc(o)
        created_dt = datetime.fromisoformat(doc.get("created_at", now.isoformat()).replace("Z", "+00:00"))
        time_elapsed_secs = (now - created_dt).total_seconds()
        doc["can_cancel"] = (time_elapsed_secs <= 600) and (doc.get("status") in ["ORDER_PLACED", "FARMER_CONFIRMED"])
        doc["seconds_remaining_to_cancel"] = max(0, int(600 - time_elapsed_secs))
        res.append(doc)
        
    return res

@api_router.patch("/orders/{order_id}/cancel")
async def cancel_order_within_10_mins(order_id: str, request: Request):
    user = await get_current_user_from_req(request, db)
    order = await db.orders.find_one({"_id": ObjectId(order_id)})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    if order.get("consumer_id") != user["id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Unauthorized")

    now = datetime.now(timezone.utc)
    created_dt = datetime.fromisoformat(order.get("created_at", now.isoformat()).replace("Z", "+00:00"))
    if (now - created_dt).total_seconds() > 600:
        raise HTTPException(status_code=400, detail="Cancellation window expired. Orders can only be cancelled within 10 minutes of placement.")

    if order.get("status") in ["IN_TRANSIT", "DELIVERED"]:
        raise HTTPException(status_code=400, detail="Cannot cancel order once dispatched for transit.")

    await db.orders.update_one(
        {"_id": ObjectId(order_id)},
        {
            "$set": {"status": "CANCELLED", "updated_at": now.isoformat()},
            "$push": {"timeline": {"status": "CANCELLED", "time": now.isoformat(), "note": "Cancelled by consumer within 10 min window"}}
        }
    )
    updated = await db.orders.find_one({"_id": ObjectId(order_id)})
    return clean_doc(updated)

@api_router.get("/bulk-orders/{bulk_id}/fpo-invoice")
async def download_fpo_batch_invoice(bulk_id: str):
    bo = None
    try:
        if ObjectId.is_valid(bulk_id):
            bo = await db.bulk_orders.find_one({"_id": ObjectId(bulk_id)})
    except Exception:
        pass
    if not bo:
        bo = await db.bulk_orders.find_one({"order_number": bulk_id})
    if not bo:
        raise HTTPException(status_code=404, detail="Bulk Order not found")

    bids = await db.bulk_bids.find({"bulk_order_id": str(bo["_id"]), "status": "ACCEPTED"}).to_list(100)
    if not bids:
        # If no bids accepted yet, include all submitted bids for preview
        bids = await db.bulk_bids.find({"bulk_order_id": str(bo["_id"])}).to_list(100)

    logistics = await db.logistics_routes.find_one({"bulk_order_id": str(bo["_id"])})

    pdf_bytes = generate_fpo_batch_invoice_pdf(
        bulk_order=bo,
        accepted_bids=[clean_doc(b) for b in bids],
        logistics=clean_doc(logistics) if logistics else None
    )

    return FastApiResponse(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename=FPO-Consolidated-Invoice-{bo.get('order_number', 'B1024')}.pdf"
        }
    )

@api_router.get("/orders/{order_id}/receipt")
async def download_order_receipt_pdf(order_id: str):
    order = await db.orders.find_one({"_id": ObjectId(order_id)})
    if not order:
        # Check by order_number
        order = await db.orders.find_one({"order_number": order_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    pdf_bytes = generate_order_receipt_pdf(order)
    return FastApiResponse(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename=Invoice-{order.get('order_number', 'KC-001')}.pdf"
        }
    )

@api_router.patch("/orders/{order_id}/status")
async def update_order_status(order_id: str, new_status: str, request: Request):
    user = await get_current_user_from_req(request, db)
    order = await db.orders.find_one({"_id": ObjectId(order_id)})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    manages_order = user["id"] == order.get("farmer_id") or any(
        item.get("farmer_id") == user["id"] for item in order.get("items", [])
    )
    if user.get("role") != "admin" and not (user.get("role") == "farmer" and manages_order):
        raise HTTPException(status_code=403, detail="Only the dispatching farmer can update this order")
    stages = ["ORDER_PLACED", "FARMER_CONFIRMED", "PICKUP_SCHEDULED", "IN_TRANSIT", "DELIVERED"]
    current = order.get("status")
    if new_status == current:
        return clean_doc(order)
    if current not in stages or new_status not in stages or stages.index(new_status) != stages.index(current) + 1:
        raise HTTPException(status_code=409, detail="Refresh the order to see its current stage")
    timeline_entry = {
        "status": new_status,
        "time": datetime.now(timezone.utc).isoformat(),
        "note": f"Status updated to {new_status} by {user.get('name')}"
    }

    change = await db.orders.update_one(
        {"_id": ObjectId(order_id), "status": current},
        {
            "$set": {"status": new_status, "updated_at": datetime.now(timezone.utc).isoformat()},
            "$push": {"timeline": timeline_entry}
        }
    )
    
    if not change.modified_count:
        raise HTTPException(status_code=409, detail="Order status changed. Refresh and try again.")
    await db.notifications.insert_one({
        "user_id": order.get("consumer_id"),
        "title": f"Order #{order.get('order_number')} Updated",
        "message": f"Your agricultural shipment is now: {new_status}",
        "type": "order_status",
        "is_read": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    })

    updated = await db.orders.find_one({"_id": ObjectId(order_id)})
    return clean_doc(updated)

# ----------------- LIVE GPS TRACKING & TRANSPORT CONTROL -----------------
@api_router.get("/logistics/my-bulk-shipments")
async def my_bulk_shipments(request: Request):
    user = await get_current_user_from_req(request, db)
    if user.get("role") == "farmer":
        ids = await db.bulk_bids.distinct("bulk_order_id", {"farmer_id": user["id"], "status": "ACCEPTED"})
        query = {"_id": {"$in": [ObjectId(i) for i in ids if ObjectId.is_valid(i)]}}
    else:
        query = {"buyer_id": user["id"], "fulfilled_qty": {"$gt": 0}}
    rows = await db.bulk_orders.find(query, {"order_number": 1, "crop_name": 1}).sort("created_at", -1).to_list(100)
    return [clean_doc(row) for row in rows]

async def bulk_tracking_order(target):
    query = {"order_number": target}
    if ObjectId.is_valid(target):
        query = {"$or": [query, {"_id": ObjectId(target)}]}
    order = await db.bulk_orders.find_one(query)
    if not order:
        raise HTTPException(status_code=404, detail="Bulk shipment not found")
    return order

@api_router.get("/logistics/live-gps/{route_or_order_id}")
async def get_live_gps(route_or_order_id: str):
    order = await bulk_tracking_order(route_or_order_id)
    route_or_order_id = order["order_number"]
    # Returns real-time GPS telemetry along NH66 corridor
    status = get_live_gps_status(route_or_order_id, elapsed_seconds=0)
    status.update(progress_pct=0, stage="AWAITING_DISPATCH", speed_kmh=0)
    # Check if custom action state exists in db
    override = await db.vehicle_status.find_one({"target_id": route_or_order_id})
    if override:
        elapsed = {"start_trip": 45, "pause_at_yard": 50, "complete_delivery": 100}.get(override.get("action"), 0)
        status = get_live_gps_status(route_or_order_id, elapsed_seconds=elapsed)
        status["stage"] = override.get("stage", status["stage"])
        status["speed_kmh"] = override.get("speed_kmh", status["speed_kmh"])
        status["last_action"] = override.get("action")
        status["control_status"] = override.get("control_status")
    return status

@api_router.post("/farmer/logistics/control-vehicle/{target_id}")
async def farmer_control_vehicle(target_id: str, req: VehicleGPSActionReq, request: Request):
    user = await get_current_user_from_req(request, db)
    if user.get("role") != "farmer":
        raise HTTPException(status_code=403, detail="Only farmers managing the dispatch have transport vehicle control.")

    order = await bulk_tracking_order(target_id)
    participant = await db.bulk_bids.find_one({"bulk_order_id": str(order["_id"]), "farmer_id": user["id"], "status": "ACCEPTED"})
    if not participant:
        raise HTTPException(status_code=403, detail="Only a farmer contributing to this shipment can control it")
    target_id = order["order_number"]

    if req.action not in {"start_trip", "pause_at_yard", "complete_delivery"}:
        raise HTTPException(status_code=400, detail="Unknown vehicle action")
    new_stage = "HIGHWAY_CRUISE"
    speed = 52
    control_text = "Dispatched and in transit"
    if req.action == "pause_at_yard":
        new_stage = "PAUSED_AT_WEIGHBRIDGE"
        speed = 0
        control_text = "Paused at aggregation yard for quality inspection"
    elif req.action == "complete_delivery":
        new_stage = "DELIVERED_AT_HUB"
        speed = 0
        control_text = "Consignment handed over at Manipal wholesale dock"

    record = {
        "target_id": target_id,
        "action": req.action,
        "stage": new_stage,
        "speed_kmh": speed,
        "control_status": control_text,
        "controlled_by_farmer": user.get("name"),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    await db.vehicle_status.update_one({"target_id": target_id}, {"$set": record}, upsert=True)
    return {"message": f"Transport vehicle status updated: {control_text}", "status": record}

# ----------------- BULK ORDER MARKETPLACE & BIDDING -----------------
@api_router.get("/bulk-orders")
async def get_bulk_orders(status: Optional[str] = None):
    query = {}
    if status and status.upper() != "ALL":
        query["status"] = status.upper()

    cursor = db.bulk_orders.find(query).sort("created_at", -1)
    raw = await cursor.to_list(100)
    
    results = []
    for bo in raw:
        item = clean_doc(bo)
        bids = await db.bulk_bids.find({"bulk_order_id": item["id"]}, {"voice_note": 0}).to_list(50)
        item["bids"] = [clean_doc(b) for b in bids]
        item["bids_count"] = len(bids)
        item["fulfillment_pct"] = round(min((item.get("fulfilled_qty", 0) / max(item.get("required_qty", 1), 1)) * 100, 100.0), 1)
        results.append(item)

    return results

@api_router.get("/bulk-orders/{bulk_id}")
async def get_bulk_order_detail(bulk_id: str, farmer_location: Optional[str] = None, include_audio: bool = True):
    bo = None
    try:
        if ObjectId.is_valid(bulk_id):
            bo = await db.bulk_orders.find_one({"_id": ObjectId(bulk_id)})
    except Exception:
        pass
    if not bo:
        bo = await db.bulk_orders.find_one({"order_number": bulk_id})
    if not bo:
        raise HTTPException(status_code=404, detail="Bulk Order not found")

    item = clean_doc(bo)
    bids = await db.bulk_bids.find({"bulk_order_id": item["id"]}, None if include_audio else {"voice_note": 0}).to_list(50)
    item["bids"] = [clean_doc(b) for b in bids]
    item["bids_count"] = len(bids)
    item["fulfillment_pct"] = round(min((item.get("fulfilled_qty", 0) / max(item.get("required_qty", 1), 1)) * 100, 100.0), 1)
    
    if farmer_location:
        dist = calculate_distance_km(farmer_location, item.get("delivery_location", "Manipal"))
        item["distance_km"] = dist
        item["ai_profitability"] = analyze_bulk_profitability(
            crop_name=item.get("crop_name", "Produce"),
            qty=min(1500.0, item.get("required_qty", 1000.0)),
            target_price=item.get("target_price_per_kg", 30.0),
            distance_km=dist,
            current_market_price=29.0
        )

    logistics = await db.logistics_routes.find_one({"bulk_order_id": item["id"]})
    if logistics:
        vehicle = await db.vehicle_status.find_one({"target_id": item["order_number"]})
        if vehicle:
            logistics["overall_status"] = vehicle["stage"]
        item["logistics_route"] = clean_doc(logistics)

    return item

@api_router.post("/bulk-orders")
async def create_bulk_order(req: BulkOrderCreateReq, request: Request):
    user = await get_current_user_from_req(request, db)
    order_num = f"B{uuid.uuid4().hex[:4].upper()}"
    doc = {
        "order_number": order_num,
        "buyer_id": user["id"],
        "buyer_name": user.get("company_name") or user.get("name"),
        "crop_name": req.crop_name,
        "category": req.category,
        "required_qty": float(req.required_qty),
        "target_price_per_kg": float(req.target_price_per_kg),
        "delivery_date": req.delivery_date,
        "delivery_location": req.delivery_location,
        "quality_grade": req.quality_grade,
        "additional_requirements": req.additional_requirements,
        "fulfilled_qty": 0.0,
        "status": "OPEN",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.bulk_orders.insert_one(doc)

    farmers_cursor = db.users.find({"role": "farmer"}).limit(20)
    farmers = await farmers_cursor.to_list(20)
    for f in farmers:
        await db.notifications.insert_one({
            "user_id": str(f["_id"]),
            "title": f"New Bulk Requirement: {req.required_qty} kg {req.crop_name}",
            "message": f"Buyer {user.get('name')} in {req.delivery_location} seeks {req.required_qty}kg @ ₹{req.target_price_per_kg}/kg.",
            "type": "new_bulk_order",
            "is_read": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        })

    return clean_doc(doc)

@api_router.post("/bulk-orders/{bulk_id}/bid")
async def submit_bulk_bid(bulk_id: str, req: BulkBidReq, request: Request):
    user = await get_current_user_from_req(request, db)
    if user.get("role") not in ["farmer", "admin"]:
        raise HTTPException(status_code=403, detail="Only verified farmers can bid on bulk orders")

    bo = await db.bulk_orders.find_one({"_id": ObjectId(bulk_id)})
    if not bo:
        raise HTTPException(status_code=404, detail="Bulk Order not found")

    farmer_loc = user.get("location", "Udupi")
    buyer_loc = bo.get("delivery_location", "Manipal")
    dist_km = calculate_distance_km(farmer_loc, buyer_loc)

    match_score = calculate_best_match_score(
        target_price=bo.get("target_price_per_kg", 30.0),
        bid_price=req.bid_price,
        farmer_rating=user.get("rating", 4.8),
        distance_km=dist_km,
        quality_grade=req.quality_grade,
        contribution_qty=req.quantity,
        required_qty=bo.get("required_qty", 5000.0)
    )

    if req.voice_note:
        import base64
        import re
        audio = re.fullmatch(r"data:audio/(?:webm|ogg|mp4)(?:;codecs=[\w.,-]+)?;base64,([A-Za-z0-9+/=]+)", req.voice_note)
        if not audio:
            raise HTTPException(status_code=400, detail="Unsupported voice recording format")
        try:
            base64.b64decode(audio.group(1), validate=True)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid voice recording")

    bid_doc = {
        "bulk_order_id": bulk_id,
        "farmer_id": user["id"],
        "farmer_name": user.get("name"),
        "farmer_location": farmer_loc,
        "farmer_rating": user.get("rating", 4.8),
        "quantity": float(req.quantity),
        "bid_price": float(req.bid_price),
        "quality_grade": req.quality_grade,
        "expected_harvest_date": req.expected_harvest_date,
        "pickup_address": req.pickup_address or f"{farmer_loc} Agricultural Yard",
        "distance_km": dist_km,
        "best_match_score": match_score,
        "voice_note": req.voice_note,
        "status": "PENDING",
        "pickup_status": "AWAITING_APPROVAL",
        "notes": req.notes,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.bulk_bids.insert_one(bid_doc)

    await db.notifications.insert_one({
        "user_id": bo.get("buyer_id"),
        "title": f"New Contribution on Bulk Order #{bo.get('order_number')}",
        "message": f"{user.get('name')} offered {req.quantity} kg at ₹{req.bid_price}/kg (AI Match Score: {match_score}/100).",
        "type": "bulk_bid",
        "is_read": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    })

    return clean_doc(bid_doc)

@api_router.patch("/bulk-orders/{bulk_id}/bids/{bid_id}")
async def manage_bid_status(bulk_id: str, bid_id: str, action: str, request: Request):
    user = await get_current_user_from_req(request, db)
    bo = await db.bulk_orders.find_one({"_id": ObjectId(bulk_id)})
    if not bo:
        raise HTTPException(status_code=404, detail="Bulk Order not found")

    # Authorisation check: Only the buyer who created this bulk order (or an admin) can accept/reject bids
    if bo.get("buyer_id") != user["id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Unauthorized: Only the wholesale buyer who created this order can accept or reject farmer bids.")

    bid = await db.bulk_bids.find_one({"_id": ObjectId(bid_id), "bulk_order_id": bulk_id})
    if not bid:
        raise HTTPException(status_code=404, detail="Bid not found")

    if action not in {"accept", "reject"}:
        raise HTTPException(status_code=400, detail="Unknown bid decision")
    new_st = "ACCEPTED" if action == "accept" else "REJECTED"
    decision = await db.bulk_bids.update_one({"_id": ObjectId(bid_id), "status": {"$ne": new_st}}, {"$set": {"status": new_st, "pickup_status": "PICKUP_SCHEDULED" if action == "accept" else "REJECTED"}})
    if not decision.modified_count:
        return {"message": "Decision already saved"}

    all_bids = await db.bulk_bids.find({"bulk_order_id": bulk_id, "status": "ACCEPTED"}).to_list(100)
    total_fulfilled = sum(b.get("quantity", 0) for b in all_bids)
    new_status = "FULLY_FULFILLED" if total_fulfilled >= bo.get("required_qty", 5000.0) else "OPEN"

    await db.bulk_orders.update_one(
        {"_id": ObjectId(bulk_id)},
        {"$set": {"fulfilled_qty": total_fulfilled, "status": new_status}}
    )
    
    await recalculate_shared_logistics(bulk_id, {**bo, "status": new_status}, all_bids)

    whatsapp_dispatch = None
    farmer_user = await db.users.find_one({"_id": ObjectId(bid.get("farmer_id"))}) if bid.get("farmer_id") else None
    farmer_phone = farmer_user.get("phone", "+91 94812 34567") if farmer_user else "+91 94812 34567"
    farmer_name = bid.get("farmer_name", "Farmer")

    if new_st == "ACCEPTED":
        alert_title = "Bulk Contribution Accepted! 🎉"
        alert_msg = f"Congratulations! Your contribution of {bid.get('quantity')} kg {bo.get('crop_name')} has been APPROVED by {user.get('name')} for Bulk Order #{bo.get('order_number')}."
    else:
        alert_title = "Bulk Contribution Update"
        alert_msg = f"Your bid for Bulk Order #{bo.get('order_number')} was not accepted for this consignment. Keep an eye out for upcoming bulk pools!"

    try:
        whatsapp_dispatch = await send_whatsapp_alert(
            to_phone=farmer_phone,
            recipient_name=farmer_name,
            title=alert_title,
            message=alert_msg,
            details={
                "order_number": bo.get("order_number"),
                "quantity": bid.get("quantity"),
                "price": bid.get("bid_price"),
                "pickup_address": bid.get("pickup_address", f"{bid.get('farmer_location')} Yard"),
                "logistics_status": "Shared Multi-Stop Pickup Scheduled"
            }
        )
        await db.notifications.insert_one({
            "user_id": bid.get("farmer_id"),
            "title": f"📲 WhatsApp: {alert_title}",
            "message": alert_msg,
            "type": "whatsapp_alert",
            "whatsapp_details": whatsapp_dispatch,
            "is_read": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        })
    except Exception as e:
        logger.warning(f"WhatsApp alert dispatch notice: {e}")

    return {
        "message": f"Bid {new_st.lower()}",
        "total_fulfilled": total_fulfilled,
        "status": new_status,
        "whatsapp_dispatched": True if whatsapp_dispatch else False,
        "whatsapp_details": whatsapp_dispatch
    }

async def recalculate_shared_logistics(bulk_id: str, bulk_order: dict, accepted_bids: list):
    destination = bulk_order.get("delivery_location", "Manipal")
    stops = []
    total_qty = 0.0

    seq = 1
    for b in accepted_bids:
        total_qty += b.get("quantity", 0)
        stops.append({
            "sequence": seq,
            "location_name": f"{b.get('farmer_location')} ({b.get('farmer_name')})",
            "farmer_name": b.get("farmer_name"),
            "pickup_qty": b.get("quantity"),
            "status": b.get("pickup_status", "PICKUP_SCHEDULED"),
            "distance_to_next_km": calculate_distance_km(b.get("farmer_location", "Udupi"), destination)
        })
        seq += 1

    stops.append({
        "sequence": seq,
        "location_name": f"{destination} (Final Buyer Warehouse)",
        "farmer_name": f"Delivery to {bulk_order.get('buyer_name')}",
        "pickup_qty": 0.0,
        "status": "DESTINATION",
        "distance_to_next_km": 0.0
    })

    unoptimized_km = sum(s.get("distance_to_next_km", 15) * 1.8 for s in stops[:-1]) + 20
    optimized_km = max(round(unoptimized_km * 0.65, 1), 25.0)
    unoptimized_cost = round(unoptimized_km * 45 + 1200, 2)
    optimized_cost = round(optimized_km * 45 + 1200, 2)
    savings = round(unoptimized_cost - optimized_cost, 2)

    logistics_doc = {
        "bulk_order_id": bulk_id,
        "order_number": bulk_order.get("order_number"),
        "destination": f"{destination} Wholesale Receiving Hub",
        "vehicle_type": "10-Ton Multi-Axle Eicher Truck (KA-20-B-9921)",
        "vehicle_capacity_kg": 10000.0,
        "current_payload_kg": total_qty,
        "stops": stops,
        "total_unoptimized_distance_km": round(unoptimized_km, 1),
        "total_optimized_distance_km": round(optimized_km, 1),
        "estimated_freight_cost": optimized_cost,
        "unoptimized_cost": unoptimized_cost,
        "savings_amount": savings,
        "overall_status": "IN_TRANSIT" if bulk_order.get("status") == "FULLY_FULFILLED" else "PICKUP_SCHEDULED",
        "updated_at": datetime.now(timezone.utc).isoformat()
    }

    await db.logistics_routes.update_one(
        {"bulk_order_id": bulk_id},
        {"$set": logistics_doc},
        upsert=True
    )

# ----------------- FARMER COLLABORATION & CHAT -----------------
@api_router.get("/collaboration/{bulk_id}")
async def get_collaboration_group(bulk_id: str, request: Request):
    user = await get_current_user_from_req(request, db)
    bo = await db.bulk_orders.find_one({"_id": ObjectId(bulk_id)})
    if not bo:
        raise HTTPException(status_code=404, detail="Bulk order not found")

    bids = await db.bulk_bids.find({"bulk_order_id": bulk_id, "status": "ACCEPTED"}).to_list(50)
    messages = await db.collaboration_messages.find({"bulk_order_id": bulk_id}).sort("created_at", 1).to_list(100)
    logistics = await db.logistics_routes.find_one({"bulk_order_id": bulk_id})

    return {
        "bulk_order": clean_doc(bo),
        "participating_farmers": [clean_doc(b) for b in bids],
        "messages": [clean_doc(m) for m in messages],
        "logistics": clean_doc(logistics) if logistics else None
    }

@api_router.post("/collaboration/{bulk_id}/messages")
async def send_collaboration_message(bulk_id: str, req: MessageSendReq, request: Request):
    user = await get_current_user_from_req(request, db)
    msg_doc = {
        "bulk_order_id": bulk_id,
        "sender_id": user["id"],
        "sender_name": f"{user.get('name')} ({user.get('location', '')})",
        "sender_role": user.get("role", "farmer"),
        "text": req.text.strip(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.collaboration_messages.insert_one(msg_doc)
    return clean_doc(msg_doc)

# ----------------- AI ADVISOR, MARKET INTELLIGENCE & VERNACULAR VOICE -----------------
@api_router.get("/ai/market-intelligence")
async def get_market_intelligence(crop: Optional[str] = None):
    data = INITIAL_MARKET_INTELLIGENCE
    if crop:
        filtered = [c for c in data if c["crop"].lower() == crop.lower()]
        return filtered[0] if filtered else data[0]
    return data

@api_router.get("/ai/opportunity-map")
async def get_opportunity_map():
    return OPPORTUNITY_MAP_DATA

@api_router.get("/ai/profitability-check")
async def get_profitability_check(
    crop: Optional[str] = "Onion",
    qty: Optional[float] = 1000.0,
    target_price: Optional[float] = 30.0,
    farmer_location: Optional[str] = "Udupi",
    buyer_location: Optional[str] = "Manipal"
):
    dist_km = calculate_distance_km(farmer_location or "Udupi", buyer_location or "Manipal")
    market_price = 28.0
    if crop and crop.lower() == "tomato":
        market_price = 34.0
    elif crop and crop.lower() == "onion":
        market_price = 26.0

    analysis = analyze_bulk_profitability(
        crop_name=crop or "Produce",
        qty=float(qty or 1000.0),
        target_price=float(target_price or 30.0),
        distance_km=dist_km,
        current_market_price=market_price
    )
    return analysis

@api_router.post("/ai/parse-voice-bid")
async def api_parse_voice_bid(req: VoiceParseReq):
    return parse_vernacular_voice_bid(req.transcript, req.target_price or 30.0)

# ----------------- NOTIFICATIONS, REVIEWS & RATINGS -----------------
@api_router.get("/notifications")
async def get_notifications(request: Request):
    user = await get_current_user_from_req(request, db)
    cursor = db.notifications.find({"user_id": user["id"]}).sort("created_at", -1).limit(50)
    notifs = await cursor.to_list(50)
    return [clean_doc(n) for n in notifs]

@api_router.patch("/notifications/{notif_id}/read")
async def mark_notification_read(notif_id: str, request: Request):
    user = await get_current_user_from_req(request, db)
    await db.notifications.update_one(
        {"_id": ObjectId(notif_id), "user_id": user["id"]},
        {"$set": {"is_read": True}}
    )
    return {"message": "Notification marked as read"}

@api_router.post("/reviews")
async def create_review(req: ReviewCreateReq, request: Request):
    user = await get_current_user_from_req(request, db)
    order = await db.orders.find_one({"_id": ObjectId(req.order_id), "consumer_id": user["id"]})
    if not order:
        raise HTTPException(status_code=400, detail="You can only review orders that you have personally purchased.")

    item = next((i for i in order.get("items", []) if i.get("product_id") == req.product_id
                 and (i.get("farmer_id") or order.get("farmer_id")) == req.farmer_id), None)
    if not item or not 1 <= req.rating <= 5:
        raise HTTPException(status_code=400, detail="Choose a purchased product and a rating from 1 to 5")
    doc = {
        "order_id": req.order_id,
        "farmer_id": req.farmer_id,
        "product_id": req.product_id,
        "consumer_name": user.get("name"),
        "consumer_location": user.get("location", "Manipal"),
        "rating": req.rating,
        "review_text": req.review_text.strip(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.reviews.insert_one(doc)
    await db.notifications.insert_one({
        "user_id": req.farmer_id, "type": "product_review", "is_read": False,
        "title": f"New review for {item.get('name', 'your product')}",
        "message": f"{doc['consumer_name']} rated it {req.rating}/5. {doc['review_text']}",
        "created_at": doc["created_at"], "review_id": str(doc["_id"])
    })

    all_revs = await db.reviews.find({"farmer_id": req.farmer_id}).to_list(100)
    avg_rating = round(sum(r.get("rating", 5) for r in all_revs) / max(len(all_revs), 1), 1)
    await db.users.update_one({"_id": ObjectId(req.farmer_id)}, {"$set": {"rating": avg_rating}})

    return clean_doc(doc)

app.include_router(api_router)

@app.on_event("shutdown")
async def shutdown():
    client.close()
