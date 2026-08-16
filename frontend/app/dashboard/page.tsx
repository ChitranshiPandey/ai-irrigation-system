"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { getMyFarms, deleteFarm, getFarmWeather, getFarmPrediction } from "@/lib/api";
import { useTranslatedText } from "@/hooks/useTranslatedText";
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

function TranslatedFarmName({ name }: { name: string }) {
  const translated = useTranslatedText(name);
  return <>{translated}</>;
}

export default function DashboardPage() {
  const { farmer, token, loading } = useAuth();
  const router = useRouter();
  const t = useTranslations("dashboard");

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
        <p className="text-slate-500">{t("loading")}</p>
      </div>
    );
  }

  if (!farmer) return null;

  const needColor =
    prediction?.irrigation_need === "High" ? "bg-red-50 text-red-700" :
    prediction?.irrigation_need === "Medium" ? "bg-amber-50 text-amber-700" :
    "bg-green-50 text-green-700";

  const translatedNeed = prediction
    ? t(`needLevels.${prediction.irrigation_need}` as any)
    : "";

  const totalArea = farms.reduce((sum, f) => sum + f.field_area, 0);

  const fieldAreaChartData = farms.map((f) => ({
    name: f.farm_name.length > 10 ? f.farm_name.slice(0, 10) + "…" : f.farm_name,
    acres: f.field_area,
  }));

  const recentFarms = [...farms].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            {t("welcomeBack", { name: farmer.full_name.split(" ")[0] })}
          </h1>
          <p className="text-slate-500 text-sm mt-1">{t("subtitle")}</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-xl">{error}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 mb-6">
          <div className="lg:col-span-2 space-y-5 sm:space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-100">
                <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center mb-3">
                  <Sprout className="w-4.5 h-4.5 text-green-600" />
                </div>
                <p className="text-xl sm:text-2xl font-bold text-slate-900">{farms.length}</p>
                <p className="text-xs text-slate-400">{t("activeFarms")}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-100">
                <div className="w-9 h-9 bg-violet-50 rounded-xl flex items-center justify-center mb-3">
                  <TrendingUp className="w-4.5 h-4.5 text-violet-600" />
                </div>
                <p className="text-xl sm:text-2xl font-bold text-slate-900">{totalArea.toFixed(1)}</p>
                <p className="text-xs text-slate-400">{t("totalAcres")}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-100">
                <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center mb-3">
                  <Droplets className="w-4.5 h-4.5 text-blue-600" />
                </div>
                <p className="text-xl sm:text-2xl font-bold text-slate-900">
                  {prediction ? translatedNeed : "—"}
                </p>
                <p className="text-xs text-slate-400">{t("latestRecommendation")}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-100">
                <div className="w-9 h-9 bg-orange-50 rounded-xl flex items-center justify-center mb-3">
                  <Target className="w-4.5 h-4.5 text-orange-600" />
                </div>
                <p className="text-xl sm:text-2xl font-bold text-slate-900">76.85%</p>
                <p className="text-xs text-slate-400">{t("modelAccuracy")}</p>
              </div>
            </div>

            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
                <h2 className="text-lg font-bold text-slate-900">{t("myFarms")}</h2>
                <a href="/farms/new" className="inline-flex items-center justify-center gap-1.5 bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-green-800 transition w-full sm:w-auto">
                  <Plus className="w-4 h-4" /> {t("addFarm")}
                </a>
              </div>

              {farmsLoading ? (
                <p className="text-slate-400 text-sm">{t("loadingFarms")}</p>
              ) : farms.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-slate-500 mb-3">{t("noFarms")}</p>
                  <a href="/farms/new" className="text-green-700 font-medium hover:underline">{t("addFirstFarm")}</a>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {farms.map((farm, i) => (
                    <div key={farm.id} className="border border-slate-100 rounded-2xl overflow-hidden hover:shadow-md transition-shadow">
                      <div className={`h-24 bg-gradient-to-br ${fieldGradients[i % fieldGradients.length]} relative`}>
                        <span className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur text-green-700 text-xs font-medium px-2.5 py-1 rounded-full">
                          {t("active")}
                        </span>
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-slate-900 mb-2 truncate"><TranslatedFarmName name={farm.farm_name} /></h3>
                        <div className="text-xs text-slate-500 space-y-1 mb-3">
                          <p><span className="text-slate-400">{t("crop")}</span> {farm.crop_type}</p>
                          <p><span className="text-slate-400">{t("soil")}</span> {farm.soil_type}</p>
                          <p><span className="text-slate-400">{t("area")}</span> {farm.field_area} {t("acres")}</p>
                          <p className="flex items-center gap-1 truncate"><MapPin className="w-3 h-3 flex-shrink-0" /> {farm.district}, {farm.state}</p>
                        </div>
                        <div className="flex gap-2">
                          <a href={`/dashboard/farms/${farm.id}`} className="flex-1 flex items-center justify-center gap-1 border border-slate-200 text-slate-700 text-xs font-medium py-2 rounded-lg hover:bg-slate-50">
                            <Eye className="w-3 h-3" /> {t("view")}
                          </a>
                          <button onClick={() => handleDelete(farm.id)} className="flex-1 flex items-center justify-center gap-1 border border-red-100 text-red-600 text-xs font-medium py-2 rounded-lg hover:bg-red-50">
                            <Trash2 className="w-3 h-3" /> {t("delete")}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {farms.length > 0 && (
              <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100">
                <h2 className="text-lg font-bold text-slate-900 mb-4">{t("fieldAreaByFarm")}</h2>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={fieldAreaChartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} label={{ value: t("acresAxis"), angle: -90, position: "insideLeft", fontSize: 12, fill: "#94a3b8" }} />
                    <Tooltip />
                    <Bar dataKey="acres" fill="#15803d" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="space-y-5 sm:space-y-6">
            <div className="bg-gradient-to-br from-[#0d3b2e] to-[#146b4f] p-5 rounded-2xl text-white">
              <div className="flex items-center gap-2 mb-4">
                <Cloud className="w-5 h-5" />
                <div>
                  <p className="font-semibold text-sm">{t("liveWeather")}</p>
                  {farms[0] && <p className="text-xs text-green-200">{farms[0].district}, {farms[0].state}</p>}
                </div>
              </div>
              {weather ? (
                <>
                  <p className="text-3xl sm:text-4xl font-bold mb-1">{weather.temperature}°C</p>
                  <p className="text-green-200 text-sm mb-4 capitalize">{weather.description}</p>
                  <div className="grid grid-cols-3 gap-2 text-xs border-t border-white/20 pt-3">
                    <div>
                      <p className="text-green-200">{t("humidity")}</p>
                      <p className="font-semibold">{weather.humidity}%</p>
                    </div>
                    <div>
                      <p className="text-green-200">{t("wind")}</p>
                      <p className="font-semibold">{weather.wind_speed} m/s</p>
                    </div>
                    <div>
                      <p className="text-green-200">{t("rain")}</p>
                      <p className="font-semibold">{Math.round(weather.rain_probability * 100)}%</p>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-green-200 text-sm">{farms.length === 0 ? t("addFarmForWeather") : t("loading")}</p>
              )}
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-100">
              <div className="flex items-center gap-2 mb-4">
                <Droplet className="w-5 h-5 text-green-700" />
                <h2 className="font-bold text-slate-900">{t("aiRecommendationTitle")}</h2>
              </div>

              {prediction ? (
                <>
                  <div className={`px-4 py-3 rounded-xl mb-3 flex justify-between items-center ${needColor}`}>
                    <span className="font-bold text-sm">{t("irrigationNeeded", { need: translatedNeed })}</span>
                    <span className="text-xs bg-white/60 px-2 py-1 rounded-full font-medium">
                      {t("confidence", { value: (prediction.confidence * 100).toFixed(0) })}
                    </span>
                  </div>
                  {farms[0] && (
                    <a href={`/dashboard/farms/${farms[0].id}`} className="text-sm text-green-700 font-medium hover:underline">
                      {t("viewFullRecommendation")}
                    </a>
                  )}
                </>
              ) : (
                <p className="text-sm text-slate-400">{farms.length === 0 ? t("addFarmForRecommendation") : t("loading")}</p>
              )}
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-100">
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-slate-400" />
                <h2 className="font-bold text-slate-900">{t("recentlyAdded")}</h2>
              </div>
              {recentFarms.length === 0 ? (
                <p className="text-sm text-slate-400">{t("noFarmsAdded")}</p>
              ) : (
                <div className="space-y-3">
                  {recentFarms.slice(0, 4).map((farm) => (
                    <div key={farm.id} className="flex justify-between items-center text-sm">
                      <div className="min-w-0">
                        <p className="text-slate-900 font-medium truncate">{farm.farm_name}</p>
                        <p className="text-slate-400 text-xs truncate">{farm.crop_type} · {farm.district}</p>
                      </div>
                      <p className="text-slate-400 text-xs flex-shrink-0 ml-2">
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