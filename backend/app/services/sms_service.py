import requests


def send_sms_alert(to_phone: str, message: str) -> bool:
    if not to_phone:
        return False
    try:
        response = requests.post(
            "https://textbelt.com/text",
            {"phone": to_phone, "message": message, "key": "textbelt"},
            timeout=10,
        )
        result = response.json()
        return result.get("success", False)
    except requests.RequestException:
        return False