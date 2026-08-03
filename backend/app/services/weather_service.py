import requests
from fastapi import HTTPException, status

from app.core.config import settings

OPENWEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5/weather"


def get_weather_by_location(district: str, state: str) -> dict:
    """
    Fetches current weather for a location using OpenWeather's API.
    We search by "district, state, country code" for better accuracy
    since many Indian district/village names repeat across states.
    """
    query = f"{district},{state},IN"

    params = {
        "q": query,
        "appid": settings.OPENWEATHER_API_KEY,
        "units": "metric",  # Celsius instead of Kelvin
    }

    response = requests.get(OPENWEATHER_BASE_URL, params=params, timeout=10)

    if response.status_code == 404:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Weather data not found for {district}, {state}"
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to fetch weather data. Please try again."
        )

    data = response.json()

    return {
        "temperature": data["main"]["temp"],
        "humidity": data["main"]["humidity"],
        "condition": data["weather"][0]["main"],
        "description": data["weather"][0]["description"],
        "wind_speed": data["wind"]["speed"],
        "rain_probability": data.get("rain", {}).get("1h", 0),
        "location_name": data.get("name", district),
    }