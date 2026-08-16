import os
import joblib
import pandas as pd
import numpy as np

MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "ml", "model.pkl")

_bundle = joblib.load(MODEL_PATH)
_model_type = _bundle["model_type"]
_encoders = _bundle["encoders"]
_features = _bundle["features"]

if _model_type == "lstm":
    from tensorflow.keras.models import load_model
    LSTM_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "ml", "lstm_model.keras")
    _model = load_model(LSTM_PATH)
else:
    _model = _bundle["model"]

# Documented assumption: standard agricultural irrigation depth ranges (mm) per category
DEPTH_MM = {"Low": 10, "Medium": 20, "High": 32}
NEXT_IRRIGATION_DAYS = {"Low": 6, "Medium": 3, "High": 1}

# Mapping the model's Low/Medium/High output into a simple Yes/No decision
IRRIGATION_REQUIRED = {"Low": False, "Medium": True, "High": True}
URGENCY_LABEL = {"Low": "Not urgent", "Medium": "Moderate", "High": "Urgent"}


def _recommended_time(temperature: float) -> str:
    if temperature >= 30:
        return "Early morning, 6:00 AM - 8:00 AM"
    return "Morning or early evening, 6:00 AM - 9:00 AM"


def predict_irrigation_need(
    soil_type: str, crop_type: str, growth_stage: str,
    temperature: float, humidity: float, rainfall_mm: float,
    wind_speed_kmh: float, field_area_hectare: float,
) -> dict:
    input_row = {
        "Soil_Type": soil_type, "Crop_Type": crop_type, "Crop_Growth_Stage": growth_stage,
        "Temperature_C": temperature, "Humidity": humidity, "Rainfall_mm": rainfall_mm,
        "Wind_Speed_kmh": wind_speed_kmh, "Field_Area_hectare": field_area_hectare,
    }
    df = pd.DataFrame([input_row])

    for col in ["Soil_Type", "Crop_Type", "Crop_Growth_Stage"]:
        encoder = _encoders[col]
        try:
            df[col] = encoder.transform(df[col])
        except ValueError:
            df[col] = -1

    df = df[_features]

    if _model_type == "lstm":
        X = df.values.astype(float).reshape((1, 1, len(_features)))
        probabilities = _model.predict(X, verbose=0)[0]
        prediction_encoded = int(np.argmax(probabilities))
    else:
        prediction_encoded = _model.predict(df)[0]
        probabilities = _model.predict_proba(df)[0]

    confidence = float(max(probabilities))
    target_encoder = _encoders["target"]
    irrigation_need = target_encoder.inverse_transform([prediction_encoded])[0]

    # This is the REAL farmer's field size, pulled from the database — never from the training dataset
    depth_mm = DEPTH_MM.get(irrigation_need, 20)
    water_liters = round(depth_mm * field_area_hectare * 10000, 1)

    is_irrigation_required = IRRIGATION_REQUIRED.get(irrigation_need, True)

    return {
        "irrigation_required": is_irrigation_required,
        "urgency": URGENCY_LABEL.get(irrigation_need, irrigation_need),
        "irrigation_need": irrigation_need,  # keep the raw category too, useful for your own reference/debugging
        "confidence": round(confidence, 2),
        "water_liters": water_liters if is_irrigation_required else 0,
        "recommended_time": _recommended_time(temperature) if is_irrigation_required else None,
        "next_irrigation_in_days": NEXT_IRRIGATION_DAYS.get(irrigation_need, 3),
    }






















































# import os
# import joblib
# import pandas as pd
# import numpy as np

# MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "ml", "model.pkl")

# _bundle = joblib.load(MODEL_PATH)
# _model_type = _bundle["model_type"]
# _encoders = _bundle["encoders"]
# _features = _bundle["features"]

# if _model_type == "lstm":
#     from tensorflow.keras.models import load_model
#     LSTM_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "ml", "lstm_model.keras")
#     _model = load_model(LSTM_PATH)
# else:
#     _model = _bundle["model"]

# DEPTH_MM = {"Low": 10, "Medium": 20, "High": 32}
# NEXT_IRRIGATION_DAYS = {"Low": 6, "Medium": 3, "High": 1}


# def _recommended_time(temperature: float) -> str:
#     if temperature >= 30:
#         return "Early morning, 6:00 AM - 8:00 AM"
#     return "Morning or early evening, 6:00 AM - 9:00 AM"


# def predict_irrigation_need(
#     soil_type: str, crop_type: str, growth_stage: str,
#     temperature: float, humidity: float, rainfall_mm: float,
#     wind_speed_kmh: float, field_area_hectare: float,
# ) -> dict:
#     input_row = {
#         "Soil_Type": soil_type, "Crop_Type": crop_type, "Crop_Growth_Stage": growth_stage,
#         "Temperature_C": temperature, "Humidity": humidity, "Rainfall_mm": rainfall_mm,
#         "Wind_Speed_kmh": wind_speed_kmh, "Field_Area_hectare": field_area_hectare,
#     }
#     df = pd.DataFrame([input_row])

#     for col in ["Soil_Type", "Crop_Type", "Crop_Growth_Stage"]:
#         encoder = _encoders[col]
#         try:
#             df[col] = encoder.transform(df[col])
#         except ValueError:
#             df[col] = -1

#     df = df[_features]

#     if _model_type == "lstm":
#         X = df.values.astype(float).reshape((1, 1, len(_features)))
#         probabilities = _model.predict(X, verbose=0)[0]
#         prediction_encoded = int(np.argmax(probabilities))
#     else:
#         prediction_encoded = _model.predict(df)[0]
#         probabilities = _model.predict_proba(df)[0]

#     confidence = float(max(probabilities))
#     target_encoder = _encoders["target"]
#     irrigation_need = target_encoder.inverse_transform([prediction_encoded])[0]

#     depth_mm = DEPTH_MM.get(irrigation_need, 20)
#     water_liters = round(depth_mm * field_area_hectare * 10000, 1)

#     return {
#         "irrigation_need": irrigation_need,
#         "confidence": round(confidence, 2),
#         "water_liters": water_liters,
#         "recommended_time": _recommended_time(temperature),
#         "next_irrigation_in_days": NEXT_IRRIGATION_DAYS.get(irrigation_need, 3),
#     }












































