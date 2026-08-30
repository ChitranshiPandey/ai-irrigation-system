# 🌱 AI-Based Irrigation Management System

### Predictive Water Scheduling & Crop Optimization

A full-stack **AI-powered irrigation management platform** designed to help farmers make smarter and more data-driven irrigation decisions.

The system combines **farm information, crop and soil details, real-time weather conditions, and machine learning** to estimate irrigation requirements and provide intelligent recommendations for efficient water management.

---

## 📌 Project Overview

Agriculture requires efficient water management, but traditional irrigation practices often depend on fixed schedules or manual estimation.

Water requirements can vary depending on:

* 🌾 Crop type
* 🌱 Soil type
* 📍 Farm location
* 🌡️ Temperature
* 💧 Humidity
* 🌧️ Rain conditions
* 💨 Wind conditions

The proposed system addresses this problem by collecting farm-specific information and combining it with real-time weather data and machine learning predictions.

### Core Idea

```text
Farm Information
       +
Real-Time Weather
       +
Machine Learning
       ↓
Irrigation Prediction
       ↓
Smart Irrigation Recommendation
```

---

# ✨ Features

## 🔐 Authentication

* User registration
* Secure login
* JWT-based authentication
* Password hashing using Bcrypt
* Protected dashboard and APIs

---

## 🚜 Farm Management

Users can manage their farms through the dashboard.

* Add new farms
* Edit farm details
* Delete farms
* View multiple farms
* Store farm location
* Select crop type
* Select soil type
* View farm-specific information

---

## 🌦️ Real-Time Weather

The system integrates the **OpenWeather API** to retrieve weather information based on the farm location.

Weather information includes:

* 🌡️ Temperature
* 💧 Humidity
* 🌧️ Rain probability
* 💨 Wind speed
* ☁️ Current weather conditions

Weather data is used as an important input for irrigation analysis.

---

## 🤖 AI Irrigation Prediction

The system uses a trained machine learning model to estimate irrigation requirements.

The prediction considers relevant agricultural and environmental parameters and generates an irrigation recommendation for the selected farm.

### Prediction Flow

```text
Crop + Soil + Farm Data
          ↓
    Weather Data
          ↓
  Data Preprocessing
          ↓
   ML Model Prediction
          ↓
 Irrigation Requirement
          ↓
 Smart Recommendation
```

---

## 📊 Farmer Dashboard

The dashboard provides a centralized interface for managing and monitoring farms.

It allows users to:

* View their farms
* Check current weather
* Access farm information
* View irrigation recommendations
* Navigate between different sections of the application

---

## 📱 Responsive Interface

The application is designed with a responsive user interface that works across:

* 💻 Desktop
* 💻 Laptop
* 📱 Mobile
* 📟 Tablet

The interface uses **Next.js, React, TypeScript and Tailwind CSS**.

---

# 🧠 Machine Learning

Machine learning is used to predict irrigation requirements based on agricultural and environmental data.

## ML Workflow

```text
Input Data
   │
   ├── Crop Information
   ├── Soil Information
   ├── Farm Location
   └── Weather Conditions
          │
          ▼
   Data Preprocessing
          │
          ▼
   Feature Preparation
          │
          ▼
   Trained ML Model
          │
          ▼
   Irrigation Prediction
          │
          ▼
   Recommendation
```

### ML Technologies

* **Scikit-learn** — Machine learning
* **Pandas** — Data processing
* **NumPy** — Numerical computation
* **Pickle / Joblib** — Model storage

The trained model is integrated into the backend and used to generate predictions through the application.

---

# 🏗️ System Architecture

```text
                    👨‍🌾 Farmer
                        │
                        ▼
              ┌──────────────────┐
              │     Frontend     │
              │ Next.js + React  │
              │ TypeScript       │
              │ Tailwind CSS     │
              └────────┬─────────┘
                       │
                    REST API
                       │
                       ▼
              ┌──────────────────┐
              │     Backend      │
              │     FastAPI      │
              │     Python       │
              └───────┬──────────┘
                      │
             ┌────────┼─────────┐
             ▼        ▼         ▼
        PostgreSQL   ML Model   Weather API
                              │
                         OpenWeather
```

---

# 🛠️ Technology Stack

| Layer            | Technology                  |
| ---------------- | --------------------------- |
| Frontend         | Next.js, React, TypeScript  |
| Styling          | Tailwind CSS                |
| Backend          | Python, FastAPI             |
| ORM              | SQLAlchemy                  |
| Database         | PostgreSQL                  |
| Machine Learning | Scikit-learn, Pandas, NumPy |
| Authentication   | JWT, Bcrypt                 |
| Weather API      | OpenWeather API             |

---

# 📂 Project Structure

```text
AI-Based-Irrigation-Management-System/
│
├── backend/
│   │
│   ├── app/
│   │   ├── api/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── services/
│   │
│   ├── dataset/
│   ├── ml/
│   ├── main.py
│   └── requirements.txt
│
├── frontend/
│   │
│   ├── app/
│   ├── components/
│   ├── context/
│   ├── data/
│   ├── lib/
│   ├── public/
│   ├── types/
│   └── package.json
│
└── README.md
```

---

# 🚀 Getting Started

## Prerequisites

Make sure the following are installed:

* Python 3.10+
* Node.js
* PostgreSQL
* Git

---

## 1. Clone the Repository

```bash
git clone <repository-url>

cd AI-Based-Irrigation-Management-System
```

---

## 2. Backend Setup

Navigate to the backend:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

Backend runs at:

```text
http://localhost:8000
```

---

## 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:3000
```

---

# 🔑 Environment Variables

Create a `.env` file inside the `backend` directory.

Example:

```env
DATABASE_URL=your_postgresql_database_url
SECRET_KEY=your_secret_key
OPENWEATHER_API_KEY=your_openweather_api_key
```

> ⚠️ Do not commit your `.env` file, database credentials, passwords, or API keys to GitHub.

---

# 📚 API Documentation

The backend is developed using **FastAPI**, which automatically provides interactive API documentation.

After starting the backend, open:

### Swagger UI

```text
http://localhost:8000/docs
```

The API documentation can be used to test and explore the available endpoints.

### Main API functionality

* 🔐 Authentication
* 🚜 Farm Management
* 🌦️ Weather Data
* 🤖 Irrigation Prediction

---

# 🗄️ Database

The project uses **PostgreSQL** for storing application data.

The database manages information related to:

* Users
* Farms
* Crop details
* Soil information
* Farm locations
* Application data

**SQLAlchemy** is used as the ORM for interacting with the PostgreSQL database.

---

# 🔐 Security

The application implements basic security mechanisms to protect user data.

### JWT Authentication

JSON Web Tokens are used to authenticate users and protect restricted APIs.

### Password Protection

User passwords are securely hashed using **Bcrypt** rather than being stored as plain text.

### Protected Resources

Authenticated users can access their dashboard and manage their farm-related information.

---

# 📸 Application Screens

The final application includes:

### 🏠 Landing Page

Introduction to the irrigation management platform.

### 🔐 Authentication

Registration and login interface.

### 📊 Dashboard

Centralized view of farms and important information.

### 🚜 Farm Management

Create and manage farm details.

### 🌦️ Weather

View real-time weather conditions for farms.

### 🤖 Irrigation Prediction

View machine learning-based irrigation requirements and recommendations.

> Add screenshots of these pages here to make the GitHub repository more visually appealing.

---

# 🔄 Complete System Workflow

```text
        👨‍🌾 Farmer
            │
            ▼
     Register / Login
            │
            ▼
        Dashboard
            │
            ▼
       Select Farm
            │
            ▼
   Crop + Soil + Location
            │
            ▼
     Real-Time Weather
            │
            ▼
    Data Preprocessing
            │
            ▼
     Machine Learning
            │
            ▼
   Irrigation Prediction
            │
            ▼
   💧 Smart Recommendation
```

---

# 🌱 Benefits

### 💧 Efficient Water Management

Helps farmers make irrigation decisions based on actual farm and weather conditions.

### 🌦️ Weather-Aware Irrigation

Uses current weather information instead of relying only on fixed irrigation schedules.

### 🤖 Data-Driven Decisions

Machine learning helps transform agricultural data into useful irrigation recommendations.

### 🚜 Farm-Specific Analysis

Recommendations are generated using information associated with the selected farm.

### 📱 Easy Accessibility

A responsive web interface makes the system accessible from different devices.

---

# 🔮 Future Enhancements

The system can be extended with:

* 🌐 **Regional Language Support**
* 🎙️ **Voice Assistant for Farmers**
* 📈 **Historical Irrigation Analytics**
* 📱 **Progressive Web App (PWA)**
* 📡 **IoT Soil-Moisture Sensors**
* 🔔 **Smart Irrigation Notifications**
* ☁️ **Cloud Deployment**
* 🧠 **Advanced ML & Time-Series Prediction**

---

# 📊 Project Goals

The project aims to demonstrate how modern technologies can be combined to solve a real-world agricultural problem.

```text
Artificial Intelligence
          +
Machine Learning
          +
Weather Data
          +
Farm Information
          ↓
   Smart Irrigation
          ↓
 Efficient Water Usage
          ↓
 Sustainable Agriculture 🌱
```

---

# 👩‍💻 Developer

### **Chitranshi Pandey**

**Infosys Springboard Internship 2026**

### Project

**AI-Based Irrigation Management System for Predictive Water Scheduling and Crop Optimization**

---

# 📄 License

This project is developed for **educational, research, and internship purposes**.

---

<div align="center">

### 🌱 Smart Irrigation • Efficient Water Management • Sustainable Agriculture 💧

</div>
