from pydantic import BaseModel
from typing import Optional

class VoiceParseReq(BaseModel):
    transcript: str
    target_price: Optional[float] = 30.0
