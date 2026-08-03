from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.farm import Farm
from app.models.farmer import Farmer
from app.schemas.weather import WeatherResponse
from app.services.auth_service import get_current_farmer
from app.services.weather_service import get_weather_by_location
from app.api.farm_routes import _get_owned_farm_or_404

router = APIRouter(prefix="/weather", tags=["Weather"])


@router.get("/farm/{farm_id}", response_model=WeatherResponse)
def get_farm_weather(
    farm_id: int,
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
):
    farm: Farm = _get_owned_farm_or_404(farm_id, current_farmer, db)
    weather_data = get_weather_by_location(farm.district, farm.state)
    return weather_data