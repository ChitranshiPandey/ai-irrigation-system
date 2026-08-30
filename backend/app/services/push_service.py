from pywebpush import webpush, WebPushException
import json
from app.core.config import settings


def send_push_notification(subscription_info: dict, title: str, body: str) -> bool:
    try:
        private_key = settings.VAPID_PRIVATE_KEY_PEM.replace("\\n", "\n")
        webpush(
            subscription_info=subscription_info,
            data=json.dumps({"title": title, "body": body}),
            vapid_private_key=private_key,
            vapid_claims={"sub": settings.VAPID_CLAIM_EMAIL},
        )
        return True
    except Exception:
        # Never let a broken push key crash the prediction flow --
        # notification delivery failing should not block the core app.
        return False











# from pywebpush import webpush, WebPushException
# import json
# from app.core.config import settings


# def send_push_notification(subscription_info: dict, title: str, body: str) -> bool:
#     try:
#         webpush(
#             subscription_info=subscription_info,
#             data=json.dumps({"title": title, "body": body}),
#             vapid_private_key=settings.VAPID_PRIVATE_KEY_PEM,
#             vapid_claims={"sub": settings.VAPID_CLAIM_EMAIL},
#         )
#         return True
#     except WebPushException:
#         return False