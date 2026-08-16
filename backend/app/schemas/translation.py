from pydantic import BaseModel


class TranslateRequest(BaseModel):
    text: str
    target_locale: str  # "hi" or "kn"


class TranslateResponse(BaseModel):
    translated_text: str