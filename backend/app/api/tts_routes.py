from fastapi import APIRouter, Depends

from app.models.farmer import Farmer
from app.schemas.tts import TTSRequest, TTSResponse
from app.services.auth_service import get_current_farmer
from app.services.tts_service import synthesize_speech

router = APIRouter(prefix="/tts", tags=["Text-to-Speech"])


@router.post("/", response_model=TTSResponse)
def text_to_speech(
    payload: TTSRequest,
    current_farmer: Farmer = Depends(get_current_farmer),
):
    audio = synthesize_speech(payload.text, payload.locale)
    return {"audio_base64": audio}