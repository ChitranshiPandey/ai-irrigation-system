from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.database.session import Base


class Farm(Base):
    """
    Represents a single farm belonging to a farmer.
    A farmer can have multiple farms (one-to-many relationship).
    """
    __tablename__ = "farms"

    id = Column(Integer, primary_key=True, index=True)
    farmer_id = Column(Integer, ForeignKey("farmers.id"), nullable=False)

    farm_name = Column(String, nullable=False)
    crop_type = Column(String, nullable=False)
    soil_type = Column(String, nullable=False)
    field_area = Column(Float, nullable=False)  # in acres
    growth_stage = Column(String, nullable=False)

    state = Column(String, nullable=False)
    district = Column(String, nullable=False)
    village = Column(String, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    farmer = relationship("Farmer", back_populates="farms")