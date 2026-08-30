from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.models.alert_log import AlertLog
from app.models.farm import Farm
from app.schemas.notification import AlertListResponse

from app.database.session import get_db
from app.models.farmer import Farmer
from app.models.notification_settings import NotificationSettings, PushSubscription
from app.schemas.notification import (
    NotificationSettingsUpdate, NotificationSettingsResponse, PushSubscriptionCreate,
)
from app.services.auth_service import get_current_farmer
from app.api.farm_routes import _get_owned_farm_or_404
from app.core.config import settings as app_settings

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.get("/vapid-public-key")
def get_vapid_public_key():
    return {"public_key": app_settings.VAPID_PUBLIC_KEY}


@router.post("/push-subscribe")
def push_subscribe(
    payload: PushSubscriptionCreate,
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
):
    existing = db.query(PushSubscription).filter(PushSubscription.endpoint == payload.endpoint).first()
    if existing:
        return {"message": "Already subscribed"}
    sub = PushSubscription(
        farmer_id=current_farmer.id, endpoint=payload.endpoint,
        p256dh_key=payload.p256dh_key, auth_key=payload.auth_key,
    )
    db.add(sub)
    db.commit()
    return {"message": "Subscribed"}


@router.get("/farm/{farm_id}/settings", response_model=NotificationSettingsResponse)
def get_settings(farm_id: int, current_farmer: Farmer = Depends(get_current_farmer), db: Session = Depends(get_db)):
    farm = _get_owned_farm_or_404(farm_id, current_farmer, db)
    config = db.query(NotificationSettings).filter(NotificationSettings.farm_id == farm.id).first()
    if not config:
        config = NotificationSettings(farm_id=farm.id)
        db.add(config)
        db.commit()
        db.refresh(config)
    return config


@router.put("/farm/{farm_id}/settings", response_model=NotificationSettingsResponse)
def update_settings(
    farm_id: int, payload: NotificationSettingsUpdate,
    current_farmer: Farmer = Depends(get_current_farmer), db: Session = Depends(get_db),
):
    farm = _get_owned_farm_or_404(farm_id, current_farmer, db)
    config = db.query(NotificationSettings).filter(NotificationSettings.farm_id == farm.id).first()
    if not config:
        config = NotificationSettings(farm_id=farm.id)
        db.add(config)

    for key, value in payload.dict().items():
        setattr(config, key, value)

    db.commit()
    db.refresh(config)
    return config



# changed this 

# @router.get("/alerts", response_model=AlertListResponse)
# def get_my_alerts(current_farmer: Farmer = Depends(get_current_farmer), db: Session = Depends(get_db)):
#     rows = (
#         db.query(AlertLog, Farm.farm_name)
#         .join(Farm, AlertLog.farm_id == Farm.id)
#         .filter(Farm.farmer_id == current_farmer.id)
#         .order_by(AlertLog.created_at.desc())
#         .limit(50)
#         .all()
#     )
#     alerts = [
#         {
#             "id": log.id, "farm_id": log.farm_id, "farm_name": farm_name,
#             "irrigation_need": log.irrigation_need, "message": log.message,
#             "is_read": log.is_read, "created_at": log.created_at,
#         }
#         for log, farm_name in rows
#     ]
#     unread_count = sum(1 for a in alerts if not a["is_read"])
#     return {"alerts": alerts, "unread_count": unread_count}


@router.get("/alerts", response_model=AlertListResponse)
def get_my_alerts(current_farmer: Farmer = Depends(get_current_farmer), db: Session = Depends(get_db)):
    rows = (
        db.query(AlertLog, Farm.farm_name)
        .join(Farm, AlertLog.farm_id == Farm.id)
        .filter(Farm.farmer_id == current_farmer.id)
        .order_by(AlertLog.created_at.desc())
        .limit(50)
        .all()
    )
    alerts = [
        {
            "id": log.id, "farm_id": log.farm_id, "farm_name": farm_name,
            "alert_type": log.alert_type, "priority": log.priority,
            "irrigation_need": log.irrigation_need, "message": log.message,
            "is_read": log.is_read, "created_at": log.created_at,
        }
        for log, farm_name in rows
    ]

    farm_counts: dict = {}
    for a in alerts:
        farm_counts[a["farm_name"]] = farm_counts.get(a["farm_name"], 0) + 1

    return {
        "alerts": alerts,
        "unread_count": sum(1 for a in alerts if not a["is_read"]),
        "irrigation_count": sum(1 for a in alerts if a["alert_type"] == "irrigation"),
        "weather_count": sum(1 for a in alerts if a["alert_type"] in ("weather", "weather_summary")),
        "system_count": sum(1 for a in alerts if a["alert_type"] == "recommendation_change"),
        "high_priority_count": sum(1 for a in alerts if a["priority"] == "High"),
        "medium_priority_count": sum(1 for a in alerts if a["priority"] == "Medium"),
        "low_priority_count": sum(1 for a in alerts if a["priority"] == "Low"),
        "farms_with_alerts": [{"farm_name": k, "count": v} for k, v in farm_counts.items()],
    }


@router.put("/alerts/{alert_id}/read")
def mark_alert_read(alert_id: int, current_farmer: Farmer = Depends(get_current_farmer), db: Session = Depends(get_db)):
    alert = (
        db.query(AlertLog)
        .join(Farm, AlertLog.farm_id == Farm.id)
        .filter(AlertLog.id == alert_id, Farm.farmer_id == current_farmer.id)
        .first()
    )
    if alert:
        alert.is_read = True
        db.commit()
    return {"message": "ok"}


# @router.put("/alerts/read-all")
# def mark_all_alerts_read(current_farmer: Farmer = Depends(get_current_farmer), db: Session = Depends(get_db)):
#     (
#         db.query(AlertLog)
#         .join(Farm, AlertLog.farm_id == Farm.id)
#         .filter(Farm.farmer_id == current_farmer.id, AlertLog.is_read == False)
#         .update({AlertLog.is_read: True}, synchronize_session=False)
#     )
#     db.commit()
#     return {"message": "ok"}


@router.put("/alerts/read-all")
def mark_all_alerts_read(current_farmer: Farmer = Depends(get_current_farmer), db: Session = Depends(get_db)):
    farm_ids = [f.id for f in db.query(Farm.id).filter(Farm.farmer_id == current_farmer.id).all()]
    db.query(AlertLog).filter(
        AlertLog.farm_id.in_(farm_ids),
        AlertLog.is_read == False,
    ).update({"is_read": True}, synchronize_session=False)
    db.commit()
    return {"message": "ok"}