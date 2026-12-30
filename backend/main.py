import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.session import Base, engine
from app.database import __init__
from app.api.auth_routes import router as auth_router
from app.api.farm_routes import router as farm_router
from app.api.weather_routes import router as weather_router
from app.api.prediction_routes import router as prediction_router
from app.api.translation_routes import router as translation_router
from app.api.tts_routes import router as tts_router
from app.api.notification_routes import router as notification_router
from app.services.scheduler_service import start_scheduler, stop_scheduler

app = FastAPI(
    title="AI-Based Irrigation Management System",
    version="1.0.0"
)


@app.on_event("startup")
def on_startup():
    start_scheduler()


@app.on_event("shutdown")
def on_shutdown():
    stop_scheduler()


# Local frontend, plus the live one set through the FRONTEND_URL variable
allowed_origins = ["http://localhost:3000"]
frontend_url = os.getenv("FRONTEND_URL")
if frontend_url:
    allowed_origins.append(frontend_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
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
app.include_router(tts_router)
app.include_router(notification_router)


@app.get("/")
def home():
    return {
        "status": "success",
        "message": "AI Irrigation Backend is Running"
    }


















# from fastapi import FastAPI
# from fastapi.middleware.cors import CORSMiddleware

# from app.database.session import Base, engine
# from app.database import __init__
# from app.api.auth_routes import router as auth_router
# from app.api.farm_routes import router as farm_router
# from app.api.weather_routes import router as weather_router
# from app.api.prediction_routes import router as prediction_router
# from app.api.translation_routes import router as translation_router
# from app.api.tts_routes import router as tts_router
# from app.api.notification_routes import router as notification_router
# from app.services.scheduler_service import start_scheduler, stop_scheduler

# app = FastAPI(
#     title="AI-Based Irrigation Management System",
#     version="1.0.0"
# )

# @app.on_event("startup")
# def on_startup():
#     start_scheduler()


# @app.on_event("shutdown")
# def on_shutdown():
#     stop_scheduler()

# # Allow the Next.js frontend to call this API during local development
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:3000"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# Base.metadata.create_all(bind=engine)

# app.include_router(auth_router)
# app.include_router(farm_router)
# app.include_router(weather_router)
# app.include_router(prediction_router)
# app.include_router(translation_router)
# app.include_router(tts_router)
# app.include_router(notification_router)

# @app.get("/")
# def home():
#     return {
#         "status": "success",
#         "message": "AI Irrigation Backend is Running 🚀"
#     }