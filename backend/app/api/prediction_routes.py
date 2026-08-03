from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.farm import Farm
from app.models.farmer import Farmer
from app.schemas.prediction import PredictionResponse
from app.services.auth_service import get_current_farmer
from app.services.weather_service import get_weather_by_location
from app.services.prediction_service import predict_irrigation_need
from app.api.farm_routes import _get_owned_farm_or_404

router = APIRouter(prefix="/predict", tags=["Prediction"])


@router.get("/farm/{farm_id}", response_model=PredictionResponse)
def predict_for_farm(
    farm_id: int,
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
):
    farm: Farm = _get_owned_farm_or_404(farm_id, current_farmer, db)

    # Field area is stored in acres in your Farm table; dataset uses hectares
    field_area_hectare = farm.field_area * 0.4047

    weather = get_weather_by_location(farm.district, farm.state)

    result = predict_irrigation_need(
        soil_type=farm.soil_type,
        crop_type=farm.crop_type,
        growth_stage=farm.growth_stage,
        temperature=weather["temperature"],
        humidity=weather["humidity"],
        rainfall_mm=weather.get("rain_probability", 0) * 10,  # rough proxy, explained below
        wind_speed_kmh=weather["wind_speed"] * 3.6,  # m/s to km/h
        field_area_hectare=field_area_hectare,
    )

    return result