from apscheduler.schedulers.background import BackgroundScheduler
from app.database.session import SessionLocal
from app.models.farm import Farm
from app.services.weather_service import get_weather_by_location
from app.services.prediction_service import predict_irrigation_need
from app.services.alert_engine import check_and_send_alerts

scheduler = BackgroundScheduler()


def check_all_farms():
    """
    Runs on a schedule, independent of any user viewing the app.
    Loops every farm, generates a fresh prediction, and lets the
    existing alert engine decide whether to notify -- exactly the
    same logic used when a farmer manually views a farm.
    """
    db = SessionLocal()
    try:
        farms = db.query(Farm).all()
        for farm in farms:
            try:
                weather = get_weather_by_location(farm.district, farm.state)
                field_area_hectare = farm.field_area * 0.4047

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

                check_and_send_alerts(
                    farm, result["irrigation_need"], result["water_liters"], db,
                    temperature=weather["temperature"],
                )
            except Exception:
                # One farm failing (bad weather data, etc.) should never
                # stop the rest of the batch from being checked.
                continue
    finally:
        db.close()


def start_scheduler():
    scheduler.add_job(check_all_farms, "interval", minutes=30, id="check_all_farms")
    scheduler.start()


def stop_scheduler():
    scheduler.shutdown(wait=False)