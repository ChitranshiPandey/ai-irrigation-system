import time
import json
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
import joblib
import os

import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense

DATASET_PATH = os.path.join(os.path.dirname(__file__), "..", "dataset", "irrigation_prediction.csv")
df = pd.read_csv(DATASET_PATH)
print(f"Dataset loaded: {df.shape[0]} rows, {df.shape[1]} columns")

FEATURE_COLUMNS = [
    "Soil_Type", "Crop_Type", "Crop_Growth_Stage",
    "Temperature_C", "Humidity", "Rainfall_mm",
    "Wind_Speed_kmh", "Field_Area_hectare",
]
TARGET_COLUMN = "Irrigation_Need"
df = df[FEATURE_COLUMNS + [TARGET_COLUMN]]

numeric_cols = ["Temperature_C", "Humidity", "Rainfall_mm", "Wind_Speed_kmh", "Field_Area_hectare"]
for col in numeric_cols:
    df[col] = df[col].fillna(df[col].median())

categorical_columns = ["Soil_Type", "Crop_Type", "Crop_Growth_Stage"]
for col in categorical_columns:
    df[col] = df[col].fillna(df[col].mode()[0])

df = df.dropna(subset=[TARGET_COLUMN])

encoders = {}
for col in categorical_columns:
    encoder = LabelEncoder()
    df[col] = encoder.fit_transform(df[col])
    encoders[col] = encoder

target_encoder = LabelEncoder()
df[TARGET_COLUMN] = target_encoder.fit_transform(df[TARGET_COLUMN])
encoders["target"] = target_encoder

X = df[FEATURE_COLUMNS].values.astype(float)
y = df[TARGET_COLUMN].values
num_classes = len(target_encoder.classes_)

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
print(f"Train size: {len(X_train)}, Test size: {len(X_test)}")

results = {}

def evaluate_model(name, y_true, y_pred, train_time, predict_time):
    results[name] = {
        "accuracy": accuracy_score(y_true, y_pred),
        "precision": precision_score(y_true, y_pred, average="weighted", zero_division=0),
        "recall": recall_score(y_true, y_pred, average="weighted", zero_division=0),
        "f1_score": f1_score(y_true, y_pred, average="weighted", zero_division=0),
        "train_time_sec": train_time,
        "predict_time_sec": predict_time,
    }
    print(f"\n{name}:")
    for k, v in results[name].items():
        print(f"  {k}: {v:.4f}" if isinstance(v, float) else f"  {k}: {v}")

# Random Forest
t0 = time.time()
rf_model = RandomForestClassifier(n_estimators=100, random_state=42)
rf_model.fit(X_train, y_train)
rf_train_time = time.time() - t0
t0 = time.time()
rf_preds = rf_model.predict(X_test)
rf_predict_time = time.time() - t0
evaluate_model("Random Forest", y_test, rf_preds, rf_train_time, rf_predict_time)

# Gradient Boosting
t0 = time.time()
gb_model = GradientBoostingClassifier(n_estimators=100, random_state=42)
gb_model.fit(X_train, y_train)
gb_train_time = time.time() - t0
t0 = time.time()
gb_preds = gb_model.predict(X_test)
gb_predict_time = time.time() - t0
evaluate_model("Gradient Boosting", y_test, gb_preds, gb_train_time, gb_predict_time)

# LSTM (tabular data reshaped as 1-timestep sequences; tree models expected to win)
X_train_lstm = X_train.reshape((X_train.shape[0], 1, X_train.shape[1]))
X_test_lstm = X_test.reshape((X_test.shape[0], 1, X_test.shape[1]))
t0 = time.time()
lstm_model = Sequential([
    LSTM(32, input_shape=(1, X_train.shape[1])),
    Dense(16, activation="relu"),
    Dense(num_classes, activation="softmax"),
])
lstm_model.compile(optimizer="adam", loss="sparse_categorical_crossentropy", metrics=["accuracy"])
lstm_model.fit(X_train_lstm, y_train, epochs=30, batch_size=16, verbose=0)
lstm_train_time = time.time() - t0
t0 = time.time()
lstm_probs = lstm_model.predict(X_test_lstm, verbose=0)
lstm_preds = np.argmax(lstm_probs, axis=1)
lstm_predict_time = time.time() - t0
evaluate_model("LSTM", y_test, lstm_preds, lstm_train_time, lstm_predict_time)

best_name = max(results, key=lambda name: results[name]["accuracy"])
print(f"\n{'='*40}\nBEST MODEL: {best_name} (accuracy: {results[best_name]['accuracy']:.2%})\n{'='*40}")

model_map = {"Random Forest": rf_model, "Gradient Boosting": gb_model, "LSTM": lstm_model}
best_model = model_map[best_name]

MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")
COMPARISON_PATH = os.path.join(os.path.dirname(__file__), "model_comparison.json")

if best_name == "LSTM":
    lstm_model.save(os.path.join(os.path.dirname(__file__), "lstm_model.keras"))
    joblib.dump({"model_type": "lstm", "encoders": encoders, "features": FEATURE_COLUMNS}, MODEL_PATH)
else:
    joblib.dump({"model_type": "sklearn", "model": best_model, "encoders": encoders, "features": FEATURE_COLUMNS}, MODEL_PATH)

with open(COMPARISON_PATH, "w") as f:
    json.dump(results, f, indent=2)

print(f"\nBest model saved to {MODEL_PATH}")
print(f"Full comparison saved to {COMPARISON_PATH}")
















































# import pandas as pd
# from sklearn.ensemble import RandomForestClassifier
# from sklearn.preprocessing import LabelEncoder
# from sklearn.model_selection import train_test_split
# from sklearn.metrics import accuracy_score
# import joblib
# import os

# # Load the dataset
# DATASET_PATH = os.path.join(os.path.dirname(__file__), "..", "dataset", "irrigation_prediction.csv")
# df = pd.read_csv(DATASET_PATH)

# # Select only the columns our app can actually supply at prediction time
# FEATURE_COLUMNS = [
#     "Soil_Type",
#     "Crop_Type",
#     "Crop_Growth_Stage",
#     "Temperature_C",
#     "Humidity",
#     "Rainfall_mm",
#     "Wind_Speed_kmh",
#     "Field_Area_hectare",
# ]
# TARGET_COLUMN = "Irrigation_Need"

# df = df[FEATURE_COLUMNS + [TARGET_COLUMN]]

# # Encode categorical (text) columns into numbers — models only understand numbers
# categorical_columns = ["Soil_Type", "Crop_Type", "Crop_Growth_Stage"]
# encoders = {}

# for col in categorical_columns:
#     encoder = LabelEncoder()
#     df[col] = encoder.fit_transform(df[col])
#     encoders[col] = encoder  # save each encoder so we can reuse the same mapping later

# # Encode the target too (Low/Medium/High -> 0/1/2)
# target_encoder = LabelEncoder()
# df[TARGET_COLUMN] = target_encoder.fit_transform(df[TARGET_COLUMN])
# encoders["target"] = target_encoder

# # Split features (X) from target (y)
# X = df[FEATURE_COLUMNS]
# y = df[TARGET_COLUMN]

# # Split into training data (80%) and testing data (20%)
# X_train, X_test, y_train, y_test = train_test_split(
#     X, y, test_size=0.2, random_state=42
# )

# # Train a Random Forest model
# model = RandomForestClassifier(n_estimators=100, random_state=42)
# model.fit(X_train, y_train)

# # Check how well it performs on unseen test data
# predictions = model.predict(X_test)
# accuracy = accuracy_score(y_test, predictions)
# print(f"Model accuracy on test data: {accuracy:.2%}")

# # Save the trained model AND the encoders together
# MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")
# joblib.dump({"model": model, "encoders": encoders, "features": FEATURE_COLUMNS}, MODEL_PATH)

# print(f"Model saved to {MODEL_PATH}")