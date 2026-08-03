from pydantic import BaseModel


class WeatherResponse(BaseModel):
    temperature: float
    humidity: int
    condition: str
    description: str
    wind_speed: float
    rain_probability: float
    location_name: str