"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getFarmById, getFarmWeather, getFarmPrediction } from "@/lib/api";
import { Farm } from "@/types/farm";
import { Weather } from "@/types/weather";
import { Prediction } from "@/types/prediction";
import {
  ArrowLeft, Sprout, Mountain, LandPlot, Sparkles, MapPin, Calendar,
  Thermometer, Droplet, Cloud, Wind, Droplets, ShieldCheck, Lightbulb, Leaf,
} from "lucide-react";

export default function FarmDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { token, farmer, loading: authLoading } = useAuth();

  const [farm, setFarm] = useState<Farm | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [weather, setWeather] = useState<Weather | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [predictionLoading, setPredictionLoading] = useState(true);
  const [predictionError, setPredictionError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !farmer) {
      router.push("/login");
    }
  }, [authLoading, farmer, router]);

  useEffect(() => {
    if (!token) return;
    const farmId = Number(params.id);

    getFarmById(farmId, token)
      .then(setFarm)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load farm"))
      .finally(() => setLoading(false));
  }, [token, params.id]);

  useEffect(() => {
    if (!token) return;
    const farmId = Number(params.id);

    getFarmWeather(farmId, token)
      .then(setWeather)
      .catch((err) => setWeatherError(err instanceof Error ? err.message : "Failed to load weather"))
      .finally(() => setWeatherLoading(false));
  }, [token, params.id]);

  useEffect(() => {
    if (!token) return;
    const farmId = Number(params.id);

    getFarmPrediction(farmId, token)
      .then(setPrediction)
      .catch((err) => setPredictionError(err instanceof Error ? err.message : "Failed to load recommendation"))
      .finally(() => setPredictionLoading(false));
  }, [token, params.id]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-500">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-3">{error}</p>
          <a href="/dashboard" className="text-green-600 hover:underline">Back to Dashboard</a>
        </div>
      </div>
    );
  }

  if (!farm) return null;

  const needStyles =
    prediction?.irrigation_need === "High" ? { bg: "bg-red-50", border: "border-red-100", text: "text-red-700", icon: "bg-red-500" } :
    prediction?.irrigation_need === "Medium" ? { bg: "bg-amber-50", border: "border-amber-100", text: "text-amber-700", icon: "bg-amber-500" } :
    { bg: "bg-green-50", border: "border-green-100", text: "text-green-700", icon: "bg-green-500" };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <a href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-green-600 mb-5 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </a>

        {/* Farm Overview */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6">
            <div className="h-48 md:h-full rounded-xl bg-gradient-to-br from-green-400 via-green-500 to-emerald-600 relative overflow-hidden flex items-end p-4">
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "repeating-linear-gradient(135deg, transparent, transparent 10px, rgba(255,255,255,0.3) 10px, rgba(255,255,255,0.3) 12px)" }}></div>
              <div className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center relative z-10">
                <Leaf className="w-5 h-5 text-green-600" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold text-slate-900">{farm.farm_name}</h1>
              </div>
              <div className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-xs font-medium px-2.5 py-1 rounded-full mb-5">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> Active Farm
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Sprout className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Crop Type</p>
                    <p className="text-sm font-semibold text-slate-900">{farm.crop_type}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Mountain className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Soil Type</p>
                    <p className="text-sm font-semibold text-slate-900">{farm.soil_type}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <LandPlot className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Field Size</p>
                    <p className="text-sm font-semibold text-slate-900">{farm.field_area} acres</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-emerald-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Growth Stage</p>
                    <p className="text-sm font-semibold text-slate-900">{farm.growth_stage}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Location</p>
                    <p className="text-sm font-semibold text-slate-900">
                      {farm.village ? farm.village + ", " : ""}{farm.district}, {farm.state}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-rose-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-4 h-4 text-rose-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Date Created</p>
                    <p className="text-sm font-semibold text-slate-900">
                      {new Date(farm.created_at).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Live Weather */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-6">
          <div className="flex justify-between items-start mb-5">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">
                <Cloud className="w-4 h-4 text-blue-500" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900">Live Weather</h2>
                <p className="text-xs text-slate-400">Real-time weather updates for your farm location</p>
              </div>
            </div>
            {farm && (
              <span className="flex items-center gap-1 text-xs text-slate-400">
                <MapPin className="w-3 h-3" /> {farm.district}, {farm.state}
              </span>
            )}
          </div>

          {weatherLoading ? (
            <p className="text-sm text-slate-400">Loading weather...</p>
          ) : weatherError ? (
            <p className="text-sm text-red-500">{weatherError}</p>
          ) : weather ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
                <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Thermometer className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Temperature</p>
                  <p className="text-lg font-bold text-slate-900">{weather.temperature}°C</p>
                </div>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
                <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Droplet className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Humidity</p>
                  <p className="text-lg font-bold text-slate-900">{weather.humidity}%</p>
                </div>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
                <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Cloud className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Condition</p>
                  <p className="text-sm font-bold text-slate-900 capitalize">{weather.description}</p>
                </div>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
                <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Wind className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Wind Speed</p>
                  <p className="text-lg font-bold text-slate-900">{weather.wind_speed} m/s</p>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* AI Irrigation Recommendation */}
        <div className={`rounded-2xl shadow-sm border p-6 ${needStyles.bg} ${needStyles.border}`}>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-sm">
              <Droplets className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">AI Irrigation Recommendation</h2>
              <p className="text-xs text-slate-500">Based on weather, soil, crop stage and historical data</p>
            </div>
          </div>

          {predictionLoading ? (
            <p className="text-sm text-slate-400">Analyzing farm data...</p>
          ) : predictionError ? (
            <p className="text-sm text-red-500">{predictionError}</p>
          ) : prediction ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className={`md:col-span-1 bg-white rounded-xl p-4 border ${needStyles.border} flex items-center gap-3`}>
                <div className={`w-10 h-10 ${needStyles.icon} rounded-lg flex items-center justify-center flex-shrink-0`}>
                  <Droplet className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className={`font-bold ${needStyles.text}`}>{prediction.irrigation_need} Irrigation Needed</p>
                  <p className="text-xs text-slate-400">Recommended water level for optimal growth</p>
                </div>
              </div>

              <div className="bg-white rounded-xl p-4 border border-slate-100">
                <div className="flex items-center gap-2 mb-1">
                  <ShieldCheck className="w-4 h-4 text-green-600" />
                  <p className="text-xs text-slate-400">Confidence Score</p>
                </div>
                <p className="text-2xl font-bold text-slate-900">{(prediction.confidence * 100).toFixed(0)}%</p>
                <p className="text-xs text-slate-400 mt-0.5">Model confidence based on current conditions</p>
              </div>

              <div className="bg-white rounded-xl p-4 border border-slate-100">
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <p className="text-xs font-semibold text-slate-700">Tips for Better Results</p>
                </div>
                <ul className="text-xs text-slate-500 space-y-1 list-disc list-inside">
                  <li>Irrigate during early morning or late evening</li>
                  <li>Monitor soil moisture regularly</li>
                  <li>Ensure proper field drainage</li>
                </ul>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}