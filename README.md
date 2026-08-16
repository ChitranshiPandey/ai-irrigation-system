# 🌱 AI-Based Irrigation Management System

An intelligent full-stack web application that helps farmers make data-driven irrigation decisions using machine learning and real-time weather forecasting.

---

## 📌 Project Overview

The AI-Based Irrigation Management System is designed to optimize water usage and improve crop productivity by providing smart irrigation recommendations based on:

- 🌦️ Live Weather Data
- 🌾 Crop Type
- 🌱 Soil Type
- 📍 Farm Location
- 📊 Machine Learning Prediction

The platform enables farmers to manage multiple farms, monitor weather conditions, and receive AI-powered irrigation recommendations through an intuitive web interface.

---

# ✨ Features

### 🔐 Authentication
- User Registration
- Secure Login
- JWT Authentication
- Protected Dashboard

### 🚜 Farm Management
- Add New Farm
- Edit Farm Details
- Delete Farm
- View Multiple Farms
- Farm Dashboard

### 🌦️ Weather Integration
- Real-time Weather Data
- Temperature
- Humidity
- Rain Probability
- Wind Speed

### 🤖 AI Irrigation Prediction
- Machine Learning Based Prediction
- Water Requirement Estimation
- Irrigation Recommendation
- Crop-specific Suggestions

### 📱 Responsive Interface
- Mobile Friendly
- Modern Dashboard
- Clean UI
- Easy Navigation

---

# 🛠 Tech Stack

## Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS

## Backend

- FastAPI
- Python
- SQLAlchemy

## Database

- PostgreSQL

## Machine Learning

- Scikit-learn
- Pandas
- NumPy
- Pickle Model

## APIs

- OpenWeather API

---

# 📂 Project Structure

```
AI-Based-Irrigation-Management-System/
│
├── backend/
│   ├── app/
│   ├── api/
│   ├── database/
│   ├── models/
│   ├── schemas/
│   ├── services/
│   ├── ml/
│   ├── dataset/
│   ├── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── context/
│   ├── data/
│   ├── lib/
│   ├── public/
│   ├── types/
│   ├── package.json
│   └── next.config.ts
│
└── README.md
```

---

# 🚀 Installation

## Clone Repository

```bash
git clone <repository-url>
```

## Backend Setup

```bash
cd backend

python -m venv venv

venv\Scripts\activate

pip install -r requirements.txt

uvicorn main:app --reload
```

Backend runs on:

```
http://127.0.0.1:8000
```

---

## Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend runs on:

```
http://localhost:3000
```

---

http://localhost:8000/docs  //use this when opening swapper

# 📊 Machine Learning Workflow

```
Farmer Input
      │
      ▼
Farm Information
      │
      ▼
Weather API
      │
      ▼
Data Preprocessing
      │
      ▼
Machine Learning Model
      │
      ▼
Irrigation Prediction
      │
      ▼
Recommendation Display
```

---

# 🌍 Future Enhancements

- 🌐 Multi-language Support
- 🎙 Voice Assistant
- 📈 Historical Analytics
- 📱 Progressive Web App (PWA)
- ☁ Cloud Deployment
- 📡 IoT Sensor Integration
- 📊 Advanced Dashboard

---

# 👩‍💻 Developed By

**Chitranshi Pandey**

Infosys Springboard Internship 2026

AI-Based Irrigation Management System for Predictive Water Scheduling and Crop Optimization

---

# 📄 License

This project is developed for learning, research, and internship purposes.