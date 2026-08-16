from fastapi import APIRouter, Depends

from app.models.farmer import Farmer
from app.schemas.translation import TranslateRequest, TranslateResponse
from app.services.auth_service import get_current_farmer
from app.services.translation_service import translate_text

router = APIRouter(prefix="/translate", tags=["Translation"])


@router.post("/", response_model=TranslateResponse)
def translate(
    payload: TranslateRequest,
    current_farmer: Farmer = Depends(get_current_farmer),
):
    result = translate_text(payload.text, payload.target_locale)
    return {"translated_text": result}