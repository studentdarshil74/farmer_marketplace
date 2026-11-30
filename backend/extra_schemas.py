from pydantic import BaseModel
from typing import Optional

class PhoneLoginReq(BaseModel):
    phone: str
    password: Optional[str] = "farmer123"

class SocialLoginReq(BaseModel):
    provider: str # e.g. "google"
    email: str
    name: str
    role: Optional[str] = "consumer"
    location: Optional[str] = "Manipal"

class VehicleGPSActionReq(BaseModel):
    action: str # "start_trip", "pause_at_yard", "resume_dispatch", "complete_delivery"
    location_name: Optional[str] = None
    notes: Optional[str] = None
