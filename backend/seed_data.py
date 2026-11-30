from datetime import datetime, timezone
import os
from auth_utils import hash_password

INITIAL_MARKET_INTELLIGENCE = [
    {
        "crop": "Tomato",
        "current_price": 34,
        "historical_prices": [
            {"date": "10 Jan", "price": 28},
            {"date": "18 Jan", "price": 30},
            {"date": "25 Jan", "price": 32},
            {"date": "02 Feb", "price": 29},
            {"date": "10 Feb", "price": 34}
        ],
        "predicted_trend": [
            {"date": "18 Feb", "price": 37, "range": "₹35–₹39"},
            {"date": "25 Feb", "price": 40, "range": "₹38–₹42"},
            {"date": "05 Mar", "price": 43, "range": "₹41–₹46"}
        ],
        "demand": "VERY HIGH",
        "supply": "LOW",
        "confidence": 88,
        "recommendation": "Tomato demand is surging due to coastal festival season and lower inland arrivals. Strong recommendation to harvest early Grade A produce for Mangalore and Manipal buyers."
    },
    {
        "crop": "Onion",
        "current_price": 29,
        "historical_prices": [
            {"date": "10 Jan", "price": 36},
            {"date": "18 Jan", "price": 34},
            {"date": "25 Jan", "price": 32},
            {"date": "02 Feb", "price": 30},
            {"date": "10 Feb", "price": 29}
        ],
        "predicted_trend": [
            {"date": "18 Feb", "price": 28, "range": "₹26–₹30"},
            {"date": "25 Feb", "price": 27, "range": "₹25–₹29"},
            {"date": "05 Mar", "price": 29, "range": "₹27–₹31"}
        ],
        "demand": "MEDIUM",
        "supply": "HIGH",
        "confidence": 82,
        "recommendation": "High supply from North Karnataka wholesale mandis is keeping spot prices stable. Lock in forward bulk buyer commitments above ₹28/kg rather than selling into open distress."
    },
    {
        "crop": "Coconut",
        "current_price": 38,
        "historical_prices": [
            {"date": "10 Jan", "price": 32},
            {"date": "18 Jan", "price": 34},
            {"date": "25 Jan", "price": 35},
            {"date": "02 Feb", "price": 36},
            {"date": "10 Feb", "price": 38}
        ],
        "predicted_trend": [
            {"date": "18 Feb", "price": 40, "range": "₹38–₹42"},
            {"date": "25 Feb", "price": 42, "range": "₹40–₹45"},
            {"date": "05 Mar", "price": 44, "range": "₹42–₹46"}
        ],
        "demand": "HIGH",
        "supply": "MEDIUM",
        "confidence": 91,
        "recommendation": "Oil extraction and hotel demand in Udupi & Mangalore remains strong. Prime opportunity for coconut growers to aggregate joint truckloads."
    },
    {
        "crop": "Banana (Nanjangud/Robusta)",
        "current_price": 42,
        "historical_prices": [
            {"date": "10 Jan", "price": 38},
            {"date": "18 Jan", "price": 39},
            {"date": "25 Jan", "price": 40},
            {"date": "02 Feb", "price": 41},
            {"date": "10 Feb", "price": 42}
        ],
        "predicted_trend": [
            {"date": "18 Feb", "price": 44, "range": "₹42–₹46"},
            {"date": "25 Feb", "price": 45, "range": "₹43–₹48"},
            {"date": "05 Mar", "price": 47, "range": "₹44–₹50"}
        ],
        "demand": "HIGH",
        "supply": "MEDIUM",
        "confidence": 85,
        "recommendation": "Consistent institutional procurement from Manipal universities and hospitals. Direct farm packing fetches 18% higher realized net."
    },
    {
        "crop": "Green Chilli",
        "current_price": 55,
        "historical_prices": [
            {"date": "10 Jan", "price": 48},
            {"date": "18 Jan", "price": 50},
            {"date": "25 Jan", "price": 52},
            {"date": "02 Feb", "price": 54},
            {"date": "10 Feb", "price": 55}
        ],
        "predicted_trend": [
            {"date": "18 Feb", "price": 58, "range": "₹55–₹62"},
            {"date": "25 Feb", "price": 60, "range": "₹57–₹64"},
            {"date": "05 Mar", "price": 62, "range": "₹58–₹66"}
        ],
        "demand": "VERY HIGH",
        "supply": "LOW",
        "confidence": 79,
        "recommendation": "Significant export and culinary processing demand in Mangalore coastal port region."
    }
]

OPPORTUNITY_MAP_DATA = [
    {
        "region": "Mangalore",
        "district": "Dakshina Kannada",
        "crop": "Tomato",
        "demand": "VERY HIGH",
        "supply": "LOW",
        "opportunity_level": "CRITICAL GAP",
        "avg_mandi_price": 38,
        "reason": "Wholesale market facing 40% shortfall due to seasonal logistics bottlenecks.",
        "recommended_action": "Farmers in Udupi & Kundapura can bundle consignments for Mangalore retail consortiums."
    },
    {
        "region": "Manipal",
        "district": "Udupi",
        "crop": "Onion & Potato",
        "demand": "HIGH",
        "supply": "MEDIUM",
        "opportunity_level": "STEADY BULK",
        "avg_mandi_price": 32,
        "reason": "Hostels, university cafeterias, and multi-cuisine restaurant chains placing 2-5 ton weekly orders.",
        "recommended_action": "FPOs can negotiate stable 30-day fixed delivery schedules."
    },
    {
        "region": "Udupi",
        "district": "Udupi",
        "crop": "Coconut & Spices",
        "demand": "HIGH",
        "supply": "LOW",
        "opportunity_level": "HIGH PROFIT",
        "avg_mandi_price": 42,
        "reason": "Temple kitchens and domestic tourists driving high demand for premium Grade A coconuts.",
        "recommended_action": "Direct delivery bypassing local intermediaries offers 25% surplus value."
    },
    {
        "region": "Kundapura",
        "district": "Udupi",
        "crop": "Rice (Boiled/Sona Masoori)",
        "demand": "MEDIUM",
        "supply": "HIGH",
        "opportunity_level": "AGGREGATION NEEDED",
        "avg_mandi_price": 46,
        "reason": "Local mills have surplus inventory; bundling into container loads for Bangalore buyers is advised.",
        "recommended_action": "Collaborate on collective freight to achieve container pricing."
    },
    {
        "region": "Bangalore",
        "district": "Urban",
        "crop": "Organic Vegetables",
        "demand": "VERY HIGH",
        "supply": "MEDIUM",
        "opportunity_level": "PREMIUM VALUE",
        "avg_mandi_price": 62,
        "reason": "Direct-to-consumer organic demand paying 35% above traditional wholesale rates.",
        "recommended_action": "Participate in shared reefer logistics trucks twice a week."
    }
]
