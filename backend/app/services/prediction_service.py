import os
import joblib
import pandas as pd

MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "ml", "model.pkl")

_bundle = joblib.load(MODEL_PATH)
_model = _bundle["model"]
_encoders = _bundle["encoders"]
_features = _bundle["features"]


def predict_irrigation_need(
    soil_type: str,
    crop_type: str,
    growth_stage: str,
    temperature: float,
    humidity: float,
    rainfall_mm: float,
    wind_speed_kmh: float,
    field_area_hectare: float,
) -> dict:
    """
    Takes real farm + weather data, encodes it the same way as training data,
    and returns the model's predicted irrigation need with a confidence score.
    """
    input_row = {
        "Soil_Type": soil_type,
        "Crop_Type": crop_type,
        "Crop_Growth_Stage": growth_stage,
        "Temperature_C": temperature,
        "Humidity": humidity,
        "Rainfall_mm": rainfall_mm,
        "Wind_Speed_kmh": wind_speed_kmh,
        "Field_Area_hectare": field_area_hectare,
    }

    df = pd.DataFrame([input_row])

    # Encode categorical fields using the SAME encoders from training
    for col in ["Soil_Type", "Crop_Type", "Crop_Growth_Stage"]:
        encoder = _encoders[col]
        try:
            df[col] = encoder.transform(df[col])
        except ValueError:
            # Value wasn't seen during training (e.g. a brand new crop type)
            df[col] = -1

    df = df[_features]  # ensure correct column order

    prediction_encoded = _model.predict(df)[0]
    probabilities = _model.predict_proba(df)[0]
    confidence = float(max(probabilities))

    target_encoder = _encoders["target"]
    irrigation_need = target_encoder.inverse_transform([prediction_encoded])[0]

    return {
        "irrigation_need": irrigation_need,
        "confidence": round(confidence, 2),
    }