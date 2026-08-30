"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { getMyAlerts, markAlertRead, markAllAlertsRead, AlertEntry, AlertListResponse } from "@/lib/api";
import { Bell, Droplet, Cloud, TrendingUp, MapPin, Lightbulb } from "lucide-react";
import { useTranslatedText } from "@/hooks/useTranslatedText";

// const typeIcon: Record<string, any> = {
//   irrigation: Droplet,
//   weather: Cloud,
//   recommendation_change: TrendingUp,
// };


const typeIcon: Record<string, any> = {
  irrigation: Droplet,
  weather: Cloud,
  weather_summary: Cloud,
  recommendation_change: TrendingUp,
};

const typeColor: Record<string, string> = {
  irrigation: "bg-amber-50 text-amber-600",
  weather: "bg-blue-50 text-blue-600",
  recommendation_change: "bg-purple-50 text-purple-600",
};

const priorityDot: Record<string, string> = {
  High: "bg-red-500",
  Medium: "bg-amber-500",
  Low: "bg-green-500",
};

type FilterTab = "all" | "unread" | "irrigation" | "weather" | "recommendation_change";


function AlertRow({ alert, onClick }: { alert: AlertEntry; onClick: () => void }) {
  const translatedFarmName = useTranslatedText(alert.farm_name);
  const translatedMessage = useTranslatedText(alert.message);
  const Icon = typeIcon[alert.alert_type] || Bell;
  const iconColor = typeColor[alert.alert_type] || "bg-slate-50 text-slate-600";
  const rowClass = "bg-white rounded-2xl border p-4 sm:p-5 cursor-pointer transition-colors " + (!alert.is_read ? "border-green-200" : "border-slate-100 hover:bg-slate-50");

  return (
    <div onClick={onClick} className={rowClass}>
      <div className="flex items-start gap-3">
        <div className={"w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 " + iconColor}>
          <Icon className="w-4.5 h-4.5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-slate-900">{translatedFarmName}</p>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-xs text-slate-400">{new Date(alert.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
              {!alert.is_read && <span className={"w-2 h-2 rounded-full " + priorityDot[alert.priority]}></span>}
            </div>
          </div>
          <p className="text-sm text-slate-600 mt-1">{translatedMessage}</p>
        </div>
      </div>
    </div>
  );
}

export default function AlertsPage() {
  const { farmer, token, loading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<AlertListResponse | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [tab, setTab] = useState<FilterTab>("all");

  useEffect(() => {
    if (!loading && !farmer) router.push("/login");
  }, [loading, farmer, router]);

  async function loadAlerts() {
    if (!token) return;
    const result = await getMyAlerts(token);
    setData(result);
    setPageLoading(false);
  }

  useEffect(() => {
    loadAlerts();
  }, [token]);

  async function handleAlertClick(alert: AlertEntry) {
    if (!token || alert.is_read) return;
    await markAlertRead(alert.id, token);
    loadAlerts();
  }

  async function handleMarkAllRead() {
    if (!token) return;
    await markAllAlertsRead(token);
    loadAlerts();
  }

  if (loading || !farmer) return null;
  if (pageLoading || !data) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6 md:p-8">
        <div className="max-w-6xl mx-auto space-y-3">
          <div className="h-20 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
          <div className="h-20 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
        </div>
      </div>
    );
  }

  const filteredAlerts = data.alerts.filter((a) => {
    if (tab === "all") return true;
    if (tab === "unread") return !a.is_read;
    return a.alert_type === tab;
  });

  const tabs: { key: FilterTab; label: string; count: number }[] = [
    { key: "all", label: "All", count: data.alerts.length },
    { key: "unread", label: "Unread", count: data.unread_count },
    { key: "irrigation", label: "Irrigation", count: data.irrigation_count },
    { key: "weather", label: "Weather", count: data.weather_count },
    { key: "recommendation_change", label: "Changes", count: data.system_count },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2"><Bell className="w-6 h-6 text-green-600" /> Alerts &amp; Notifications</h1>
            <p className="text-slate-500 text-sm mt-1">Stay updated about your farms, weather and irrigation.</p>
          </div>
          {data.unread_count > 0 && (
            <button onClick={handleMarkAllRead} className="inline-flex items-center gap-1.5 text-sm text-green-700 border border-green-200 bg-green-50 px-4 py-2 rounded-xl font-medium hover:bg-green-100">
              Mark all as read
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
          <div>
            <div className="flex flex-wrap gap-2 mb-4">
              {tabs.map((t) => {
                const active = tab === t.key;
                const cls = active
                  ? "bg-green-600 text-white border-green-600"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50";
                return (
                  <button key={t.key} onClick={() => setTab(t.key)} className={"flex items-center gap-1.5 text-sm font-medium px-3.5 py-2 rounded-full border transition " + cls}>
                    {t.label} <span className={active ? "opacity-90" : "text-slate-400"}>{t.count}</span>
                  </button>
                );
              })}
            </div>

            {filteredAlerts.length === 0 ? (
              <div className="bg-white p-10 rounded-2xl border border-slate-100 text-center">
                <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bell className="w-7 h-7 text-green-600" />
                </div>
                <p className="text-slate-600 font-medium mb-1">No alerts here</p>
                <p className="text-slate-400 text-sm">You will see irrigation, weather and recommendation alerts here as they happen.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredAlerts.map((alert) => (
  <AlertRow key={alert.id} alert={alert} onClick={() => handleAlertClick(alert)} />
))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-100 p-5">
              <p className="text-sm font-semibold text-slate-900 mb-3">Alert Summary</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 rounded-xl p-3">
                  <p className="text-xl font-bold text-slate-900">{data.unread_count}</p>
                  <p className="text-xs text-slate-500">Unread</p>
                </div>
                <div className="bg-red-50 rounded-xl p-3">
                  <p className="text-xl font-bold text-red-600">{data.high_priority_count}</p>
                  <p className="text-xs text-slate-500">High priority</p>
                </div>
                <div className="bg-amber-50 rounded-xl p-3">
                  <p className="text-xl font-bold text-amber-600">{data.irrigation_count}</p>
                  <p className="text-xs text-slate-500">Irrigation</p>
                </div>
                <div className="bg-blue-50 rounded-xl p-3">
                  <p className="text-xl font-bold text-blue-600">{data.weather_count}</p>
                  <p className="text-xs text-slate-500">Weather</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 p-5">
              <p className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-1.5"><MapPin className="w-4 h-4 text-slate-400" /> Farms with Alerts</p>
              {data.farms_with_alerts.length === 0 ? (
                <p className="text-xs text-slate-400">No alerts yet</p>
              ) : (
                <div className="space-y-2">
                  {data.farms_with_alerts.map((f) => (
                    <div key={f.farm_name} className="flex items-center justify-between text-sm">
                      <span className="text-slate-700 truncate">{f.farm_name}</span>
                      <span className="text-xs bg-slate-100 text-slate-600 font-medium px-2 py-0.5 rounded-full">{f.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-green-50 border border-green-100 rounded-2xl p-5">
              <p className="text-sm font-semibold text-slate-900 mb-1 flex items-center gap-1.5"><Lightbulb className="w-4 h-4 text-green-600" /> Did you know?</p>
              <p className="text-xs text-slate-600">Following irrigation recommendations closely can help reduce water usage significantly over a growing season.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}





















// chaged this recently 



// "use client";

// import { useEffect, useState } from "react";
// import { useAuth } from "@/context/AuthContext";
// import { useRouter } from "next/navigation";
// import { getMyAlerts, markAlertRead, markAllAlertsRead, AlertEntry } from "@/lib/api";
// import { Bell, Droplet } from "lucide-react";

// const needColor: Record<string, string> = {
//   Low: "bg-green-50 text-green-700",
//   Medium: "bg-amber-50 text-amber-700",
//   High: "bg-red-50 text-red-700",
// };

// export default function AlertsPage() {
//   const { farmer, token, loading } = useAuth();
//   const router = useRouter();
//   const [alerts, setAlerts] = useState<AlertEntry[]>([]);
//   const [unreadCount, setUnreadCount] = useState(0);
//   const [pageLoading, setPageLoading] = useState(true);

//   useEffect(() => {
//     if (!loading && !farmer) router.push("/login");
//   }, [loading, farmer, router]);

//   async function loadAlerts() {
//     if (!token) return;
//     const data = await getMyAlerts(token);
//     setAlerts(data.alerts);
//     setUnreadCount(data.unread_count);
//     setPageLoading(false);
//   }

//   useEffect(() => {
//     loadAlerts();
//   }, [token]);

//   async function handleAlertClick(alert: AlertEntry) {
//     if (!token || alert.is_read) return;
//     await markAlertRead(alert.id, token);
//     loadAlerts();
//   }

//   async function handleMarkAllRead() {
//     if (!token) return;
//     await markAllAlertsRead(token);
//     loadAlerts();
//   }

//   if (loading || !farmer) return null;

//   return (
//     <div className="min-h-screen bg-slate-50 p-4 sm:p-6 md:p-8">
//       <div className="max-w-3xl mx-auto">
//         <div className="flex items-center justify-between mb-6">
//           <div>
//             <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2"><Bell className="w-6 h-6 text-green-600" /> Alerts & Notifications</h1>
//             <p className="text-slate-500 text-sm mt-1">{unreadCount > 0 ? unreadCount + " unread alert" + (unreadCount === 1 ? "" : "s") : "All caught up"}</p>
//           </div>
//           {unreadCount > 0 && (
//             <button onClick={handleMarkAllRead} className="text-sm text-green-600 font-medium hover:underline">Mark all read</button>
//           )}
//         </div>

//         {pageLoading ? (
//           <div className="space-y-3">
//             <div className="h-20 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
//             <div className="h-20 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
//             <div className="h-20 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
//           </div>
//         ) : alerts.length === 0 ? (
//           <div className="bg-white p-10 rounded-2xl border border-slate-100 text-center">
//             <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
//               <Bell className="w-7 h-7 text-green-600" />
//             </div>
//             <p className="text-slate-600 font-medium mb-1">No alerts yet</p>
//             <p className="text-slate-400 text-sm">You will see irrigation alerts here once your farms cross their configured thresholds.</p>
//           </div>
//         ) : (
//           <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
//             {alerts.map((alert) => {
//               const colorClass = needColor[alert.irrigation_need] || "bg-slate-50 text-slate-600";
//               const rowClass = "flex items-start gap-3 px-5 py-4 border-b border-slate-50 last:border-0 cursor-pointer hover:bg-slate-50 transition-colors" + (!alert.is_read ? " bg-green-50/30" : "");
//               return (
//                 <div key={alert.id} onClick={() => handleAlertClick(alert)} className={rowClass}>
//                   <div className={"w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 " + colorClass}>
//                     <Droplet className="w-4 h-4" />
//                   </div>
//                   <div className="min-w-0 flex-1">
//                     <div className="flex items-center gap-2">
//                       <p className="text-sm font-semibold text-slate-900">{alert.farm_name}</p>
//                       <span className={"text-xs font-medium px-2 py-0.5 rounded-full " + colorClass}>{alert.irrigation_need}</span>
//                     </div>
//                     <p className="text-sm text-slate-600 mt-0.5">{alert.message}</p>
//                     <p className="text-xs text-slate-400 mt-1">{new Date(alert.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
//                   </div>
//                   {!alert.is_read && <span className="w-2.5 h-2.5 bg-green-500 rounded-full flex-shrink-0 mt-1.5"></span>}
//                 </div>
//               );
//             })}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }