import requests
import base64
from app.core.config import settings

SARVAM_TTS_URL = "https://api.sarvam.ai/text-to-speech"

LANGUAGE_CODE_MAP = {
    "hi": "hi-IN",
    "kn": "kn-IN",
    "en": "en-IN",
}

# One consistent, neutral speaker per language (bulbul:v3 voices)
SPEAKER_MAP = {
    "hi": "roopa",
    "kn": "kavya",
    "en": "ritu",
}


def synthesize_speech(text: str, locale: str) -> str | None:
    """
    Converts text to speech via Sarvam AI's Bulbul v3 model.
    Returns base64-encoded WAV audio, or None if it fails
    (caller should treat missing audio as a non-fatal, optional feature).
    """
    if not text or not text.strip():
        return None

    language_code = LANGUAGE_CODE_MAP.get(locale, "en-IN")
    speaker = SPEAKER_MAP.get(locale, "ritu")

    payload = {
        "text": text[:2500],  # bulbul:v3 hard limit per request
        "target_language_code": language_code,
        "model": "bulbul:v3",
        "speaker": speaker,
    }
    headers = {
        "Content-Type": "application/json",
        "api-subscription-key": settings.SARVAM_API_KEY,
    }

    try:
        response = requests.post(SARVAM_TTS_URL, json=payload, headers=headers, timeout=15)
        response.raise_for_status()
        data = response.json()
        audios = data.get("audios", [])
        return audios[0] if audios else None
    except requests.RequestException:
        return None