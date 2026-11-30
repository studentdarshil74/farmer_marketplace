"""Backend API regression tests for KisanConnect AI marketplace (Farmer/Consumer focus).

Covers:
- Auth: register + login round-trip, demo-login for farmer/consumer, /auth/me
- Products: list, detail, search filter
- Farmer product CRUD
- Cart & orders (consumer flow) + status lifecycle
- Bulk orders: list, create (consumer), bid (farmer), accept/reject (buyer)
- AI: market intelligence, opportunity map, profitability (pros/cons)
- Collaboration (mutual shared details)
"""
import os
import time
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://agri-marketplace-241.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

CREDS = {
    "farmer": ("ramesh.farmer@kisan.com", "farmer123"),
    "farmer2": ("suresh.farmer@kisan.com", "farmer123"),
    "buyer": ("priya.buyer@manipalfresh.com", "buyer123"),
    "consumer": ("anita.consumer@gmail.com", "consumer123"),
}


def login(email, password):
    r = requests.post(f"{API}/auth/login", json={"email": email, "password": password}, timeout=30)
    assert r.status_code == 200, f"login failed {email}: {r.status_code} {r.text}"
    return r.json()["token"]


def h(token):
    return {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}


# ---- Auth ----
class TestAuth:
    def test_login_all_seeded(self):
        for role, (e, p) in CREDS.items():
            tok = login(e, p)
            assert tok and isinstance(tok, str)

    def test_login_invalid(self):
        r = requests.post(f"{API}/auth/login", json={"email": "x@x.com", "password": "wrong"})
        assert r.status_code in (400, 401, 404)

    def test_demo_login_farmer_and_consumer_only(self):
        for role in ["farmer", "farmer2", "consumer", "consumer_bulk"]:
            r = requests.post(f"{API}/auth/demo-login", json={"role": role})
            assert r.status_code == 200, f"demo-login {role} failed: {r.text}"
            data = r.json()
            assert "token" in data and "user" in data
            assert data["user"]["role"] in ("farmer", "consumer")

    def test_auth_me(self):
        tok = login(*CREDS["consumer"])
        r = requests.get(f"{API}/auth/me", headers=h(tok))
        assert r.status_code == 200
        assert r.json()["email"] == CREDS["consumer"][0]

    def test_register_then_login_round_trip(self):
        # Register a NEW custom user and then verify login works with same creds
        unique_id = uuid.uuid4().hex[:8]
        email = f"TEST_{unique_id}@example.com"
        password = f"pass_{unique_id}!"
        payload = {
            "name": f"Test User {unique_id}",
            "email": email,
            "password": password,
            "phone": "+91 90000 00000",
            "role": "consumer",
            "location": "Manipal",
        }
        r = requests.post(f"{API}/auth/register", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "token" in data and "user" in data
        assert data["user"]["email"] == email.lower()

        # Duplicate registration should be rejected
        r2 = requests.post(f"{API}/auth/register", json=payload)
        assert r2.status_code == 400

        # Login with those exact custom credentials
        r3 = requests.post(f"{API}/auth/login", json={"email": email, "password": password})
        assert r3.status_code == 200, r3.text
        assert r3.json()["user"]["email"] == email.lower()


# ---- Products (list, detail, search) ----
class TestProducts:
    def test_list_products(self):
        r = requests.get(f"{API}/products")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) > 0

    def test_product_detail(self):
        products = requests.get(f"{API}/products").json()
        pid = products[0]["id"]
        r2 = requests.get(f"{API}/products/{pid}")
        assert r2.status_code == 200
        assert r2.json()["id"] == pid

    def test_search_products_filter(self):
        # Search bar for "Onion" - should return only onion-matching products
        r = requests.get(f"{API}/products", params={"search": "Onion"})
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        # At least one and every returned product references "onion" somewhere
        assert len(data) >= 1
        for p in data:
            hay = (p.get("name", "") + p.get("description", "") + p.get("category", "")).lower()
            assert "onion" in hay


# ---- Farmer CRUD ----
class TestFarmerCRUD:
    def test_farmer_products_crud(self):
        tok = login(*CREDS["farmer"])
        r = requests.get(f"{API}/farmer/my-products", headers=h(tok))
        assert r.status_code == 200
        payload = {
            "name": "TEST_Tomato",
            "category": "Vegetables",
            "quantity": 100,
            "price_per_kg": 30,
            "harvest_date": "2026-02-15",
            "farm_location": "Udupi",
            "description": "Fresh test tomatoes",
            "image": "https://picsum.photos/200",
        }
        c = requests.post(f"{API}/farmer/products", headers=h(tok), json=payload)
        assert c.status_code in (200, 201), c.text
        pid = c.json().get("id")
        assert pid
        u = requests.put(f"{API}/farmer/products/{pid}", headers=h(tok), json={**payload, "price_per_kg": 35})
        assert u.status_code == 200
        assert u.json()["price_per_kg"] == 35
        d = requests.delete(f"{API}/farmer/products/{pid}", headers=h(tok))
        assert d.status_code in (200, 204)


# ---- Cart & Orders ----
class TestCartAndOrders:
    def test_cart_add_checkout(self):
        tok = login(*CREDS["consumer"])
        products = requests.get(f"{API}/products").json()
        pid = products[0]["id"]
        r = requests.post(f"{API}/cart/add", headers=h(tok), json={"product_id": pid, "quantity": 2})
        assert r.status_code == 200, r.text
        c = requests.get(f"{API}/cart", headers=h(tok))
        assert c.status_code == 200
        chk = requests.post(f"{API}/orders/checkout", headers=h(tok),
                            json={"delivery_address": "Manipal Test 576104"})
        assert chk.status_code in (200, 201), chk.text
        mo = requests.get(f"{API}/orders/my-orders", headers=h(tok))
        assert mo.status_code == 200
        assert len(mo.json()) >= 1


# ---- Bulk Orders (consumer raises + farmer bids + buyer accepts/rejects) ----
class TestBulkOrders:
    def test_list_bulk(self):
        r = requests.get(f"{API}/bulk-orders")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_bulk_detail_with_ai_profitability(self):
        bulks = requests.get(f"{API}/bulk-orders").json()
        assert bulks
        bid_id = bulks[0]["id"]
        d = requests.get(f"{API}/bulk-orders/{bid_id}", params={"farmer_location": "Udupi"})
        assert d.status_code == 200
        detail = d.json()
        assert "ai_profitability" in detail
        ai = detail["ai_profitability"]
        assert "pros" in ai and "cons" in ai
        assert isinstance(ai["pros"], list) and len(ai["pros"]) >= 1
        assert "recommendation" in ai

    def test_consumer_creates_bulk_order(self):
        tok = login(*CREDS["buyer"])
        payload = {
            "crop_name": "TEST_Tomato",
            "category": "Vegetables",
            "required_qty": 500,
            "target_price_per_kg": 32,
            "delivery_date": "2026-03-15",
            "delivery_location": "Manipal",
            "quality_grade": "Grade A",
            "additional_requirements": "Ripe & sorted",
        }
        r = requests.post(f"{API}/bulk-orders", headers=h(tok), json=payload)
        assert r.status_code in (200, 201), r.text
        bo = r.json()
        assert bo["crop_name"] == "TEST_Tomato"
        assert bo["required_qty"] == 500
        # Verify persisted
        bulks = requests.get(f"{API}/bulk-orders").json()
        assert any(b["id"] == bo["id"] for b in bulks)

    def test_farmer_bid_and_buyer_accept_reject(self):
        # 1. Buyer creates a fresh bulk order
        btok = login(*CREDS["buyer"])
        bo_payload = {
            "crop_name": "TEST_Onion",
            "required_qty": 800,
            "target_price_per_kg": 30,
            "delivery_date": "2026-03-20",
            "delivery_location": "Manipal",
        }
        bo_res = requests.post(f"{API}/bulk-orders", headers=h(btok), json=bo_payload)
        assert bo_res.status_code in (200, 201), bo_res.text
        bulk_id = bo_res.json()["id"]

        # 2. Farmer submits a bid
        ftok = login(*CREDS["farmer"])
        bid_payload = {"quantity": 300, "bid_price": 29, "expected_harvest_date": "2026-03-15", "quality_grade": "A"}
        bid_res = requests.post(f"{API}/bulk-orders/{bulk_id}/bid", headers=h(ftok), json=bid_payload)
        assert bid_res.status_code in (200, 201), bid_res.text
        bid_id = bid_res.json()["id"]
        assert bid_res.json()["quantity"] == 300

        # 3. Buyer rejects the bid
        rej = requests.patch(f"{API}/bulk-orders/{bulk_id}/bids/{bid_id}",
                             headers=h(btok), params={"action": "reject"})
        assert rej.status_code == 200, rej.text
        assert rej.json()["total_fulfilled"] == 0

        # 4. Buyer accepts the bid (flip)
        acc = requests.patch(f"{API}/bulk-orders/{bulk_id}/bids/{bid_id}",
                             headers=h(btok), params={"action": "accept"})
        assert acc.status_code == 200, acc.text
        assert acc.json()["total_fulfilled"] == 300

        # 5. Non-buyer cannot manage bids
        ftok2 = login(*CREDS["farmer2"])
        forbidden = requests.patch(f"{API}/bulk-orders/{bulk_id}/bids/{bid_id}",
                                   headers=h(ftok2), params={"action": "reject"})
        assert forbidden.status_code in (401, 403)

    def test_shared_logistics_in_detail(self):
        bulks = requests.get(f"{API}/bulk-orders").json()
        assert bulks
        # Find the seeded B1024 (fully fulfilled with logistics route)
        target = next((b for b in bulks if b.get("order_number") == "B1024"), bulks[0])
        d = requests.get(f"{API}/bulk-orders/{target['id']}", params={"farmer_location": "Udupi"})
        assert d.status_code == 200
        detail = d.json()
        if "logistics_route" in detail:
            lg = detail["logistics_route"]
            assert "stops" in lg and len(lg["stops"]) >= 1
            assert "estimated_freight_cost" in lg
            assert "savings_amount" in lg


# ---- AI ----
class TestAI:
    def test_market_intelligence(self):
        r = requests.get(f"{API}/ai/market-intelligence")
        assert r.status_code == 200

    def test_opportunity_map(self):
        r = requests.get(f"{API}/ai/opportunity-map")
        assert r.status_code == 200

    def test_profitability_pros_cons(self):
        r = requests.get(f"{API}/ai/profitability-check",
                        params={"crop": "Onion", "qty": 1500, "target_price": 30,
                                "farmer_location": "Udupi", "buyer_location": "Manipal"})
        assert r.status_code == 200
        data = r.json()
        assert "pros" in data and "cons" in data
        assert isinstance(data["pros"], list)
        assert "recommendation" in data
        assert "net_earning" in data


# ---- Voice Bid Parsing ----
class TestVoiceBid:
    def test_parse_english_voice(self):
        r = requests.post(f"{API}/ai/parse-voice-bid", json={
            "transcript": "I can supply 500 kg tomato at Rs 28 per kg grade A",
            "target_price": 30
        })
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["quantity"] == 500
        assert data["bid_price"] == 28
        assert "quality_grade" in data
        assert data["detected_language"] == "English"

    def test_parse_kannada_voice(self):
        r = requests.post(f"{API}/ai/parse-voice-bid", json={
            "transcript": "ನಾನು 800 ಕೆಜಿ ಈರುಳ್ಳಿ ಬೆಲೆ 29 ರೂಪಾಯಿ ಕೊಡುತ್ತೇನೆ",
            "target_price": 30
        })
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["quantity"] == 800
        assert data["bid_price"] == 29
        assert "Kannada" in data["detected_language"]

    def test_parse_hindi_voice(self):
        r = requests.post(f"{API}/ai/parse-voice-bid", json={
            "transcript": "मैं 1000 किलो प्याज दे सकता हूँ भाव 27 रुपये",
            "target_price": 30
        })
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["quantity"] == 1000
        assert data["bid_price"] == 27
        assert "Hindi" in data["detected_language"]


# ---- WhatsApp Alert on Bid Accept ----
class TestWhatsAppAlert:
    def test_whatsapp_dispatched_on_accept(self):
        btok = login(*CREDS["buyer"])
        bo_payload = {
            "crop_name": "TEST_WA_Onion",
            "required_qty": 400,
            "target_price_per_kg": 30,
            "delivery_date": "2026-03-25",
            "delivery_location": "Manipal",
        }
        bo_res = requests.post(f"{API}/bulk-orders", headers=h(btok), json=bo_payload)
        assert bo_res.status_code in (200, 201), bo_res.text
        bulk_id = bo_res.json()["id"]

        ftok = login(*CREDS["farmer"])
        bid_res = requests.post(f"{API}/bulk-orders/{bulk_id}/bid", headers=h(ftok),
                                json={"quantity": 200, "bid_price": 29,
                                      "expected_harvest_date": "2026-03-20", "quality_grade": "A"})
        assert bid_res.status_code in (200, 201), bid_res.text
        bid_id = bid_res.json()["id"]

        acc = requests.patch(f"{API}/bulk-orders/{bulk_id}/bids/{bid_id}",
                             headers=h(btok), params={"action": "accept"})
        assert acc.status_code == 200, acc.text
        data = acc.json()
        assert data.get("whatsapp_dispatched") is True
        wa = data.get("whatsapp_details")
        assert wa is not None
        assert wa.get("status") == "DELIVERED"
        assert wa.get("recipient_phone", "").startswith("+")
        body = wa.get("body", "")
        assert "KisanConnect" in body
        assert "Order" in body
        # Verify order number, qty, price appear in message
        assert str(bo_res.json().get("order_number")) in body
        assert "200" in body
        assert "29" in body

    def test_whatsapp_dispatched_on_reject(self):
        btok = login(*CREDS["buyer"])
        bo_res = requests.post(f"{API}/bulk-orders", headers=h(btok), json={
            "crop_name": "TEST_WA_Rej", "required_qty": 300,
            "target_price_per_kg": 30, "delivery_date": "2026-03-25",
            "delivery_location": "Manipal"
        })
        bulk_id = bo_res.json()["id"]
        ftok = login(*CREDS["farmer"])
        bid_res = requests.post(f"{API}/bulk-orders/{bulk_id}/bid", headers=h(ftok),
                                json={"quantity": 100, "bid_price": 32,
                                      "expected_harvest_date": "2026-03-20", "quality_grade": "A"})
        bid_id = bid_res.json()["id"]
        rej = requests.patch(f"{API}/bulk-orders/{bulk_id}/bids/{bid_id}",
                             headers=h(btok), params={"action": "reject"})
        assert rej.status_code == 200
        assert rej.json().get("whatsapp_dispatched") is True


# ---- Iter-4: Receipt PDF, Cancel window, Live GPS, Phone/Emergent auth, Search+Location ----
class TestReceiptCancelGpsAuth:
    def _create_order(self):
        tok = login(*CREDS["consumer"])
        products = requests.get(f"{API}/products").json()
        pid = products[0]["id"]
        requests.post(f"{API}/cart/add", headers=h(tok), json={"product_id": pid, "quantity": 1})
        chk = requests.post(f"{API}/orders/checkout", headers=h(tok),
                            json={"delivery_address": "Manipal TEST 576104"})
        assert chk.status_code in (200, 201), chk.text
        orders = requests.get(f"{API}/orders/my-orders", headers=h(tok)).json()
        return tok, orders[0]

    def test_my_orders_has_cancel_window_fields(self):
        tok, order = self._create_order()
        assert "can_cancel" in order
        assert "seconds_remaining_to_cancel" in order
        # Just-created order should be within 10-min window
        assert order["can_cancel"] is True
        assert order["seconds_remaining_to_cancel"] > 0

    def test_download_receipt_pdf(self):
        tok, order = self._create_order()
        oid = order["id"]
        r = requests.get(f"{API}/orders/{oid}/receipt")
        assert r.status_code == 200, r.text
        assert r.headers.get("content-type", "").startswith("application/pdf")
        assert r.content[:4] == b"%PDF"
        assert len(r.content) > 500

    def test_cancel_order_within_window(self):
        tok, order = self._create_order()
        oid = order["id"]
        r = requests.patch(f"{API}/orders/{oid}/cancel", headers=h(tok))
        assert r.status_code == 200, r.text
        assert r.json()["status"] == "CANCELLED"

    def test_cancel_order_forbidden_for_other_user(self):
        _, order = self._create_order()
        other_tok = login(*CREDS["buyer"])
        r = requests.patch(f"{API}/orders/{order['id']}/cancel", headers=h(other_tok))
        assert r.status_code in (401, 403)

    def test_live_gps_returns_telemetry(self):
        # Try any known-order id or fallback route id
        bulks = requests.get(f"{API}/bulk-orders").json()
        target = next((b for b in bulks if b.get("order_number") == "B1024"), bulks[0])
        r = requests.get(f"{API}/logistics/live-gps/{target['id']}")
        assert r.status_code == 200, r.text
        data = r.json()
        # Expect telemetry keys
        expected_any = {"stage", "speed_kmh", "current_waypoint", "waypoint", "lat", "lng", "temperature", "temperature_c", "eta"}
        assert set(data.keys()) & expected_any, f"unexpected shape: {list(data.keys())}"

    def test_emergent_session_invalid_rejected(self):
        r = requests.post(f"{API}/auth/emergent-session", json={"session_id": "invalid_test_session_xyz"})
        # Must be rejected (not 200) — proves endpoint validates against provider
        assert r.status_code in (400, 401, 502), r.text

    def test_emergent_session_empty_400(self):
        r = requests.post(f"{API}/auth/emergent-session", json={"session_id": ""})
        assert r.status_code == 400

    def test_phone_login_creates_user(self):
        unique_phone = f"98{uuid.uuid4().int % 100000000:08d}"
        r = requests.post(f"{API}/auth/login-phone", json={"phone": unique_phone, "password": "farmer123"})
        assert r.status_code == 200, r.text
        data = r.json()
        assert "token" in data and "user" in data
        assert data["user"]["role"] in ("farmer", "consumer")

    def test_products_search_and_location_filter(self):
        # Confirm search filter works
        r1 = requests.get(f"{API}/products", params={"search": "tomato"})
        assert r1.status_code == 200
        # Location filter should not error (Manipal/Udupi/Kundapura/Mangalore)
        for loc in ["Manipal", "Udupi", "Kundapura", "Mangalore"]:
            r = requests.get(f"{API}/products", params={"location": loc})
            assert r.status_code == 200, f"location {loc} failed: {r.text}"
            assert isinstance(r.json(), list)


# ---- Collaboration ----
class TestCollab:
    def test_collab_shared_contact_details(self):
        bulks = requests.get(f"{API}/bulk-orders").json()
        # target B1024 which has accepted bids seeded
        target = next((b for b in bulks if b.get("order_number") == "B1024"), None)
        if not target:
            pytest.skip("B1024 not seeded")
        ftok = login(*CREDS["farmer"])
        r = requests.get(f"{API}/collaboration/{target['id']}", headers=h(ftok))
        assert r.status_code == 200
        data = r.json()
        assert "bulk_order" in data
        assert "participating_farmers" in data
        assert isinstance(data["participating_farmers"], list)



# ---- FPO Batch Invoice Tests ----
class TestFPOBatchInvoice:
    def test_download_fpo_batch_invoice(self):
        r = requests.get(f"{API}/bulk-orders")
        assert r.status_code == 200
        orders = r.json()
        assert len(orders) > 0
        target_id = orders[0]["id"]
        inv_res = requests.get(f"{API}/bulk-orders/{target_id}/fpo-invoice")
        assert inv_res.status_code == 200
        assert inv_res.headers.get("content-type") == "application/pdf"
        assert len(inv_res.content) > 1000
        assert inv_res.content[:4] == b"%PDF"
        assert "Content-Disposition" in inv_res.headers
