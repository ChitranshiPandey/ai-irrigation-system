import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
import joblib
import os

# Load the dataset
DATASET_PATH = os.path.join(os.path.dirname(__file__), "..", "dataset", "irrigation_prediction.csv")
df = pd.read_csv(DATASET_PATH)

# Select only the columns our app can actually supply at prediction time
FEATURE_COLUMNS = [
    "Soil_Type",
    "Crop_Type",
    "Crop_Growth_Stage",
    "Temperature_C",
    "Humidity",
    "Rainfall_mm",
    "Wind_Speed_kmh",
    "Field_Area_hectare",
]
TARGET_COLUMN = "Irrigation_Need"

df = df[FEATURE_COLUMNS + [TARGET_COLUMN]]

# Encode categorical (text) columns into numbers — models only understand numbers
categorical_columns = ["Soil_Type", "Crop_Type", "Crop_Growth_Stage"]
encoders = {}

for col in categorical_columns:
    encoder = LabelEncoder()
    df[col] = encoder.fit_transform(df[col])
    encoders[col] = encoder  # save each encoder so we can reuse the same mapping later

# Encode the target too (Low/Medium/High -> 0/1/2)
target_encoder = LabelEncoder()
df[TARGET_COLUMN] = target_encoder.fit_transform(df[TARGET_COLUMN])
encoders["target"] = target_encoder

# Split features (X) from target (y)
X = df[FEATURE_COLUMNS]
y = df[TARGET_COLUMN]

# Split into training data (80%) and testing data (20%)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# Train a Random Forest model
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# Check how well it performs on unseen test data
predictions = model.predict(X_test)
accuracy = accuracy_score(y_test, predictions)
print(f"Model accuracy on test data: {accuracy:.2%}")

# Save the trained model AND the encoders together
MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")
joblib.dump({"model": model, "encoders": encoders, "features": FEATURE_COLUMNS}, MODEL_PATH)

print(f"Model saved to {MODEL_PATH}")