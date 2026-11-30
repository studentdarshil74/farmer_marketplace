import math
from typing import Dict, List, Tuple

LOCATIONS_COORDS = {
    "Udupi": {"lat": 13.3409, "lng": 74.7421},
    "Manipal": {"lat": 13.3525, "lng": 74.7868},
    "Kundapura": {"lat": 13.6272, "lng": 74.6934},
    "Mangalore": {"lat": 12.9141, "lng": 74.8560},
    "Bangalore": {"lat": 12.9716, "lng": 77.5946},
    "Karkala": {"lat": 13.2045, "lng": 74.9984},
    "Moodbidri": {"lat": 13.0700, "lng": 74.9961},
}

def location_coords(value):
    try:
        lat, lng = (float(n.strip()) for n in value.split(","))
        if -90 <= lat <= 90 and -180 <= lng <= 180:
            return {"lat": lat, "lng": lng}
    except (AttributeError, ValueError):
        pass
    return LOCATIONS_COORDS.get(value, LOCATIONS_COORDS["Udupi"])


def calculate_distance_km(loc1: str, loc2: str) -> float:
    c1 = location_coords(loc1)
    c2 = location_coords(loc2)
    
    R = 6371.0 # Earth radius in km
    dlat = math.radians(c2["lat"] - c1["lat"])
    dlng = math.radians(c2["lng"] - c1["lng"])
    a = (math.sin(dlat / 2) ** 2 +
         math.cos(math.radians(c1["lat"])) * math.cos(math.radians(c2["lat"])) *
         math.sin(dlng / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    dist = R * c
    return round(max(dist * 1.25, 4.0), 1)

def calculate_best_match_score(
    target_price: float,
    bid_price: float,
    farmer_rating: float,
    distance_km: float,
    quality_grade: str,
    contribution_qty: float,
    required_qty: float
) -> int:
    if bid_price <= target_price:
        savings_ratio = (target_price - bid_price) / max(target_price, 1)
        price_score = min(35, 25 + (savings_ratio * 30))
    else:
        penalty = ((bid_price - target_price) / target_price) * 35
        price_score = max(5, 25 - penalty)
        
    rating_score = (farmer_rating / 5.0) * 25
    
    if distance_km <= 15:
        dist_score = 20
    elif distance_km <= 50:
        dist_score = 16
    elif distance_km <= 150:
        dist_score = 11
    else:
        dist_score = 6
        
    grade = quality_grade.upper()
    if "A+" in grade or "PREMIUM" in grade:
        quality_score = 10
    elif "A" in grade:
        quality_score = 9
    elif "B" in grade:
        quality_score = 7
    else:
        quality_score = 5
        
    qty_ratio = min(contribution_qty / max(required_qty, 1), 1.0)
    qty_score = qty_ratio * 10
    
    total = int(round(price_score + rating_score + dist_score + quality_score + qty_score))
    return max(40, min(total, 99))

def analyze_bulk_profitability(
    crop_name: str,
    qty: float,
    target_price: float,
    distance_km: float,
    current_market_price: float
) -> dict:
    gross_revenue = round(qty * target_price, 2)
    transport_cost = round(min(gross_revenue * 0.12, 350 + (distance_km * 18) + (qty * 0.45)), 2)
    packaging_other = round(qty * 0.35, 2)
    net_earning = round(gross_revenue - transport_cost - packaging_other, 2)
    profit_margin = round((net_earning / max(gross_revenue, 1)) * 100, 1)
    price_diff_pct = round(((target_price - current_market_price) / max(current_market_price, 1)) * 100, 1)
    
    pros = []
    cons = []
    
    if target_price >= current_market_price:
        pros.append(f"Offered target rate ₹{target_price}/kg is {abs(price_diff_pct)}% higher than/equal to APMC spot benchmark (₹{current_market_price}/kg).")
    else:
        cons.append(f"Target rate ₹{target_price}/kg is {abs(price_diff_pct)}% below peak retail rates.")
        
    if distance_km <= 25:
        pros.append(f"Favorable short haul distance ({distance_km} km) limits freight depletion to only ₹{transport_cost}.")
    elif distance_km <= 80:
        pros.append(f"Transit distance ({distance_km} km) is within inter-district cluster; viable via combined truckload.")
    else:
        cons.append(f"Long distance transport ({distance_km} km) requires consolidated multi-axle freight to maintain profitability.")
        
    if profit_margin >= 75:
        pros.append(f"High net profit margin ({profit_margin}%) after transport and packaging.")
    elif profit_margin >= 55:
        pros.append(f"Healthy volume clearance with {profit_margin}% net margin.")
    else:
        cons.append(f"Tighter net margin ({profit_margin}%); recommended to join shared route to lower haulage costs.")
        
    if qty >= 1000:
        pros.append(f"Substantial single volume liquidation ({qty} kg) avoiding multiple mandi trip hassles.")
    else:
        pros.append(f"Flexible partial quantity contribution ({qty} kg) allows maintaining local retail stock.")

    if target_price >= current_market_price and profit_margin >= 70:
        recommendation = "HIGHLY RECOMMENDED"
        status_tag = "GOOD"
        reason = f"Offered price (₹{target_price}/kg) is {abs(price_diff_pct)}% above/equal to mandi benchmark (₹{current_market_price}/kg). Transport cost remains low at {round((transport_cost/gross_revenue)*100, 1)}%."
    elif profit_margin >= 55:
        recommendation = "MODERATE OPPORTUNITY"
        status_tag = "MODERATE"
        reason = f"Steady volume clearance with viable net margin of {profit_margin}%. Ensure harvest timeline aligns with delivery date."
    else:
        recommendation = "NOT RECOMMENDED"
        status_tag = "NOT RECOMMENDED"
        reason = f"Logistics and margin pressure. Price ₹{target_price}/kg is below optimal threshold considering transport distance of {distance_km} km."
        
    return {
        "gross_revenue": gross_revenue,
        "transport_cost": transport_cost,
        "other_costs": packaging_other,
        "net_earning": net_earning,
        "profit_margin_pct": profit_margin,
        "market_price": current_market_price,
        "price_diff_pct": price_diff_pct,
        "pros": pros,
        "cons": cons,
        "recommendation": recommendation,
        "status_tag": status_tag,
        "reason": reason
    }
