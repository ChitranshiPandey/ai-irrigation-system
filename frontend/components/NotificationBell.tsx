"use client";

import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { getMyAlerts, markAlertRead, markAllAlertsRead, AlertEntry } from "@/lib/api";
import { useTranslatedText } from "@/hooks/useTranslatedText";
import { Bell, Droplet, X, Clock } from "lucide-react";

const needColor: Record<string, string> = {
  Low: "bg-green-50 text-green-700",
  Medium: "bg-amber-50 text-amber-700",
  High: "bg-red-50 text-red-700",
};

function BellAlertRow({ alert, onClick }: { alert: AlertEntry; onClick: () => void }) {
  const translatedFarmName = useTranslatedText(alert.farm_name);
  const translatedMessage = useTranslatedText(alert.message);
  return (
    <div onClick={onClick} className={`flex items-start gap-3 px-4 py-3 border-b border-slate-50 last:border-0 cursor-pointer hover:bg-slate-50 ${!alert.is_read ? "bg-green-50/40" : ""}`}>
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${needColor[alert.irrigation_need || ""] || "bg-slate-50 text-slate-600"}`}>
        <Droplet className="w-4 h-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-slate-900 font-medium truncate">{translatedFarmName}</p>
        <p className="text-xs text-slate-500 line-clamp-2">{translatedMessage}</p>
        <p className="text-xs text-slate-400 mt-0.5">{new Date(alert.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
      </div>
      {!alert.is_read && <span className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0 mt-1.5"></span>}
    </div>
  );
}

function AlertToast({ alert, onClose, onView }: { alert: AlertEntry; onClose: () => void; onView: () => void }) {
  const translatedFarmName = useTranslatedText(alert.farm_name);
  const translatedMessage = useTranslatedText(alert.message);

  useEffect(() => {
    const timer = setTimeout(onClose, 8000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed bottom-6 right-6 z-[60] w-80 bg-white border border-slate-100 shadow-xl rounded-2xl overflow-hidden">
      <div className="flex items-start gap-3 p-4">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${needColor[alert.irrigation_need || ""] || "bg-slate-50 text-slate-600"}`}>
          <Droplet className="w-4.5 h-4.5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-bold text-slate-900 truncate">{translatedFarmName}</p>
            <span className="text-[10px] font-bold text-white bg-green-500 px-1.5 py-0.5 rounded-full flex-shrink-0">New</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">{translatedMessage}</p>
          <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1"><Clock className="w-3 h-3" /> Just now</p>
          <button onClick={onView} className="text-xs font-medium text-green-600 hover:underline mt-2">View Recommendation →</button>
        </div>
        <button onClick={onClose} className="text-slate-300 hover:text-slate-500 flex-shrink-0">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default function NotificationBell({ variant = "dark" }: { variant?: "light" | "dark" }) {
  const { token } = useAuth();
  const [alerts, setAlerts] = useState<AlertEntry[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [toastAlert, setToastAlert] = useState<AlertEntry | null>(null);
  const seenIds = useRef<Set<number> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  async function loadAlerts() {
    if (!token) return;
    try {
      const data = await getMyAlerts(token);
      setAlerts(data.alerts.slice(0, 5));
      setUnreadCount(data.unread_count);

      const currentIds = new Set(data.alerts.map((a) => a.id));

      if (seenIds.current === null) {
        seenIds.current = currentIds;
      } else {
        const newest = data.alerts.find((a) => !seenIds.current!.has(a.id) && !a.is_read);
        if (newest) {
          setToastAlert(newest);
        }
        seenIds.current = currentIds;
      }
    } catch {}
  }

  useEffect(() => {
    loadAlerts();
    intervalRef.current = setInterval(loadAlerts, 30000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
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

  const buttonClass =
    variant === "light"
      ? "relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm transition"
      : "relative inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/10 text-white hover:bg-white/20 transition";

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className={buttonClass}>
        <Bell className="w-4.5 h-4.5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)}></div>
          <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-100 rounded-2xl shadow-lg overflow-hidden z-50">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
              <p className="font-semibold text-slate-900 text-sm">Notifications</p>
              {unreadCount > 0 && (
                <button onClick={handleMarkAllRead} className="text-xs text-green-600 hover:underline">Mark all read</button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto">
              {alerts.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-8">No alerts yet</p>
              ) : (
                alerts.map((alert) => (
                  <BellAlertRow key={alert.id} alert={alert} onClick={() => handleAlertClick(alert)} />
                ))
              )}
            </div>
            <a href="/dashboard/alerts" onClick={() => setOpen(false)} className="block text-center text-sm text-green-600 font-medium py-3 border-t border-slate-100 hover:bg-slate-50">
              View all alerts
            </a>
          </div>
        </>
      )}

      {toastAlert && (
        <AlertToast
          alert={toastAlert}
          onClose={() => setToastAlert(null)}
          onView={() => {
            handleAlertClick(toastAlert);
            window.location.href = `/dashboard/farms/${toastAlert.farm_id}`;
          }}
        />
      )}
    </div>
  );
}































// "use client";

// import { useEffect, useState, useRef } from "react";
// import { useAuth } from "@/context/AuthContext";
// import { getMyAlerts, markAlertRead, markAllAlertsRead, AlertEntry } from "@/lib/api";
// import { useTranslatedText } from "@/hooks/useTranslatedText";
// import { Bell, Droplet, X, Clock } from "lucide-react";

// const needColor: Record<string, string> = {
//   Low: "bg-green-50 text-green-700",
//   Medium: "bg-amber-50 text-amber-700",
//   High: "bg-red-50 text-red-700",
// };

// function BellAlertRow({ alert, onClick }: { alert: AlertEntry; onClick: () => void }) {
//   const translatedFarmName = useTranslatedText(alert.farm_name);
//   const translatedMessage = useTranslatedText(alert.message);
//   return (
//     <div onClick={onClick} className={`flex items-start gap-3 px-4 py-3 border-b border-slate-50 last:border-0 cursor-pointer hover:bg-slate-50 ${!alert.is_read ? "bg-green-50/40" : ""}`}>
//       <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${needColor[alert.irrigation_need || ""] || "bg-slate-50 text-slate-600"}`}>
//         <Droplet className="w-4 h-4" />
//       </div>
//       <div className="min-w-0 flex-1">
//         <p className="text-sm text-slate-900 font-medium truncate">{translatedFarmName}</p>
//         <p className="text-xs text-slate-500 line-clamp-2">{translatedMessage}</p>
//         <p className="text-xs text-slate-400 mt-0.5">{new Date(alert.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
//       </div>
//       {!alert.is_read && <span className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0 mt-1.5"></span>}
//     </div>
//   );
// }

// function AlertToast({ alert, onClose, onView }: { alert: AlertEntry; onClose: () => void; onView: () => void }) {
//   const translatedFarmName = useTranslatedText(alert.farm_name);
//   const translatedMessage = useTranslatedText(alert.message);

//   useEffect(() => {
//     const timer = setTimeout(onClose, 8000);
//     return () => clearTimeout(timer);
//   }, [onClose]);

//   return (
//     <div className="fixed bottom-6 right-6 z-[60] w-80 bg-white border border-slate-100 shadow-xl rounded-2xl overflow-hidden">
//       <div className="flex items-start gap-3 p-4">
//         <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${needColor[alert.irrigation_need || ""] || "bg-slate-50 text-slate-600"}`}>
//           <Droplet className="w-4.5 h-4.5" />
//         </div>
//         <div className="min-w-0 flex-1">
//           <div className="flex items-center gap-2">
//             <p className="text-sm font-bold text-slate-900 truncate">{translatedFarmName}</p>
//             <span className="text-[10px] font-bold text-white bg-green-500 px-1.5 py-0.5 rounded-full flex-shrink-0">New</span>
//           </div>
//           <p className="text-xs text-slate-500 mt-1">{translatedMessage}</p>
//           <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1"><Clock className="w-3 h-3" /> Just now</p>
//           <button onClick={onView} className="text-xs font-medium text-green-600 hover:underline mt-2">View Recommendation →</button>
//         </div>
//         <button onClick={onClose} className="text-slate-300 hover:text-slate-500 flex-shrink-0">
//           <X className="w-4 h-4" />
//         </button>
//       </div>
//     </div>
//   );
// }

// export default function NotificationBell() {
//   const { token } = useAuth();
//   const [alerts, setAlerts] = useState<AlertEntry[]>([]);
//   const [unreadCount, setUnreadCount] = useState(0);
//   const [open, setOpen] = useState(false);
//   const [toastAlert, setToastAlert] = useState<AlertEntry | null>(null);
//   const seenIds = useRef<Set<number> | null>(null);
//   const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

//   async function loadAlerts() {
//     if (!token) return;
//     try {
//       const data = await getMyAlerts(token);
//       setAlerts(data.alerts.slice(0, 5));
//       setUnreadCount(data.unread_count);

//       const currentIds = new Set(data.alerts.map((a) => a.id));

//       if (seenIds.current === null) {
//         seenIds.current = currentIds;
//       } else {
//         const newest = data.alerts.find((a) => !seenIds.current!.has(a.id) && !a.is_read);
//         if (newest) {
//           setToastAlert(newest);
//         }
//         seenIds.current = currentIds;
//       }
//     } catch {}
//   }

//   useEffect(() => {
//     loadAlerts();
//     intervalRef.current = setInterval(loadAlerts, 30000);
//     return () => {
//       if (intervalRef.current) clearInterval(intervalRef.current);
//     };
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

//   return (
//     <div className="relative">
//       <button onClick={() => setOpen(!open)} className="relative inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/10 text-white hover:bg-white/20 transition">
//         <Bell className="w-4 h-4" />
//         {unreadCount > 0 && (
//           <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
//             {unreadCount > 9 ? "9+" : unreadCount}
//           </span>
//         )}
//       </button>

//       {open && (
//         <>
//           <div className="fixed inset-0 z-40" onClick={() => setOpen(false)}></div>
//           <div className="absolute left-0 mt-2 w-80 bg-white border border-slate-100 rounded-2xl shadow-lg overflow-hidden z-50">
//             <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
//               <p className="font-semibold text-slate-900 text-sm">Notifications</p>
//               {unreadCount > 0 && (
//                 <button onClick={handleMarkAllRead} className="text-xs text-green-600 hover:underline">Mark all read</button>
//               )}
//             </div>
//             <div className="max-h-80 overflow-y-auto">
//               {alerts.length === 0 ? (
//                 <p className="text-sm text-slate-400 text-center py-8">No alerts yet</p>
//               ) : (
//                 alerts.map((alert) => (
//                   <BellAlertRow key={alert.id} alert={alert} onClick={() => handleAlertClick(alert)} />
//                 ))
//               )}
//             </div>
//             <a href="/dashboard/alerts" onClick={() => setOpen(false)} className="block text-center text-sm text-green-600 font-medium py-3 border-t border-slate-100 hover:bg-slate-50">
//               View all alerts
//             </a>
//           </div>
//         </>
//       )}

//       {toastAlert && (
//         <AlertToast
//           alert={toastAlert}
//           onClose={() => setToastAlert(null)}
//           onView={() => {
//             handleAlertClick(toastAlert);
//             window.location.href = `/dashboard/farms/${toastAlert.farm_id}`;
//           }}
//         />
//       )}
//     </div>
//   );
// }

































// "use client";

// import { useEffect, useState, useRef } from "react";
// import { useAuth } from "@/context/AuthContext";
// import { getMyAlerts, markAlertRead, markAllAlertsRead, AlertEntry } from "@/lib/api";
// import { useTranslatedText } from "@/hooks/useTranslatedText";
// import { Bell, Droplet, X, Clock } from "lucide-react";

// const needColor: Record<string, string> = {
//   Low: "bg-green-50 text-green-700",
//   Medium: "bg-amber-50 text-amber-700",
//   High: "bg-red-50 text-red-700",
// };

// function BellAlertRow({ alert, onClick }: { alert: AlertEntry; onClick: () => void }) {
//   const translatedFarmName = useTranslatedText(alert.farm_name);
//   const translatedMessage = useTranslatedText(alert.message);
//   return (
//     <div onClick={onClick} className={`flex items-start gap-3 px-4 py-3 border-b border-slate-50 last:border-0 cursor-pointer hover:bg-slate-50 ${!alert.is_read ? "bg-green-50/40" : ""}`}>
//       <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${needColor[alert.irrigation_need || ""] || "bg-slate-50 text-slate-600"}`}>
//         <Droplet className="w-4 h-4" />
//       </div>
//       <div className="min-w-0 flex-1">
//         <p className="text-sm text-slate-900 font-medium truncate">{translatedFarmName}</p>
//         <p className="text-xs text-slate-500 line-clamp-2">{translatedMessage}</p>
//         <p className="text-xs text-slate-400 mt-0.5">{new Date(alert.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
//       </div>
//       {!alert.is_read && <span className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0 mt-1.5"></span>}
//     </div>
//   );
// }

// function AlertToast({ alert, onClose, onView }: { alert: AlertEntry; onClose: () => void; onView: () => void }) {
//   const translatedFarmName = useTranslatedText(alert.farm_name);
//   const translatedMessage = useTranslatedText(alert.message);

//   useEffect(() => {
//     const timer = setTimeout(onClose, 8000);
//     return () => clearTimeout(timer);
//   }, [onClose]);

//   return (
//     <div className="fixed bottom-6 right-6 z-[60] w-80 bg-white border border-slate-100 shadow-xl rounded-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-3">
//       <div className="flex items-start gap-3 p-4">
//         <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${needColor[alert.irrigation_need || ""] || "bg-slate-50 text-slate-600"}`}>
//           <Droplet className="w-4.5 h-4.5" />
//         </div>
//         <div className="min-w-0 flex-1">
//           <div className="flex items-center gap-2">
//             <p className="text-sm font-bold text-slate-900 truncate">{translatedFarmName}</p>
//             <span className="text-[10px] font-bold text-white bg-green-500 px-1.5 py-0.5 rounded-full flex-shrink-0">New</span>
//           </div>
//           <p className="text-xs text-slate-500 mt-1">{translatedMessage}</p>
//           <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1"><Clock className="w-3 h-3" /> Just now</p>
//           <button onClick={onView} className="text-xs font-medium text-green-600 hover:underline mt-2">View Recommendation →</button>
//         </div>
//         <button onClick={onClose} className="text-slate-300 hover:text-slate-500 flex-shrink-0">
//           <X className="w-4 h-4" />
//         </button>
//       </div>
//     </div>
//   );
// }

// export default function NotificationBell() {
//   const { token } = useAuth();
//   const [alerts, setAlerts] = useState<AlertEntry[]>([]);
//   const [unreadCount, setUnreadCount] = useState(0);
//   const [open, setOpen] = useState(false);
//   const [toastAlert, setToastAlert] = useState<AlertEntry | null>(null);
//   const seenIds = useRef<Set<number> | null>(null);
//   const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

//   async function loadAlerts() {
//     if (!token) return;
//     try {
//       const data = await getMyAlerts(token);
//       setAlerts(data.alerts.slice(0, 5));
//       setUnreadCount(data.unread_count);

//       const currentIds = new Set(data.alerts.map((a) => a.id));

//       if (seenIds.current === null) {
//         // First load ever -- just record what exists, don't pop toasts for old alerts
//         seenIds.current = currentIds;
//       } else {
//         const newest = data.alerts.find((a) => !seenIds.current!.has(a.id) && !a.is_read);
//         if (newest) {
//           setToastAlert(newest);
//         }
//         seenIds.current = currentIds;
//       }
//     } catch {}
//   }

//   useEffect(() => {
//     loadAlerts();
//     intervalRef.current = setInterval(loadAlerts, 30000);
//     return () => {
//       if (intervalRef.current) clearInterval(intervalRef.current);
//     };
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

//   return (
//     <div className="relative">
//       <button onClick={() => setOpen(!open)} className="relative inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/10 text-white hover:bg-white/20 transition">
//         <Bell className="w-4 h-4" />
//         {unreadCount > 0 && (
//           <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
//             {unreadCount > 9 ? "9+" : unreadCount}
//           </span>
//         )}
//       </button>

//       {open && (
//         <>
//           <div className="fixed inset-0 z-40" onClick={() => setOpen(false)}></div>
//           <div className="absolute left-0 mt-2 w-80 bg-white border border-slate-100 rounded-2xl shadow-lg overflow-hidden z-50">
//             <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
//               <p className="font-semibold text-slate-900 text-sm">Notifications</p>
//               {unreadCount > 0 && (
//                 <button onClick={handleMarkAllRead} className="text-xs text-green-600 hover:underline">Mark all read</button>
//               )}
//             </div>
//             <div className="max-h-80 overflow-y-auto">
//               {alerts.length === 0 ? (
//                 <p className="text-sm text-slate-400 text-center py-8">No alerts yet</p>
//               ) : (
//                 alerts.map((alert) => (
//                   <BellAlertRow key={alert.id} alert={alert} onClick={() => handleAlertClick(alert)} />
//                 ))
//               )}
//             </div>
//             <a href="/dashboard/alerts" onClick={() => setOpen(false)} className="block text-center text-sm text-green-600 font-medium py-3 border-t border-slate-100 hover:bg-slate-50">
//               View all alerts
//             </a>
//           </div>
//         </>
//       )}

//       {toastAlert && (
//         <AlertToast
//           alert={toastAlert}
//           onClose={() => setToastAlert(null)}
//           onView={() => {
//             handleAlertClick(toastAlert);
//             window.location.href = `/dashboard/farms/${toastAlert.farm_id}`;
//           }}
//         />
//       )}
//     </div>
//   );
// }




























// "use client";

// import { useEffect, useState, useRef } from "react";
// import { useAuth } from "@/context/AuthContext";
// import { getMyAlerts, markAlertRead, markAllAlertsRead, AlertEntry } from "@/lib/api";
// import { Bell, Droplet } from "lucide-react";
// import { useTranslatedText } from "@/hooks/useTranslatedText";

// const needColor: Record<string, string> = {
//   Low: "bg-green-50 text-green-700",
//   Medium: "bg-amber-50 text-amber-700",
//   High: "bg-red-50 text-red-700",
// };

// function BellAlertRow({ alert, onClick }: { alert: AlertEntry; onClick: () => void }) {
//   const translatedFarmName = useTranslatedText(alert.farm_name);
//   const translatedMessage = useTranslatedText(alert.message);
//   return (
//     <div
//       onClick={onClick}
//       className={`flex items-start gap-3 px-4 py-3 border-b border-slate-50 last:border-0 cursor-pointer hover:bg-slate-50 ${!alert.is_read ? "bg-green-50/40" : ""}`}
//     >
//       <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${needColor[alert.irrigation_need || ""] || "bg-slate-50 text-slate-600"}`}>
//         <Droplet className="w-4 h-4" />
//       </div>
//       <div className="min-w-0 flex-1">
//         <p className="text-sm text-slate-900 font-medium truncate">{translatedFarmName}</p>
//         <p className="text-xs text-slate-500 line-clamp-2">{translatedMessage}</p>
//         <p className="text-xs text-slate-400 mt-0.5">
//           {new Date(alert.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
//         </p>
//       </div>
//       {!alert.is_read && <span className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0 mt-1.5"></span>}
//     </div>
//   );
// }


// export default function NotificationBell() {
//   const { token } = useAuth();
//   const [alerts, setAlerts] = useState<AlertEntry[]>([]);
//   const [unreadCount, setUnreadCount] = useState(0);
//   const [open, setOpen] = useState(false);
//   const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

//   async function loadAlerts() {
//     if (!token) return;
//     try {
//       const data = await getMyAlerts(token);
//       setAlerts(data.alerts.slice(0, 5));
//       setUnreadCount(data.unread_count);
//     } catch {}
//   }

//   useEffect(() => {
//     loadAlerts();
//     intervalRef.current = setInterval(loadAlerts, 30000); // poll every 30s
//     return () => {
//       if (intervalRef.current) clearInterval(intervalRef.current);
//     };
//   }, [token]);

//   async function handleOpen() {
//     setOpen(!open);
//   }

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

//   return (
//     <div className="relative">
//       <button onClick={handleOpen} className="relative inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/10 text-white hover:bg-white/20 transition">
//         <Bell className="w-4 h-4" />
//         {unreadCount > 0 && (
//           <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
//             {unreadCount > 9 ? "9+" : unreadCount}
//           </span>
//         )}
//       </button>

//       {open && (
//         <>
//           <div className="fixed inset-0 z-40" onClick={() => setOpen(false)}></div>
//           <div className="absolute left-0 mt-2 w-80 bg-white border border-slate-100 rounded-2xl shadow-lg overflow-hidden z-50">
//             <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
//               <p className="font-semibold text-slate-900 text-sm">Notifications</p>
//               {unreadCount > 0 && (
//                 <button onClick={handleMarkAllRead} className="text-xs text-green-600 hover:underline">Mark all read</button>
//               )}
//             </div>
//             <div className="max-h-80 overflow-y-auto">
//               {alerts.length === 0 ? (
//                 <p className="text-sm text-slate-400 text-center py-8">No alerts yet</p>
//               ) : (
//                 alerts.map((alert) => (
//   <BellAlertRow key={alert.id} alert={alert} onClick={() => handleAlertClick(alert)} />
// ))
//               )}
//             </div>
//             <a href="/dashboard/alerts" onClick={() => setOpen(false)} className="block text-center text-sm text-green-600 font-medium py-3 border-t border-slate-100 hover:bg-slate-50">
//               View all alerts
//             </a>
//           </div>
//         </>
//       )}
//     </div>
//   );
// }