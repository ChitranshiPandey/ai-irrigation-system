from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.farm import Farm
from app.models.farmer import Farmer
from app.models.prediction_log import PredictionLog
from app.schemas.prediction import PredictionResponse
from app.schemas.prediction_history import PredictionHistoryResponse
from app.services.auth_service import get_current_farmer
from app.services.weather_service import get_weather_by_location
from app.services.prediction_service import predict_irrigation_need
from app.api.farm_routes import _get_owned_farm_or_404
from app.services.alert_engine import check_and_send_alerts

router = APIRouter(prefix="/predict", tags=["Prediction"])


@router.get("/farm/{farm_id}", response_model=PredictionResponse)
def predict_for_farm(
    farm_id: int,
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
):
    farm: Farm = _get_owned_farm_or_404(farm_id, current_farmer, db)

    field_area_hectare = farm.field_area * 0.4047

    weather = get_weather_by_location(farm.district, farm.state)

    result = predict_irrigation_need(
        soil_type=farm.soil_type,
        crop_type=farm.crop_type,
        growth_stage=farm.growth_stage,
        temperature=weather["temperature"],
        humidity=weather["humidity"],
        rainfall_mm=weather.get("rain_probability", 0) * 10,
        wind_speed_kmh=weather["wind_speed"] * 3.6,
        field_area_hectare=field_area_hectare,
    )

    # Log this prediction so it shows up in the weekly history/chart.
    # Real data, written every time a farmer actually views a recommendation.
    # log_entry = PredictionLog(
    #     farm_id=farm.id,
    #     irrigation_need=result["irrigation_need"],
    #     confidence=result["confidence"],
    #     water_liters=result["water_liters"],
    # )
    log_entry = PredictionLog(
    farm_id=farm.id,
    irrigation_need=result["irrigation_need"],
    confidence=result["confidence"],
    water_liters=result["water_liters"],
    next_irrigation_in_days=result["next_irrigation_in_days"],
)
    db.add(log_entry)
    db.commit()
    # check_and_send_alerts(farm, result["irrigation_need"], result["water_liters"], db)      # changed this 
    check_and_send_alerts(farm, result["irrigation_need"], result["water_liters"], db, temperature=weather["temperature"])

    return result


@router.get("/farm/{farm_id}/history", response_model=PredictionHistoryResponse)
def get_prediction_history(
    farm_id: int,
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
):
    farm: Farm = _get_owned_farm_or_404(farm_id, current_farmer, db)

    logs = (
        db.query(PredictionLog)
        .filter(PredictionLog.farm_id == farm.id)
        .order_by(PredictionLog.created_at.desc())
        .limit(30)  # last 30 predictions is plenty for a weekly-style view
        .all()
    )

    return {"entries": logs}