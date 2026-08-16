from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.session import Base, engine
from app.database import __init__
from app.api.auth_routes import router as auth_router
from app.api.farm_routes import router as farm_router
from app.api.weather_routes import router as weather_router
from app.api.prediction_routes import router as prediction_router
from app.api.translation_routes import router as translation_router

app = FastAPI(
    title="AI-Based Irrigation Management System",
    version="1.0.0"
)

# Allow the Next.js frontend to call this API during local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(auth_router)
app.include_router(farm_router)
app.include_router(weather_router)
app.include_router(prediction_router)
app.include_router(translation_router)

@app.get("/")
def home():
    return {
        "status": "success",
        "message": "AI Irrigation Backend is Running 🚀"
    }