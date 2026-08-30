from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from app.models.notification_settings import NotificationSettings, PushSubscription
from app.models.alert_log import AlertLog
from app.models.prediction_log import PredictionLog
from app.models.farm import Farm
from app.services.push_service import send_push_notification
from app.services.sms_service import send_sms_alert
from app.services.email_service import send_email_alert

URGENCY_RANK = {"Low": 0, "Medium": 1, "High": 2}
HIGH_TEMP_THRESHOLD_C = 35


def _send_via_channels(farm: Farm, message: str, config: NotificationSettings, db: Session) -> tuple:
    push_sent = sms_sent = email_sent = False
    if config.push_enabled:
        subs = db.query(PushSubscription).filter(PushSubscription.farmer_id == farm.farmer_id).all()
        for sub in subs:
            subscription_info = {"endpoint": sub.endpoint, "keys": {"p256dh": sub.p256dh_key, "auth": sub.auth_key}}
            if send_push_notification(subscription_info, "Irrigation Alert", message):
                push_sent = True
    if config.sms_enabled and config.alert_phone_number:
        sms_sent = send_sms_alert(config.alert_phone_number, message)
    if config.email_enabled and config.supervisor_email:
        email_sent = send_email_alert(config.supervisor_email, "Irrigation Alert", message)
    return push_sent, sms_sent, email_sent


def check_and_send_alerts(
    farm: Farm, irrigation_need: str, water_liters: float, db: Session, temperature: float = None
):
    try:
        config = db.query(NotificationSettings).filter(NotificationSettings.farm_id == farm.id).first()
        if not config:
            return

        # ---- 1. Irrigation urgency alert (threshold-based, with its own 1hr cooldown) ----
        threshold_rank = URGENCY_RANK.get(config.alert_threshold, 2)
        current_rank = URGENCY_RANK.get(irrigation_need, 0)
        if current_rank >= threshold_rank:
            irrigation_cooldown_cutoff = datetime.utcnow() - timedelta(hours=1)
            recent_irrigation_alert = (
                db.query(AlertLog)
                .filter(
                    AlertLog.farm_id == farm.id,
                    AlertLog.alert_type == "irrigation",
                    AlertLog.created_at >= irrigation_cooldown_cutoff,
                )
                .first()
            )
            if not recent_irrigation_alert:
                message = f"{farm.farm_name}: {irrigation_need} irrigation needed. Recommended: {water_liters:,.0f} liters."
                push_sent, sms_sent, email_sent = _send_via_channels(farm, message, config, db)
                priority = "High" if irrigation_need == "High" else ("Medium" if irrigation_need == "Medium" else "Low")
                db.add(AlertLog(
                    farm_id=farm.id, alert_type="irrigation", priority=priority,
                    irrigation_need=irrigation_need, message=message,
                    push_sent=push_sent, sms_sent=sms_sent, email_sent=email_sent,
                ))

        # ---- 2. Recommendation changed vs the previous real prediction ----
        recent_logs = (
            db.query(PredictionLog)
            .filter(PredictionLog.farm_id == farm.id)
            .order_by(PredictionLog.created_at.desc())
            .limit(2)
            .all()
        )
        if len(recent_logs) == 2:
            previous, current = recent_logs[1], recent_logs[0]
            if previous.irrigation_need != current.irrigation_need:
                message = (
                    f"{farm.farm_name}: recommendation changed from {previous.irrigation_need} "
                    f"to {current.irrigation_need}."
                )
                db.add(AlertLog(
                    farm_id=farm.id, alert_type="recommendation_change", priority="Medium",
                    irrigation_need=current.irrigation_need, message=message,
                ))

        # ---- 3. High temperature alert (real weather threshold) ----
        if temperature is not None and temperature >= HIGH_TEMP_THRESHOLD_C:
            message = f"{farm.farm_name}: temperature is {temperature}°C. This may increase water demand."
            db.add(AlertLog(
                farm_id=farm.id, alert_type="weather", priority="High",
                irrigation_need=None, message=message,
            ))

        # ---- 4. Weather & Irrigation Summary (informational, own 6hr cooldown) ----
        summary_cooldown_cutoff = datetime.utcnow() - timedelta(hours=6)
        recent_summary = (
            db.query(AlertLog)
            .filter(
                AlertLog.farm_id == farm.id,
                AlertLog.alert_type == "weather_summary",
                AlertLog.created_at >= summary_cooldown_cutoff,
            )
            .first()
        )
        if not recent_summary and temperature is not None:
            summary_message = (
                f"{farm.farm_name}: today's weather is {temperature}°C. "
                f"Current recommendation: {irrigation_need} irrigation."
            )
            db.add(AlertLog(
                farm_id=farm.id, alert_type="weather_summary", priority="Low",
                irrigation_need=irrigation_need, message=summary_message,
            ))

        db.commit()
    except Exception:
        db.rollback()



















# from sqlalchemy.orm import Session
# from app.models.notification_settings import NotificationSettings, PushSubscription
# from app.models.alert_log import AlertLog
# from app.models.prediction_log import PredictionLog
# from app.models.farm import Farm
# from app.services.push_service import send_push_notification
# from app.services.sms_service import send_sms_alert
# from app.services.email_service import send_email_alert
# from datetime import datetime, timedelta

# URGENCY_RANK = {"Low": 0, "Medium": 1, "High": 2}
# HIGH_TEMP_THRESHOLD_C = 35  # documented threshold: above this, water demand rises sharply


# def _send_via_channels(farm: Farm, message: str, config: NotificationSettings, db: Session) -> tuple:
#     push_sent = sms_sent = email_sent = False
#     if config.push_enabled:
#         subs = db.query(PushSubscription).filter(PushSubscription.farmer_id == farm.farmer_id).all()
#         for sub in subs:
#             subscription_info = {"endpoint": sub.endpoint, "keys": {"p256dh": sub.p256dh_key, "auth": sub.auth_key}}
#             if send_push_notification(subscription_info, "Irrigation Alert", message):
#                 push_sent = True
#     if config.sms_enabled and config.alert_phone_number:
#         sms_sent = send_sms_alert(config.alert_phone_number, message)
#     if config.email_enabled and config.supervisor_email:
#         email_sent = send_email_alert(config.supervisor_email, "Irrigation Alert", message)
#     return push_sent, sms_sent, email_sent


# def check_and_send_alerts(
#     farm: Farm, irrigation_need: str, water_liters: float, db: Session, temperature: float = None
# ):
#     """
#     Checks three real, derivable conditions and logs+sends an alert for each
#     that applies. Wrapped in try/except so a delivery failure never breaks
#     the core prediction endpoint.
#     """
#     try:
#         config = db.query(NotificationSettings).filter(NotificationSettings.farm_id == farm.id).first()
#         if not config:
#             return
#                 # Cooldown: don't re-alert the same farm+category within 1 hour,
#         # to avoid flooding the farmer with repeated identical alerts.
#         cooldown_cutoff = datetime.utcnow() - timedelta(hours=1)
#         recent_alert = (
#             db.query(AlertLog)
#             .filter(
#                 AlertLog.farm_id == farm.id,
#                 AlertLog.alert_type == "irrigation",
#                 AlertLog.created_at >= cooldown_cutoff,
#             )
#             .first()
#         )
#         if recent_alert:
#             return

#         # ---- 1. Irrigation urgency alert (threshold-based) ----
#         threshold_rank = URGENCY_RANK.get(config.alert_threshold, 2)
#         current_rank = URGENCY_RANK.get(irrigation_need, 0)
#         if current_rank >= threshold_rank:
#             message = f"{farm.farm_name}: {irrigation_need} irrigation needed. Recommended: {water_liters:,.0f} liters."
#             push_sent, sms_sent, email_sent = _send_via_channels(farm, message, config, db)
#             priority = "High" if irrigation_need == "High" else ("Medium" if irrigation_need == "Medium" else "Low")
#             db.add(AlertLog(
#                 farm_id=farm.id, alert_type="irrigation", priority=priority,
#                 irrigation_need=irrigation_need, message=message,
#                 push_sent=push_sent, sms_sent=sms_sent, email_sent=email_sent,
#             ))

#         # ---- 2. Recommendation changed vs the previous real prediction ----
#         recent_logs = (
#             db.query(PredictionLog)
#             .filter(PredictionLog.farm_id == farm.id)
#             .order_by(PredictionLog.created_at.desc())
#             .limit(2)
#             .all()
#         )
#         if len(recent_logs) == 2:
#             previous, current = recent_logs[1], recent_logs[0]
#             if previous.irrigation_need != current.irrigation_need:
#                 message = (
#                     f"{farm.farm_name}: recommendation changed from {previous.irrigation_need} "
#                     f"to {current.irrigation_need}."
#                 )
#                 db.add(AlertLog(
#                     farm_id=farm.id, alert_type="recommendation_change", priority="Medium",
#                     irrigation_need=current.irrigation_need, message=message,
#                 ))

#         # ---- 3. High temperature alert (real weather threshold) ----
#         if temperature is not None and temperature >= HIGH_TEMP_THRESHOLD_C:
#             message = f"{farm.farm_name}: temperature is {temperature}°C. This may increase water demand."
#             db.add(AlertLog(
#                 farm_id=farm.id, alert_type="weather", priority="High",
#                 irrigation_need=None, message=message,
#             ))


#                 # ---- 4. Weather & Irrigation Summary (informational, not urgency-based) ----
#         # Sent regularly regardless of threshold, so the farmer always knows
#         # today's weather + current recommendation -- not just when something
#         # crosses a limit. Uses its own longer cooldown to avoid spamming
#         # every scheduler run.
#         summary_cooldown_cutoff = datetime.utcnow() - timedelta(hours=6)
#         recent_summary = (
#             db.query(AlertLog)
#             .filter(
#                 AlertLog.farm_id == farm.id,
#                 AlertLog.alert_type == "weather_summary",
#                 AlertLog.created_at >= summary_cooldown_cutoff,
#             )
#             .first()
#         )
#         if not recent_summary and temperature is not None:
#             summary_message = (
#                 f"{farm.farm_name}: today's weather is {temperature}°C. "
#                 f"Current recommendation: {irrigation_need} irrigation."
#             )
#             db.add(AlertLog(
#                 farm_id=farm.id, alert_type="weather_summary", priority="Low",
#                 irrigation_need=irrigation_need, message=summary_message,
#             ))

#         db.commit()
#     except Exception:
#         db.rollback()


















#change from here 


# from sqlalchemy.orm import Session
# from app.models.notification_settings import NotificationSettings, PushSubscription
# from app.models.alert_log import AlertLog
# from app.models.farm import Farm
# from app.services.push_service import send_push_notification
# from app.services.sms_service import send_sms_alert
# from app.services.email_service import send_email_alert

# URGENCY_RANK = {"Low": 0, "Medium": 1, "High": 2}


# def check_and_send_alerts(farm: Farm, irrigation_need: str, water_liters: float, db: Session):
#     """
#     Rule-based alert engine: compares the ML model's real prediction against
#     this farm's configured threshold. If the urgency meets/exceeds the
#     threshold, sends alerts through every enabled channel.

#     Wrapped in try/except so a notification failure (bad key, network issue,
#     etc.) can never crash the core prediction endpoint.
#     """
#     try:
#         config = db.query(NotificationSettings).filter(NotificationSettings.farm_id == farm.id).first()
#         if not config:
#             return  # farmer hasn't configured alerts for this farm yet

#         threshold_rank = URGENCY_RANK.get(config.alert_threshold, 2)
#         current_rank = URGENCY_RANK.get(irrigation_need, 0)

#         if current_rank < threshold_rank:
#             return  # below threshold, no alert needed

#         message = f"{farm.farm_name}: {irrigation_need} irrigation needed. Recommended: {water_liters:,.0f} liters."

#         push_sent = sms_sent = email_sent = False

#         if config.push_enabled:
#             subs = db.query(PushSubscription).filter(PushSubscription.farmer_id == farm.farmer_id).all()
#             for sub in subs:
#                 subscription_info = {
#                     "endpoint": sub.endpoint,
#                     "keys": {"p256dh": sub.p256dh_key, "auth": sub.auth_key},
#                 }
#                 if send_push_notification(subscription_info, "Irrigation Alert", message):
#                     push_sent = True

#         if config.sms_enabled and config.alert_phone_number:
#             sms_sent = send_sms_alert(config.alert_phone_number, message)

#         if config.email_enabled and config.supervisor_email:
#             email_sent = send_email_alert(config.supervisor_email, "Irrigation Alert", message)

#         log = AlertLog(
#             farm_id=farm.id, irrigation_need=irrigation_need, message=message,
#             push_sent=push_sent, sms_sent=sms_sent, email_sent=email_sent,
#         )
#         db.add(log)
#         db.commit()
#     except Exception:
#         # Alerts are a bonus feature -- a failure here should never
#         # block the farmer from seeing their actual irrigation prediction.
#         db.rollback()