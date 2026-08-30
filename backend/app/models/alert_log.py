from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database.session import Base


class AlertLog(Base):
    __tablename__ = "alert_logs"

    id = Column(Integer, primary_key=True, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False)

    alert_type = Column(String, nullable=False, default="irrigation")  # irrigation / weather / recommendation_change
    priority = Column(String, nullable=False, default="Medium")  # High / Medium / Low
    irrigation_need = Column(String, nullable=True)
    message = Column(String, nullable=False)

    push_sent = Column(Boolean, default=False)
    sms_sent = Column(Boolean, default=False)
    email_sent = Column(Boolean, default=False)
    is_read = Column(Boolean, default=False, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    farm = relationship("Farm")

















# change from this 


# from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime
# from sqlalchemy.sql import func
# from sqlalchemy.orm import relationship
# from app.database.session import Base


# class AlertLog(Base):
#     __tablename__ = "alert_logs"

#     id = Column(Integer, primary_key=True, index=True)
#     farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False)

#     irrigation_need = Column(String, nullable=False)
#     message = Column(String, nullable=False)

#     push_sent = Column(Boolean, default=False)
#     sms_sent = Column(Boolean, default=False)
#     email_sent = Column(Boolean, default=False)
#     is_read = Column(Boolean, default=False, nullable=False)

#     created_at = Column(DateTime(timezone=True), server_default=func.now())

#     farm = relationship("Farm")

















# from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime
# from sqlalchemy.sql import func
# from sqlalchemy.orm import relationship
# from app.database.session import Base


# class AlertLog(Base):
#     __tablename__ = "alert_logs"

#     id = Column(Integer, primary_key=True, index=True)
#     farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False)

#     irrigation_need = Column(String, nullable=False)
#     message = Column(String, nullable=False)

#     push_sent = Column(Boolean, default=False)
#     sms_sent = Column(Boolean, default=False)
#     email_sent = Column(Boolean, default=False)

#     created_at = Column(DateTime(timezone=True), server_default=func.now())

#     farm = relationship("Farm")