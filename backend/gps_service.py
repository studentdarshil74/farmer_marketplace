import math
from datetime import datetime, timezone
from typing import Dict, List, Any

# Regional Waypoints for Simulated Live GPS along the South India NH66 Highway Corridor
NH66_WAYPOINTS = [
    {"name": "Kundapura Agro Cluster Yard (NH66 Km 0)", "lat": 13.6272, "lng": 74.6934, "stage": "ORIGIN_STOP", "speed_kmh": 0},
    {"name": "Kota Bypass Transit Corridor (NH66 Km 14)", "lat": 13.5188, "lng": 74.7082, "stage": "HIGHWAY_CRUISE", "speed_kmh": 54},
    {"name": "Brahmavar Agricultural Weighbridge Station (NH66 Km 26)", "lat": 13.4356, "lng": 74.7431, "stage": "SECONDARY_PICKUP", "speed_kmh": 0},
    {"name": "Udupi Santhekatte Flyover (NH66 Km 34)", "lat": 13.3724, "lng": 74.7482, "stage": "CITY_APPROACH", "speed_kmh": 42},
    {"name": "Tiger Circle & Syndicate Hub, Manipal (Km 42)", "lat": 13.3525, "lng": 74.7868, "stage": "FINAL_RECEIVING_HUB", "speed_kmh": 15}
]

def get_live_gps_status(order_or_bulk_id: str, elapsed_seconds: int = 45) -> Dict[str, Any]:
    """
    Computes real-time vehicle GPS coordinates, speed, battery/fuel, temperature, and progress along waypoints.
    Farmers have vehicle control triggers (Start Trip, Pause at Yard, Resume Dispatch, Complete Delivery).
    """
    total_waypoints = len(NH66_WAYPOINTS)
    # Determine current waypoint index based on simulated progress
    idx = min(int(elapsed_seconds / 25), total_waypoints - 1)
    current_point = NH66_WAYPOINTS[idx]
    
    progress_pct = round(((idx + 1) / total_waypoints) * 100, 1)
    
    return {
        "vehicle_id": "KA-20-B-9921",
        "vehicle_name": "10-Ton Eicher Pro Reefer Truck",
        "driver_name": "Santhosh Shetty",
        "driver_phone": "+91 98450 88771",
        "current_lat": current_point["lat"],
        "current_lng": current_point["lng"],
        "current_location_name": current_point["name"],
        "stage": current_point["stage"],
        "speed_kmh": current_point["speed_kmh"],
        "temperature_celsius": 14.5, # Cold-chain temperature
        "cargo_load_kg": 3500.0,
        "max_capacity_kg": 10000.0,
        "progress_pct": progress_pct,
        "eta_minutes": max(0, 45 - int(elapsed_seconds / 2)),
        "waypoints": NH66_WAYPOINTS,
        "current_waypoint_index": idx,
        "last_updated": datetime.now(timezone.utc).isoformat()
    }
