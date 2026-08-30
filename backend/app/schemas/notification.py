from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from typing import List


class NotificationSettingsUpdate(BaseModel):
    alert_threshold: str
    push_enabled: bool
    sms_enabled: bool
    email_enabled: bool
    alert_phone_number: Optional[str] = None
    supervisor_email: Optional[str] = None


class NotificationSettingsResponse(NotificationSettingsUpdate):
    id: int
    farm_id: int


class PushSubscriptionCreate(BaseModel):
    endpoint: str
    p256dh_key: str
    auth_key: str




class AlertEntry(BaseModel):
    id: int
    farm_id: int
    farm_name: str
    irrigation_need: str
    message: str
    is_read: bool
    created_at: datetime


class AlertListResponse(BaseModel):
    alerts: List[AlertEntry]
    unread_count: int



#added this 

class AlertEntry(BaseModel):
    id: int
    farm_id: int
    farm_name: str
    alert_type: str
    priority: str
    irrigation_need: Optional[str] = None
    message: str
    is_read: bool
    created_at: datetime


class FarmAlertCount(BaseModel):
    farm_name: str
    count: int


class AlertListResponse(BaseModel):
    alerts: List[AlertEntry]
    unread_count: int
    irrigation_count: int
    weather_count: int
    system_count: int
    high_priority_count: int
    medium_priority_count: int
    low_priority_count: int
    farms_with_alerts: List[FarmAlertCount]