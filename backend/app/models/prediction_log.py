from sqlalchemy import Column, Integer, Float, String, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.database.session import Base


class PredictionLog(Base):
    __tablename__ = "prediction_logs"

    id = Column(Integer, primary_key=True, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False)

    irrigation_need = Column(String, nullable=False)
    confidence = Column(Float, nullable=False)
    water_liters = Column(Float, nullable=False)
    next_irrigation_in_days = Column(Integer, nullable=False, default=3)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    farm = relationship("Farm")























# from sqlalchemy import Column, Integer, Float, String, ForeignKey, DateTime
# from sqlalchemy.sql import func
# from sqlalchemy.orm import relationship

# from app.database.session import Base


# class PredictionLog(Base):
#     """
#     Records every AI irrigation prediction made for a farm, with a timestamp.
#     Powers the weekly irrigation history view and trend charts --
#     this is real data logged as the app is used, not sample/placeholder data.
#     """
#     __tablename__ = "prediction_logs"

#     id = Column(Integer, primary_key=True, index=True)
#     farm_id = Column(Integer, ForeignKey("farms.id"), nullable=False)

#     irrigation_need = Column(String, nullable=False)   # Low / Medium / High
#     confidence = Column(Float, nullable=False)
#     water_liters = Column(Float, nullable=False)

#     created_at = Column(DateTime(timezone=True), server_default=func.now())

#     farm = relationship("Farm")