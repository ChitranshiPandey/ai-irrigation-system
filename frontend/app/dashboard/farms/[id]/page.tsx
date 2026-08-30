"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useTranslations } from "next-intl";
import { getFarmById, getFarmWeather, getFarmPrediction, getNotificationSettings, updateNotificationSettings, NotificationSettings } from "@/lib/api";
import { useTranslatedText } from "@/hooks/useTranslatedText";
import { enablePushNotifications } from "@/lib/pushNotifications";
import { Farm } from "@/types/farm";
import { Weather } from "@/types/weather";
import { Prediction } from "@/types/prediction";
import SpeakButton from "@/components/SpeakButton";
import { ArrowLeft, Sprout, Mountain, LandPlot, Sparkles, MapPin, Calendar, Thermometer, Droplet, Cloud, Wind, Droplets, Bell, Check } from "lucide-react";

export default function FarmDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { token, farmer, loading: authLoading } = useAuth();
  const t = useTranslations("farmDetail");

  const [farm, setFarm] = useState<Farm | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [weather, setWeather] = useState<Weather | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [predictionLoading, setPredictionLoading] = useState(true);
  const [predictionError, setPredictionError] = useState<string | null>(null);

  const [notifSettings, setNotifSettings] = useState<NotificationSettings | null>(null);
  const [savingNotif, setSavingNotif] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const translatedFarmName = useTranslatedText(farm?.farm_name);
  const translatedRecommendedTime = useTranslatedText(prediction?.recommended_time);

  useEffect(() => {
    if (!authLoading && !farmer) {
      router.push("/login");
    }
  }, [authLoading, farmer, router]);

  useEffect(() => {
    if (!token) return;
    const farmId = Number(params.id);
    if (Number.isNaN(farmId)) {
      setError("Invalid farm link.");
      setLoading(false);
      return;
    }

    getFarmById(farmId, token)
      .then(setFarm)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load farm"))
      .finally(() => setLoading(false));
  }, [token, params.id]);

  useEffect(() => {
    if (!token) return;
    const farmId = Number(params.id);
    if (Number.isNaN(farmId)) {
      setWeatherLoading(false);
      return;
    }

    getFarmWeather(farmId, token)
      .then(setWeather)
      .catch((err) => setWeatherError(err instanceof Error ? err.message : "Failed to load weather"))
      .finally(() => setWeatherLoading(false));
  }, [token, params.id]);

  useEffect(() => {
    if (!token) return;
    const farmId = Number(params.id);
    if (Number.isNaN(farmId)) {
      setPredictionLoading(false);
      return;
    }

    getFarmPrediction(farmId, token)
      .then(setPrediction)
      .catch((err) => setPredictionError(err instanceof Error ? err.message : "Failed to load recommendation"))
      .finally(() => setPredictionLoading(false));
  }, [token, params.id]);

  useEffect(() => {
    if (!token) return;
    const farmId = Number(params.id);
    if (Number.isNaN(farmId)) return;

    getNotificationSettings(farmId, token).then(setNotifSettings).catch(() => {});
  }, [token, params.id]);

  async function handleSaveNotifSettings() {
    if (!token || !notifSettings) return;
    setSavingNotif(true);
    try {
      if (notifSettings.push_enabled) await enablePushNotifications(token);
      const updated = await updateNotificationSettings(
        notifSettings.farm_id,
        {
          alert_threshold: notifSettings.alert_threshold,
          push_enabled: notifSettings.push_enabled,
          sms_enabled: notifSettings.sms_enabled,
          email_enabled: notifSettings.email_enabled,
          alert_phone_number: notifSettings.alert_phone_number,
          supervisor_email: notifSettings.supervisor_email,
        },
        token
      );
      setNotifSettings(updated);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 3000);
    } finally {
      setSavingNotif(false);
    }
  }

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
          <a href="/dashboard" className="text-green-600 hover:underline">{t("backToDashboard")}</a>
        </div>
      </div>
    );
  }

  if (!farm) return null;

  const needStyles =
    prediction?.irrigation_need === "High"
      ? { bg: "bg-red-50", border: "border-red-100", text: "text-red-700", icon: "bg-red-500" }
      : prediction?.irrigation_need === "Medium"
      ? { bg: "bg-amber-50", border: "border-amber-100", text: "text-amber-700", icon: "bg-amber-500" }
      : { bg: "bg-green-50", border: "border-green-100", text: "text-green-700", icon: "bg-green-500" };

  const translatedNeed = prediction ? t(`needLevels.${prediction.irrigation_need}` as any) : "";

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <a href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-green-600 mb-5 transition-colors">
          <ArrowLeft className="w-4 h-4" /> {t("backToDashboard")}
        </a>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6">
            <div className="h-48 md:h-full rounded-xl bg-gradient-to-br from-green-400 via-green-500 to-emerald-600 relative overflow-hidden flex items-end p-4">
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "repeating-linear-gradient(135deg, transparent, transparent 10px, rgba(255,255,255,0.3) 10px, rgba(255,255,255,0.3) 12px)" }}></div>
              <div className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center relative z-10">
                <Sprout className="w-5 h-5 text-green-600" />
              </div>
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900 mb-1">{translatedFarmName}</h1>
              <div className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-xs font-medium px-2.5 py-1 rounded-full mb-5">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> {t("activeFarm")}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Sprout className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">{t("cropType")}</p>
                    <p className="text-sm font-semibold text-slate-900">{farm.crop_type}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Mountain className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">{t("soilType")}</p>
                    <p className="text-sm font-semibold text-slate-900">{farm.soil_type}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <LandPlot className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">{t("fieldSize")}</p>
                    <p className="text-sm font-semibold text-slate-900">{farm.field_area} {t("acres")}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-emerald-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">{t("growthStage")}</p>
                    <p className="text-sm font-semibold text-slate-900">{farm.growth_stage}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">{t("location")}</p>
                    <p className="text-sm font-semibold text-slate-900">{farm.village ? farm.village + ", " : ""}{farm.district}, {farm.state}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-rose-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-4 h-4 text-rose-600" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">{t("dateCreated")}</p>
                    <p className="text-sm font-semibold text-slate-900">{new Date(farm.created_at).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-6">
          <div className="flex justify-between items-start mb-5">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">
                <Cloud className="w-4 h-4 text-blue-500" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900">{t("liveWeather")}</h2>
                <p className="text-xs text-slate-400">{t("liveWeatherDesc")}</p>
              </div>
            </div>
            <span className="flex items-center gap-1 text-xs text-slate-400">
              <MapPin className="w-3 h-3" /> {farm.district}, {farm.state}
            </span>
          </div>

          {weatherLoading ? (
            <p className="text-sm text-slate-400">{t("loadingWeather")}</p>
          ) : weatherError ? (
            <p className="text-sm text-red-500">{weatherError}</p>
          ) : weather ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
                <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0"><Thermometer className="w-4 h-4 text-blue-600" /></div>
                <div><p className="text-xs text-slate-400">{t("temperature")}</p><p className="text-lg font-bold text-slate-900">{weather.temperature}°C</p></div>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
                <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0"><Droplet className="w-4 h-4 text-blue-600" /></div>
                <div><p className="text-xs text-slate-400">{t("humidity")}</p><p className="text-lg font-bold text-slate-900">{weather.humidity}%</p></div>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
                <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0"><Cloud className="w-4 h-4 text-blue-600" /></div>
                <div><p className="text-xs text-slate-400">{t("condition")}</p><p className="text-sm font-bold text-slate-900 capitalize">{weather.description}</p></div>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
                <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0"><Wind className="w-4 h-4 text-blue-600" /></div>
                <div><p className="text-xs text-slate-400">{t("windSpeed")}</p><p className="text-lg font-bold text-slate-900">{weather.wind_speed} m/s</p></div>
              </div>
            </div>
          ) : null}
        </div>

        <div className={`rounded-2xl shadow-sm border p-6 ${needStyles.bg} ${needStyles.border}`}>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-sm">
              <Droplets className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">{t("aiRecommendationTitle")}</h2>
              <p className="text-xs text-slate-500">{t("aiRecommendationDesc")}</p>
            </div>
          </div>

         {predictionLoading ? (
            <p className="text-sm text-slate-400">{t("analyzing")}</p>
          ) : predictionError ? (
            <p className="text-sm text-red-500">{predictionError}</p>
          ) : prediction ? (
            <div className="space-y-4">
              <div className={`bg-white rounded-xl p-4 border ${needStyles.border} flex items-center gap-3`}>
                <div className={`w-10 h-10 ${needStyles.icon} rounded-lg flex items-center justify-center flex-shrink-0`}>
                  <Droplet className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 flex items-center justify-between gap-2">
                  <div>
                    <p className={`font-bold ${needStyles.text}`}>{t("irrigationNeeded", { need: translatedNeed })}</p>
                    <p className="text-xs text-slate-400">{t("confidence", { value: (prediction.confidence * 100).toFixed(0) })}</p>
                  </div>
                  <SpeakButton
                    text={`${t("irrigationNeeded", { need: translatedNeed })}. ${t("waterRequired")}: ${prediction.water_liters.toLocaleString()} liters. ${t("bestTime")}: ${translatedRecommendedTime}.`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white rounded-xl p-4 border border-slate-100">
                  <p className="text-xs text-slate-400 mb-1">{t("waterRequired")}</p>
                  <p className="text-xl font-bold text-slate-900">{prediction.water_liters.toLocaleString()} L</p>
                  <p className="text-xs text-slate-400 mt-0.5">{t("waterRequiredDesc")}</p>
                </div>
                <div className="bg-white rounded-xl p-4 border border-slate-100">
                  <p className="text-xs text-slate-400 mb-1">{t("bestTime")}</p>
                  <p className="text-sm font-bold text-slate-900">{translatedRecommendedTime}</p>
                </div>
                <div className="bg-white rounded-xl p-4 border border-slate-100">
                  <p className="text-xs text-slate-400 mb-1">{t("nextIrrigation")}</p>
                  <p className="text-xl font-bold text-slate-900">{t(prediction.next_irrigation_in_days === 1 ? "inDay" : "inDays", { days: prediction.next_irrigation_in_days })}</p>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {notifSettings && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mt-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">
                <Bell className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900">Alert Settings</h2>
                <p className="text-xs text-slate-400">Get notified when this farm needs attention</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1.5">Alert me when urgency is at least:</label>
                <select
                  value={notifSettings.alert_threshold}
                  onChange={(e) => setNotifSettings({ ...notifSettings, alert_threshold: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={notifSettings.push_enabled} onChange={(e) => setNotifSettings({ ...notifSettings, push_enabled: e.target.checked })} />
                Browser Push Notifications
              </label>

              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={notifSettings.sms_enabled} onChange={(e) => setNotifSettings({ ...notifSettings, sms_enabled: e.target.checked })} />
                SMS Alerts
              </label>
              {notifSettings.sms_enabled && (
                <input
                  type="tel"
                  placeholder="+91XXXXXXXXXX"
                  value={notifSettings.alert_phone_number || ""}
                  onChange={(e) => setNotifSettings({ ...notifSettings, alert_phone_number: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-green-500"
                />
              )}

              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={notifSettings.email_enabled} onChange={(e) => setNotifSettings({ ...notifSettings, email_enabled: e.target.checked })} />
                Email Alerts (for supervisors)
              </label>
              {notifSettings.email_enabled && (
                <input
                  type="email"
                  placeholder="supervisor@example.com"
                  value={notifSettings.supervisor_email || ""}
                  onChange={(e) => setNotifSettings({ ...notifSettings, supervisor_email: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-green-500"
                />
              )}

              <button
                onClick={handleSaveNotifSettings}
                disabled={savingNotif}
                className="bg-green-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-green-700 disabled:opacity-50"
              >
                {savingNotif ? "Saving..." : "Save Alert Settings"}
              </button>
            </div>
          </div>
        )}
      </div>

      {savedToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-white border border-green-200 shadow-lg rounded-2xl px-5 py-4 flex items-center gap-3">
          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
            <Check className="w-4 h-4 text-green-600" />
          </div>
          <p className="text-sm font-medium text-slate-900">Alert settings saved successfully</p>
        </div>
      )}
    </div>
  );
}





























// "use client";

// import { useEffect, useState } from "react";
// import { useParams, useRouter } from "next/navigation";
// import { useAuth } from "@/context/AuthContext";
// import { useTranslations } from "next-intl";
// import { getFarmById, getFarmWeather, getFarmPrediction, getNotificationSettings, updateNotificationSettings, NotificationSettings } from "@/lib/api";
// import { useTranslatedText } from "@/hooks/useTranslatedText";
// import { enablePushNotifications } from "@/lib/pushNotifications";
// import { Farm } from "@/types/farm";
// import { Weather } from "@/types/weather";
// import { Prediction } from "@/types/prediction";
// import SpeakButton from "@/components/SpeakButton";
// import { ArrowLeft, Sprout, Mountain, LandPlot, Sparkles, MapPin, Calendar, Thermometer, Droplet, Cloud, Wind, Droplets, Bell } from "lucide-react";

// export default function FarmDetailsPage() {
//   const params = useParams();
//   const router = useRouter();
//   const { token, farmer, loading: authLoading } = useAuth();
//   const t = useTranslations("farmDetail");

//   const [farm, setFarm] = useState<Farm | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   const [weather, setWeather] = useState<Weather | null>(null);
//   const [weatherLoading, setWeatherLoading] = useState(true);
//   const [weatherError, setWeatherError] = useState<string | null>(null);

//   const [prediction, setPrediction] = useState<Prediction | null>(null);
//   const [predictionLoading, setPredictionLoading] = useState(true);
//   const [predictionError, setPredictionError] = useState<string | null>(null);

//   const [notifSettings, setNotifSettings] = useState<NotificationSettings | null>(null);
//   const [savingNotif, setSavingNotif] = useState(false);

//   const translatedFarmName = useTranslatedText(farm?.farm_name);
//   const translatedRecommendedTime = useTranslatedText(prediction?.recommended_time);
//   const [savedToast, setSavedToast] = useState(false);

//   useEffect(() => {
//     if (!authLoading && !farmer) {
//       router.push("/login");
//     }
//   }, [authLoading, farmer, router]);

//   useEffect(() => {
//     if (!token) return;
//     const farmId = Number(params.id);
//     if (Number.isNaN(farmId)) {
//       setError("Invalid farm link.");
//       setLoading(false);
//       return;
//     }

//     getFarmById(farmId, token)
//       .then(setFarm)
//       .catch((err) => setError(err instanceof Error ? err.message : "Failed to load farm"))
//       .finally(() => setLoading(false));
//   }, [token, params.id]);

//   useEffect(() => {
//     if (!token) return;
//     const farmId = Number(params.id);
//     if (Number.isNaN(farmId)) {
//       setWeatherLoading(false);
//       return;
//     }

//     getFarmWeather(farmId, token)
//       .then(setWeather)
//       .catch((err) => setWeatherError(err instanceof Error ? err.message : "Failed to load weather"))
//       .finally(() => setWeatherLoading(false));
//   }, [token, params.id]);

//   useEffect(() => {
//     if (!token) return;
//     const farmId = Number(params.id);
//     if (Number.isNaN(farmId)) {
//       setPredictionLoading(false);
//       return;
//     }

//     getFarmPrediction(farmId, token)
//       .then(setPrediction)
//       .catch((err) => setPredictionError(err instanceof Error ? err.message : "Failed to load recommendation"))
//       .finally(() => setPredictionLoading(false));
//   }, [token, params.id]);

//   useEffect(() => {
//     if (!token) return;
//     const farmId = Number(params.id);
//     if (Number.isNaN(farmId)) return;

//     getNotificationSettings(farmId, token).then(setNotifSettings).catch(() => {});
//   }, [token, params.id]);

//   async function handleSaveNotifSettings() {
//     if (!token || !notifSettings) return;
//     setSavingNotif(true);
//     try {
//       if (notifSettings.push_enabled) await enablePushNotifications(token);
//       const updated = await updateNotificationSettings(
//         notifSettings.farm_id,
//         {
//           alert_threshold: notifSettings.alert_threshold,
//           push_enabled: notifSettings.push_enabled,
//           sms_enabled: notifSettings.sms_enabled,
//           email_enabled: notifSettings.email_enabled,
//           alert_phone_number: notifSettings.alert_phone_number,
//           supervisor_email: notifSettings.supervisor_email,
//         },
//         token
//       );
//            setNotifSettings(updated);
//       setSavedToast(true);
//       setTimeout(() => setSavedToast(false), 3000);
//     } finally {
//       setSavingNotif(false);
//     }
//   }

//   if (authLoading || loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <p className="text-slate-500">Loading...</p>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <div className="text-center">
//           <p className="text-red-600 mb-3">{error}</p>
//           <a href="/dashboard" className="text-green-600 hover:underline">{t("backToDashboard")}</a>
//         </div>
//       </div>
//     );
//   }

//   if (!farm) return null;

//   const needStyles =
//     prediction?.irrigation_need === "High"
//       ? { bg: "bg-red-50", border: "border-red-100", text: "text-red-700", icon: "bg-red-500" }
//       : prediction?.irrigation_need === "Medium"
//       ? { bg: "bg-amber-50", border: "border-amber-100", text: "text-amber-700", icon: "bg-amber-500" }
//       : { bg: "bg-green-50", border: "border-green-100", text: "text-green-700", icon: "bg-green-500" };

//   const translatedNeed = prediction ? t(`needLevels.${prediction.irrigation_need}` as any) : "";

//   return (
//     <div className="min-h-screen bg-slate-50 p-4 md:p-8">
//       <div className="max-w-4xl mx-auto">
//         <a href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-green-600 mb-5 transition-colors">
//           <ArrowLeft className="w-4 h-4" /> {t("backToDashboard")}
//         </a>

//         <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-6">
//           <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6">
//             <div className="h-48 md:h-full rounded-xl bg-gradient-to-br from-green-400 via-green-500 to-emerald-600 relative overflow-hidden flex items-end p-4">
//               <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "repeating-linear-gradient(135deg, transparent, transparent 10px, rgba(255,255,255,0.3) 10px, rgba(255,255,255,0.3) 12px)" }}></div>
//               <div className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center relative z-10">
//                 <Sprout className="w-5 h-5 text-green-600" />
//               </div>
//             </div>

//             <div>
//               <h1 className="text-2xl font-bold text-slate-900 mb-1">{translatedFarmName}</h1>
//               <div className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-xs font-medium px-2.5 py-1 rounded-full mb-5">
//                 <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> {t("activeFarm")}
//               </div>

//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
//                 <div className="flex items-center gap-3">
//                   <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                     <Sprout className="w-4 h-4 text-green-600" />
//                   </div>
//                   <div>
//                     <p className="text-xs text-slate-400">{t("cropType")}</p>
//                     <p className="text-sm font-semibold text-slate-900">{farm.crop_type}</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-3">
//                   <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                     <Mountain className="w-4 h-4 text-amber-600" />
//                   </div>
//                   <div>
//                     <p className="text-xs text-slate-400">{t("soilType")}</p>
//                     <p className="text-sm font-semibold text-slate-900">{farm.soil_type}</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-3">
//                   <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                     <LandPlot className="w-4 h-4 text-blue-600" />
//                   </div>
//                   <div>
//                     <p className="text-xs text-slate-400">{t("fieldSize")}</p>
//                     <p className="text-sm font-semibold text-slate-900">{farm.field_area} {t("acres")}</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-3">
//                   <div className="w-9 h-9 bg-emerald-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                     <Sparkles className="w-4 h-4 text-emerald-600" />
//                   </div>
//                   <div>
//                     <p className="text-xs text-slate-400">{t("growthStage")}</p>
//                     <p className="text-sm font-semibold text-slate-900">{farm.growth_stage}</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-3">
//                   <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                     <MapPin className="w-4 h-4 text-purple-600" />
//                   </div>
//                   <div>
//                     <p className="text-xs text-slate-400">{t("location")}</p>
//                     <p className="text-sm font-semibold text-slate-900">{farm.village ? farm.village + ", " : ""}{farm.district}, {farm.state}</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-3">
//                   <div className="w-9 h-9 bg-rose-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                     <Calendar className="w-4 h-4 text-rose-600" />
//                   </div>
//                   <div>
//                     <p className="text-xs text-slate-400">{t("dateCreated")}</p>
//                     <p className="text-sm font-semibold text-slate-900">{new Date(farm.created_at).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}</p>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-6">
//           <div className="flex justify-between items-start mb-5">
//             <div className="flex items-center gap-2">
//               <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">
//                 <Cloud className="w-4 h-4 text-blue-500" />
//               </div>
//               <div>
//                 <h2 className="font-semibold text-slate-900">{t("liveWeather")}</h2>
//                 <p className="text-xs text-slate-400">{t("liveWeatherDesc")}</p>
//               </div>
//             </div>
//             <span className="flex items-center gap-1 text-xs text-slate-400">
//               <MapPin className="w-3 h-3" /> {farm.district}, {farm.state}
//             </span>
//           </div>

//           {weatherLoading ? (
//             <p className="text-sm text-slate-400">{t("loadingWeather")}</p>
//           ) : weatherError ? (
//             <p className="text-sm text-red-500">{weatherError}</p>
//           ) : weather ? (
//             <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
//               <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
//                 <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0"><Thermometer className="w-4 h-4 text-blue-600" /></div>
//                 <div><p className="text-xs text-slate-400">{t("temperature")}</p><p className="text-lg font-bold text-slate-900">{weather.temperature}°C</p></div>
//               </div>
//               <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
//                 <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0"><Droplet className="w-4 h-4 text-blue-600" /></div>
//                 <div><p className="text-xs text-slate-400">{t("humidity")}</p><p className="text-lg font-bold text-slate-900">{weather.humidity}%</p></div>
//               </div>
//               <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
//                 <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0"><Cloud className="w-4 h-4 text-blue-600" /></div>
//                 <div><p className="text-xs text-slate-400">{t("condition")}</p><p className="text-sm font-bold text-slate-900 capitalize">{weather.description}</p></div>
//               </div>
//               <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
//                 <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0"><Wind className="w-4 h-4 text-blue-600" /></div>
//                 <div><p className="text-xs text-slate-400">{t("windSpeed")}</p><p className="text-lg font-bold text-slate-900">{weather.wind_speed} m/s</p></div>
//               </div>
//             </div>
//           ) : null}
//         </div>

//         <div className={`rounded-2xl shadow-sm border p-6 ${needStyles.bg} ${needStyles.border}`}>
//           <div className="flex items-center gap-2 mb-5">
//             <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-sm">
//               <Droplets className="w-4 h-4 text-green-600" />
//             </div>
//             <div>
//               <h2 className="font-semibold text-slate-900">{t("aiRecommendationTitle")}</h2>
//               <p className="text-xs text-slate-500">{t("aiRecommendationDesc")}</p>
//             </div>
//           </div>

//          {predictionLoading ? (
//             <p className="text-sm text-slate-400">{t("analyzing")}</p>
//           ) : predictionError ? (
//             <p className="text-sm text-red-500">{predictionError}</p>
//           ) : prediction ? (
//             <div className="space-y-4">
//               <div className={`bg-white rounded-xl p-4 border ${needStyles.border} flex items-center gap-3`}>
//                 <div className={`w-10 h-10 ${needStyles.icon} rounded-lg flex items-center justify-center flex-shrink-0`}>
//                   <Droplet className="w-5 h-5 text-white" />
//                 </div>
//                 <div className="flex-1 flex items-center justify-between gap-2">
//                   <div>
//                     <p className={`font-bold ${needStyles.text}`}>{t("irrigationNeeded", { need: translatedNeed })}</p>
//                     <p className="text-xs text-slate-400">{t("confidence", { value: (prediction.confidence * 100).toFixed(0) })}</p>
//                   </div>
//                   <SpeakButton
//                     text={`${t("irrigationNeeded", { need: translatedNeed })}. ${t("waterRequired")}: ${prediction.water_liters.toLocaleString()} liters. ${t("bestTime")}: ${translatedRecommendedTime}.`}
//                   />
//                 </div>
//               </div>

//               <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
//                 <div className="bg-white rounded-xl p-4 border border-slate-100">
//                   <p className="text-xs text-slate-400 mb-1">{t("waterRequired")}</p>
//                   <p className="text-xl font-bold text-slate-900">{prediction.water_liters.toLocaleString()} L</p>
//                   <p className="text-xs text-slate-400 mt-0.5">{t("waterRequiredDesc")}</p>
//                 </div>
//                 <div className="bg-white rounded-xl p-4 border border-slate-100">
//                   <p className="text-xs text-slate-400 mb-1">{t("bestTime")}</p>
//                   <p className="text-sm font-bold text-slate-900">{translatedRecommendedTime}</p>
//                 </div>
//                 <div className="bg-white rounded-xl p-4 border border-slate-100">
//                   <p className="text-xs text-slate-400 mb-1">{t("nextIrrigation")}</p>
//                   <p className="text-xl font-bold text-slate-900">{t(prediction.next_irrigation_in_days === 1 ? "inDay" : "inDays", { days: prediction.next_irrigation_in_days })}</p>
//                 </div>
//               </div>
//             </div>
//           ) : null}
//         </div>

//         {notifSettings && (
//           <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mt-6">
//             <div className="flex items-center gap-2 mb-5">
//               <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">
//                 <Bell className="w-4 h-4 text-blue-600" />
//               </div>
//               <div>
//                 <h2 className="font-semibold text-slate-900">Alert Settings</h2>
//                 <p className="text-xs text-slate-400">Get notified when this farm needs attention</p>
//               </div>
//             </div>

//             <div className="space-y-4">
//               <div>
//                 <label className="text-sm font-medium text-slate-700 block mb-1.5">Alert me when urgency is at least:</label>
//                 <select
//                   value={notifSettings.alert_threshold}
//                   onChange={(e) => setNotifSettings({ ...notifSettings, alert_threshold: e.target.value })}
//                   className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-green-500"
//                 >
//                   <option value="Low">Low</option>
//                   <option value="Medium">Medium</option>
//                   <option value="High">High</option>
//                 </select>
//               </div>

//               <label className="flex items-center gap-2 text-sm text-slate-700">
//                 <input type="checkbox" checked={notifSettings.push_enabled} onChange={(e) => setNotifSettings({ ...notifSettings, push_enabled: e.target.checked })} />
//                 Browser Push Notifications
//               </label>

//               <label className="flex items-center gap-2 text-sm text-slate-700">
//                 <input type="checkbox" checked={notifSettings.sms_enabled} onChange={(e) => setNotifSettings({ ...notifSettings, sms_enabled: e.target.checked })} />
//                 SMS Alerts
//               </label>
//               {notifSettings.sms_enabled && (
//                 <input
//                   type="tel"
//                   placeholder="+91XXXXXXXXXX"
//                   value={notifSettings.alert_phone_number || ""}
//                   onChange={(e) => setNotifSettings({ ...notifSettings, alert_phone_number: e.target.value })}
//                   className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-green-500"
//                 />
//               )}

//               <label className="flex items-center gap-2 text-sm text-slate-700">
//                 <input type="checkbox" checked={notifSettings.email_enabled} onChange={(e) => setNotifSettings({ ...notifSettings, email_enabled: e.target.checked })} />
//                 Email Alerts (for supervisors)
//               </label>
//               {notifSettings.email_enabled && (
//                 <input
//                   type="email"
//                   placeholder="supervisor@example.com"
//                   value={notifSettings.supervisor_email || ""}
//                   onChange={(e) => setNotifSettings({ ...notifSettings, supervisor_email: e.target.value })}
//                   className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-green-500"
//                 />
//               )}

//               <button
//                 onClick={handleSaveNotifSettings}
//                 disabled={savingNotif}
//                 className="bg-green-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-green-700 disabled:opacity-50"
//               >
//                 {savingNotif ? "Saving..." : "Save Alert Settings"}
//               </button>
//             </div>
//           </div>
//         )}
//         {savedToast && (
//   <div className="fixed bottom-6 right-6 z-50 bg-white border border-green-200 shadow-lg rounded-2xl px-5 py-4 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
//     <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
//       <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
//     </div>
//     <p className="text-sm font-medium text-slate-900">Alert settings saved successfully</p>
//   </div>
// )}
//       </div>
//     </div>
//   );
// }


























// "use client";

// import { useEffect, useState } from "react";
// import { useParams, useRouter } from "next/navigation";
// import { useAuth } from "@/context/AuthContext";
// import { useTranslations } from "next-intl";
// import { getFarmById, getFarmWeather, getFarmPrediction } from "@/lib/api";
// import { useTranslatedText } from "@/hooks/useTranslatedText";
// import { Farm } from "@/types/farm";
// import { Weather } from "@/types/weather";
// import { Prediction } from "@/types/prediction";
// import { ArrowLeft, Sprout, Mountain, LandPlot, Sparkles, MapPin, Calendar, Thermometer, Droplet, Cloud, Wind, Droplets } from "lucide-react";
// import SpeakButton from "@/components/SpeakButton";

// export default function FarmDetailsPage() {
//   const params = useParams();
//   const router = useRouter();
//   const { token, farmer, loading: authLoading } = useAuth();
//   const t = useTranslations("farmDetail");

//   const [farm, setFarm] = useState<Farm | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   const [weather, setWeather] = useState<Weather | null>(null);
//   const [weatherLoading, setWeatherLoading] = useState(true);
//   const [weatherError, setWeatherError] = useState<string | null>(null);

//   const [prediction, setPrediction] = useState<Prediction | null>(null);
//   const [predictionLoading, setPredictionLoading] = useState(true);
//   const [predictionError, setPredictionError] = useState<string | null>(null);

//   const translatedFarmName = useTranslatedText(farm?.farm_name);
//   const translatedRecommendedTime = useTranslatedText(prediction?.recommended_time);

//   useEffect(() => {
//     if (!authLoading && !farmer) {
//       router.push("/login");
//     }
//   }, [authLoading, farmer, router]);

//   useEffect(() => {
//     if (!token) return;
//     const farmId = Number(params.id);

//     getFarmById(farmId, token)
//       .then(setFarm)
//       .catch((err) => setError(err instanceof Error ? err.message : "Failed to load farm"))
//       .finally(() => setLoading(false));
//   }, [token, params.id]);

//   useEffect(() => {
//     if (!token) return;
//     const farmId = Number(params.id);

//     getFarmWeather(farmId, token)
//       .then(setWeather)
//       .catch((err) => setWeatherError(err instanceof Error ? err.message : "Failed to load weather"))
//       .finally(() => setWeatherLoading(false));
//   }, [token, params.id]);

//   useEffect(() => {
//     if (!token) return;
//     const farmId = Number(params.id);

//     getFarmPrediction(farmId, token)
//       .then(setPrediction)
//       .catch((err) => setPredictionError(err instanceof Error ? err.message : "Failed to load recommendation"))
//       .finally(() => setPredictionLoading(false));
//   }, [token, params.id]);

//   if (authLoading || loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <p className="text-slate-500">Loading...</p>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <div className="text-center">
//           <p className="text-red-600 mb-3">{error}</p>
//           <a href="/dashboard" className="text-green-600 hover:underline">{t("backToDashboard")}</a>
//         </div>
//       </div>
//     );
//   }

//   if (!farm) return null;

//   const needStyles =
//     prediction?.irrigation_need === "High"
//       ? { bg: "bg-red-50", border: "border-red-100", text: "text-red-700", icon: "bg-red-500" }
//       : prediction?.irrigation_need === "Medium"
//       ? { bg: "bg-amber-50", border: "border-amber-100", text: "text-amber-700", icon: "bg-amber-500" }
//       : { bg: "bg-green-50", border: "border-green-100", text: "text-green-700", icon: "bg-green-500" };

//   const translatedNeed = prediction ? t(`needLevels.${prediction.irrigation_need}` as any) : "";

//   return (
//     <div className="min-h-screen bg-slate-50 p-4 md:p-8">
//       <div className="max-w-4xl mx-auto">
//         <a href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-green-600 mb-5 transition-colors">
//           <ArrowLeft className="w-4 h-4" /> {t("backToDashboard")}
//         </a>

//         <a href={`/dashboard/farms/${farm.id}/history`} className="inline-flex items-center gap-1.5 text-sm text-green-600 hover:underline mb-5 ml-4 transition-colors">
//   View Irrigation History →
// </a>

//         <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-6">
//           <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6">
//             <div className="h-48 md:h-full rounded-xl bg-gradient-to-br from-green-400 via-green-500 to-emerald-600 relative overflow-hidden flex items-end p-4">
//               <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "repeating-linear-gradient(135deg, transparent, transparent 10px, rgba(255,255,255,0.3) 10px, rgba(255,255,255,0.3) 12px)" }}></div>
//               <div className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center relative z-10">
//                 <Sprout className="w-5 h-5 text-green-600" />
//               </div>
//             </div>

//             <div>
//               <h1 className="text-2xl font-bold text-slate-900 mb-1">{translatedFarmName}</h1>
//               <div className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-xs font-medium px-2.5 py-1 rounded-full mb-5">
//                 <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> {t("activeFarm")}
//               </div>

//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
//                 <div className="flex items-center gap-3">
//                   <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                     <Sprout className="w-4 h-4 text-green-600" />
//                   </div>
//                   <div>
//                     <p className="text-xs text-slate-400">{t("cropType")}</p>
//                     <p className="text-sm font-semibold text-slate-900">{farm.crop_type}</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-3">
//                   <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                     <Mountain className="w-4 h-4 text-amber-600" />
//                   </div>
//                   <div>
//                     <p className="text-xs text-slate-400">{t("soilType")}</p>
//                     <p className="text-sm font-semibold text-slate-900">{farm.soil_type}</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-3">
//                   <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                     <LandPlot className="w-4 h-4 text-blue-600" />
//                   </div>
//                   <div>
//                     <p className="text-xs text-slate-400">{t("fieldSize")}</p>
//                     <p className="text-sm font-semibold text-slate-900">{farm.field_area} {t("acres")}</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-3">
//                   <div className="w-9 h-9 bg-emerald-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                     <Sparkles className="w-4 h-4 text-emerald-600" />
//                   </div>
//                   <div>
//                     <p className="text-xs text-slate-400">{t("growthStage")}</p>
//                     <p className="text-sm font-semibold text-slate-900">{farm.growth_stage}</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-3">
//                   <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                     <MapPin className="w-4 h-4 text-purple-600" />
//                   </div>
//                   <div>
//                     <p className="text-xs text-slate-400">{t("location")}</p>
//                     <p className="text-sm font-semibold text-slate-900">{farm.village ? farm.village + ", " : ""}{farm.district}, {farm.state}</p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-3">
//                   <div className="w-9 h-9 bg-rose-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                     <Calendar className="w-4 h-4 text-rose-600" />
//                   </div>
//                   <div>
//                     <p className="text-xs text-slate-400">{t("dateCreated")}</p>
//                     <p className="text-sm font-semibold text-slate-900">{new Date(farm.created_at).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}</p>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-6">
//           <div className="flex justify-between items-start mb-5">
//             <div className="flex items-center gap-2">
//               <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">
//                 <Cloud className="w-4 h-4 text-blue-500" />
//               </div>
//               <div>
//                 <h2 className="font-semibold text-slate-900">{t("liveWeather")}</h2>
//                 <p className="text-xs text-slate-400">{t("liveWeatherDesc")}</p>
//               </div>
//             </div>
//             <span className="flex items-center gap-1 text-xs text-slate-400">
//               <MapPin className="w-3 h-3" /> {farm.district}, {farm.state}
//             </span>
//           </div>

//           {weatherLoading ? (
//             <p className="text-sm text-slate-400">{t("loadingWeather")}</p>
//           ) : weatherError ? (
//             <p className="text-sm text-red-500">{weatherError}</p>
//           ) : weather ? (
//             <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
//               <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
//                 <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0"><Thermometer className="w-4 h-4 text-blue-600" /></div>
//                 <div><p className="text-xs text-slate-400">{t("temperature")}</p><p className="text-lg font-bold text-slate-900">{weather.temperature}°C</p></div>
//               </div>
//               <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
//                 <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0"><Droplet className="w-4 h-4 text-blue-600" /></div>
//                 <div><p className="text-xs text-slate-400">{t("humidity")}</p><p className="text-lg font-bold text-slate-900">{weather.humidity}%</p></div>
//               </div>
//               <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
//                 <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0"><Cloud className="w-4 h-4 text-blue-600" /></div>
//                 <div><p className="text-xs text-slate-400">{t("condition")}</p><p className="text-sm font-bold text-slate-900 capitalize">{weather.description}</p></div>
//               </div>
//               <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
//                 <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0"><Wind className="w-4 h-4 text-blue-600" /></div>
//                 <div><p className="text-xs text-slate-400">{t("windSpeed")}</p><p className="text-lg font-bold text-slate-900">{weather.wind_speed} m/s</p></div>
//               </div>
//             </div>
//           ) : null}
//         </div>

//         <div className={`rounded-2xl shadow-sm border p-6 ${needStyles.bg} ${needStyles.border}`}>
//           <div className="flex items-center gap-2 mb-5">
//             <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow-sm">
//               <Droplets className="w-4 h-4 text-green-600" />
//             </div>
//             <div>
//               <h2 className="font-semibold text-slate-900">{t("aiRecommendationTitle")}</h2>
//               <p className="text-xs text-slate-500">{t("aiRecommendationDesc")}</p>
//             </div>
//           </div>

//          {predictionLoading ? (
//             <p className="text-sm text-slate-400">{t("analyzing")}</p>
//           ) : predictionError ? (
//             <p className="text-sm text-red-500">{predictionError}</p>
//           ) : prediction ? (
//             <div className="space-y-4">
//               <div className={`bg-white rounded-xl p-4 border ${needStyles.border} flex items-center gap-3`}>
//                 <div className={`w-10 h-10 ${needStyles.icon} rounded-lg flex items-center justify-center flex-shrink-0`}>
//                   <Droplet className="w-5 h-5 text-white" />
//                 </div>
//                 {/* <div>
//                   <p className={`font-bold ${needStyles.text}`}>{t("irrigationNeeded", { need: translatedNeed })}</p>
//                   <p className="text-xs text-slate-400">{t("confidence", { value: (prediction.confidence * 100).toFixed(0) })}</p>
//                 </div> */}
//                 <div className="flex-1 flex items-center justify-between gap-2">
//   <div>
//     <p className={`font-bold ${needStyles.text}`}>{t("irrigationNeeded", { need: translatedNeed })}</p>
//     <p className="text-xs text-slate-400">{t("confidence", { value: (prediction.confidence * 100).toFixed(0) })}</p>
//   </div>
//   <SpeakButton
//     text={`${t("irrigationNeeded", { need: translatedNeed })}. ${t("waterRequired")}: ${prediction.water_liters.toLocaleString()} liters. ${t("bestTime")}: ${translatedRecommendedTime}.`}
//   />
// </div>
//               </div>

//               <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
//                 <div className="bg-white rounded-xl p-4 border border-slate-100">
//                   <p className="text-xs text-slate-400 mb-1">{t("waterRequired")}</p>
//                   <p className="text-xl font-bold text-slate-900">{prediction.water_liters.toLocaleString()} L</p>
//                   <p className="text-xs text-slate-400 mt-0.5">{t("waterRequiredDesc")}</p>
//                 </div>
//                 <div className="bg-white rounded-xl p-4 border border-slate-100">
//                   <p className="text-xs text-slate-400 mb-1">{t("bestTime")}</p>
//                   <p className="text-sm font-bold text-slate-900">{prediction.recommended_time}</p>
//                   <p className="text-sm font-bold text-slate-900">{translatedRecommendedTime}</p>
//                 </div>
//                 <div className="bg-white rounded-xl p-4 border border-slate-100">
//                   <p className="text-xs text-slate-400 mb-1">{t("nextIrrigation")}</p>
//                   <p className="text-xl font-bold text-slate-900">{t(prediction.next_irrigation_in_days === 1 ? "inDay" : "inDays", { days: prediction.next_irrigation_in_days })}</p>
//                 </div>
//               </div>
//             </div>
//           ) : null}
//         </div>
//       </div>
//     </div>
//   );
// }