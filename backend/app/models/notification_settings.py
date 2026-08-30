from sqlalchemy import Column, Integer, Boolean, String, ForeignKey
from sqlalchemy.orm import relationship
from app.database.session import Base


class NotificationSettings(Base):
    __tablename__ = "notification_settings"

    id = Column(Integer, primary_key=True, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False, unique=True)

    alert_threshold = Column(String, nullable=False, default="High")  # "Low"/"Medium"/"High" -- alert fires at or above this
    push_enabled = Column(Boolean, default=True)
    sms_enabled = Column(Boolean, default=False)
    email_enabled = Column(Boolean, default=False)
    alert_phone_number = Column(String, nullable=True)
    supervisor_email = Column(String, nullable=True)

    farm = relationship("Farm")


class PushSubscription(Base):
    __tablename__ = "push_subscriptions"

    id = Column(Integer, primary_key=True, index=True)
    farmer_id = Column(Integer, ForeignKey("farmers.id"), nullable=False)
    endpoint = Column(String, nullable=False, unique=True)
    p256dh_key = Column(String, nullable=False)
    auth_key = Column(String, nullable=False)

    farmer = relationship("Farmer")