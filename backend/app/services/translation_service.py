import requests
from app.core.config import settings

SARVAM_TRANSLATE_URL = "https://api.sarvam.ai/translate"

# Sarvam AI uses BCP-47 style codes, not plain "hi"/"kn"
LANGUAGE_CODE_MAP = {
    "hi": "hi-IN",
    "kn": "kn-IN",
    "en": "en-IN",
}


def translate_text(text: str, target_locale: str, source_locale: str = "en") -> str:
    """
    Translates text using Sarvam AI's /translate endpoint.
    target_locale / source_locale use the app's short codes ("en", "hi", "kn"),
    converted internally to Sarvam's required BCP-47 codes.
    """
    if not text or not text.strip():
        return text

    if target_locale == source_locale:
        return text

    target_code = LANGUAGE_CODE_MAP.get(target_locale)
    source_code = LANGUAGE_CODE_MAP.get(source_locale, "en-IN")

    if not target_code:
        # Unsupported locale -- return original text rather than failing
        return text

    payload = {
        "input": text,
        "source_language_code": source_code,
        "target_language_code": target_code,
        "model": "mayura:v1",
        "mode": "formal",
    }
    headers = {
        "Content-Type": "application/json",
        "api-subscription-key": settings.SARVAM_API_KEY,
    }

    try:
        response = requests.post(SARVAM_TRANSLATE_URL, json=payload, headers=headers, timeout=10)
        response.raise_for_status()
        data = response.json()
        return data.get("translated_text", text)
    except requests.RequestException:
        # If Sarvam AI is down or errors, fall back to showing original English
        # rather than breaking the page
        return text