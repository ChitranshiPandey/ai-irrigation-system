"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getMyFarms, deleteFarm, getFarmWeather, getFarmPrediction } from "@/lib/api";
import { Farm } from "@/types/farm";
import { Weather } from "@/types/weather";
import { Prediction } from "@/types/prediction";
import {
  Sprout, TrendingUp, Droplets, Target, Cloud, Droplet,
  MapPin, Eye, Trash2, Plus, Calendar,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Tooltip } from "recharts";

const fieldGradients = [
  "from-green-400 to-green-600",
  "from-lime-400 to-green-500",
  "from-emerald-400 to-teal-600",
  "from-green-500 to-emerald-700",
];

export default function DashboardPage() {
  const { farmer, token, loading } = useAuth();
  const router = useRouter();

  const [farms, setFarms] = useState<Farm[]>([]);
  const [farmsLoading, setFarmsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [weather, setWeather] = useState<Weather | null>(null);
  const [prediction, setPrediction] = useState<Prediction | null>(null);

  useEffect(() => {
    if (!loading && !farmer) {
      router.push("/login");
    }
  }, [loading, farmer, router]);

  useEffect(() => {
    if (!token) return;

    getMyFarms(token)
      .then((data) => {
        setFarms(data);
        if (data.length > 0) {
          getFarmWeather(data[0].id, token).then(setWeather).catch(() => {});
          getFarmPrediction(data[0].id, token).then(setPrediction).catch(() => {});
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setFarmsLoading(false));
  }, [token]);

  async function handleDelete(farmId: number) {
    if (!token) return;
    try {
      await deleteFarm(farmId, token);
      setFarms(farms.filter((f) => f.id !== farmId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete farm");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  if (!farmer) return null;

  const needColor =
    prediction?.irrigation_need === "High" ? "bg-red-50 text-red-700" :
    prediction?.irrigation_need === "Medium" ? "bg-yellow-50 text-yellow-700" :
    "bg-green-50 text-green-700";

  const totalArea = farms.reduce((sum, f) => sum + f.field_area, 0);

  const fieldAreaChartData = farms.map((f) => ({
    name: f.farm_name.length > 10 ? f.farm_name.slice(0, 10) + "…" : f.farm_name,
    acres: f.field_area,
  }));

  const recentFarms = [...farms].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Welcome back, {farmer.full_name.split(" ")[0]}!</h1>
          <p className="text-gray-500 text-sm mt-1">Here is what is happening with your farms today.</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-md">{error}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center mb-2">
                  <Sprout className="w-5 h-5 text-green-600" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{farms.length}</p>
                <p className="text-xs text-gray-400">Active Farms</p>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center mb-2">
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{totalArea.toFixed(1)}</p>
                <p className="text-xs text-gray-400">Total Acres</p>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center mb-2">
                  <Droplets className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {prediction ? prediction.irrigation_need : "—"}
                </p>
                <p className="text-xs text-gray-400">Latest AI Recommendation</p>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="w-9 h-9 bg-orange-50 rounded-lg flex items-center justify-center mb-2">
                  <Target className="w-5 h-5 text-orange-600" />
                </div>
                <p className="text-2xl font-bold text-gray-900">76.85%</p>
                <p className="text-xs text-gray-400">Model Test Accuracy</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-900">My Farms</h2>
                <a href="/farms/new" className="flex items-center gap-1 bg-green-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-green-700 transition">
                  <Plus className="w-4 h-4" /> Add Farm
                </a>
              </div>

              {farmsLoading ? (
                <p className="text-gray-400 text-sm">Loading farms...</p>
              ) : farms.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-3">You have not added any farms yet.</p>
                  <a href="/farms/new" className="text-green-600 font-medium hover:underline">Add your first farm</a>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {farms.map((farm, i) => (
                    <div key={farm.id} className="border border-gray-100 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
                      <div className={`h-24 bg-gradient-to-br ${fieldGradients[i % fieldGradients.length]} relative`}>
                        <span className="absolute top-2 right-2 bg-white/90 text-green-700 text-xs font-medium px-2 py-1 rounded-full">
                          Active
                        </span>
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-gray-900 mb-2">{farm.farm_name}</h3>
                        <div className="text-xs text-gray-500 space-y-1 mb-3">
                          <p><span className="text-gray-400">Crop:</span> {farm.crop_type}</p>
                          <p><span className="text-gray-400">Soil:</span> {farm.soil_type}</p>
                          <p><span className="text-gray-400">Area:</span> {farm.field_area} acres</p>
                          <p className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {farm.district}, {farm.state}</p>
                        </div>
                        <div className="flex gap-2">
                          <a href={`/dashboard/farms/${farm.id}`} className="flex-1 flex items-center justify-center gap-1 border border-gray-200 text-gray-700 text-xs font-medium py-2 rounded-md hover:bg-gray-50">
                            <Eye className="w-3 h-3" /> View
                          </a>
                          <button onClick={() => handleDelete(farm.id)} className="flex-1 flex items-center justify-center gap-1 border border-red-100 text-red-600 text-xs font-medium py-2 rounded-md hover:bg-red-50">
                            <Trash2 className="w-3 h-3" /> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {farms.length > 0 && (
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Field Area by Farm</h2>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={fieldAreaChartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12, fill: "#9ca3af" }} axisLine={false} tickLine={false} label={{ value: "Acres", angle: -90, position: "insideLeft", fontSize: 12, fill: "#9ca3af" }} />
                    <Tooltip />
                    <Bar dataKey="acres" fill="#16a34a" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-gradient-to-br from-green-600 to-green-700 p-5 rounded-xl text-white">
              <div className="flex items-center gap-2 mb-4">
                <Cloud className="w-5 h-5" />
                <div>
                  <p className="font-semibold text-sm">Live Weather</p>
                  {farms[0] && <p className="text-xs text-green-100">{farms[0].district}, {farms[0].state}</p>}
                </div>
              </div>
              {weather ? (
                <>
                  <p className="text-4xl font-bold mb-1">{weather.temperature}°C</p>
                  <p className="text-green-100 text-sm mb-4 capitalize">{weather.description}</p>
                  <div className="grid grid-cols-3 gap-2 text-xs border-t border-green-500 pt-3">
                    <div>
                      <p className="text-green-200">Humidity</p>
                      <p className="font-semibold">{weather.humidity}%</p>
                    </div>
                    <div>
                      <p className="text-green-200">Wind</p>
                      <p className="font-semibold">{weather.wind_speed} m/s</p>
                    </div>
                    <div>
                      <p className="text-green-200">Rain</p>
                      <p className="font-semibold">{Math.round(weather.rain_probability * 100)}%</p>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-green-100 text-sm">{farms.length === 0 ? "Add a farm to see live weather" : "Loading..."}</p>
              )}
            </div>

            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center gap-2 mb-4">
                <Droplet className="w-5 h-5 text-green-600" />
                <h2 className="font-semibold text-gray-900">AI Irrigation Recommendation</h2>
              </div>

              {prediction ? (
                <>
                  <div className={`px-4 py-3 rounded-lg mb-3 flex justify-between items-center ${needColor}`}>
                    <span className="font-bold">{prediction.irrigation_need} Irrigation Needed</span>
                    <span className="text-xs bg-white/60 px-2 py-1 rounded-full font-medium">
                      Confidence: {(prediction.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                  {farms[0] && (
                    <a href={`/dashboard/farms/${farms[0].id}`} className="text-sm text-green-600 font-medium hover:underline">
                      View Full Recommendation →
                    </a>
                  )}
                </>
              ) : (
                <p className="text-sm text-gray-400">{farms.length === 0 ? "Add a farm to get a recommendation" : "Loading..."}</p>
              )}
            </div>

            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-gray-400" />
                <h2 className="font-semibold text-gray-900">Recently Added Farms</h2>
              </div>
              {recentFarms.length === 0 ? (
                <p className="text-sm text-gray-400">No farms added yet.</p>
              ) : (
                <div className="space-y-3">
                  {recentFarms.slice(0, 4).map((farm) => (
                    <div key={farm.id} className="flex justify-between items-center text-sm">
                      <div>
                        <p className="text-gray-900 font-medium">{farm.farm_name}</p>
                        <p className="text-gray-400 text-xs">{farm.crop_type} · {farm.district}</p>
                      </div>
                      <p className="text-gray-400 text-xs">
                        {new Date(farm.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}