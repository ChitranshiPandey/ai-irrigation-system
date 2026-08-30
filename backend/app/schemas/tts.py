from pydantic import BaseModel
from typing import Optional


class TTSRequest(BaseModel):
    text: str
    locale: str  # "en", "hi", or "kn"


class TTSResponse(BaseModel):
    audio_base64: Optional[str]