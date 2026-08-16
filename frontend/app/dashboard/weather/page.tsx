"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { getMyFarms, getFarmWeather } from "@/lib/api";
import { Farm } from "@/types/farm";
import { Weather } from "@/types/weather";
import { Cloud, Droplet, Wind, MapPin } from "lucide-react";

export default function AllWeatherPage() {
  const { farmer, token, loading } = useAuth();
  const router = useRouter();
  const t = useTranslations("weatherPage");

  const [farms, setFarms] = useState<Farm[]>([]);
  const [weatherMap, setWeatherMap] = useState<Record<number, Weather>>({});
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    if (!loading && !farmer) router.push("/login");
  }, [loading, farmer, router]);

  useEffect(() => {
    if (!token) return;
    getMyFarms(token).then(async (farmList) => {
      setFarms(farmList);
      const results: Record<number, Weather> = {};
      await Promise.all(
        farmList.map(async (farm) => {
          try {
            results[farm.id] = await getFarmWeather(farm.id, token);
          } catch {
            // skip farms where weather fetch fails
          }
        })
      );
      setWeatherMap(results);
      setPageLoading(false);
    });
  }, [token]);

  if (loading || !farmer) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{t("title")}</h1>
          <p className="text-slate-500 text-sm mt-1">{t("subtitle")}</p>
        </div>

        {pageLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white border border-slate-100 rounded-2xl h-52 animate-pulse" />
            ))}
          </div>
        ) : farms.length === 0 ? (
          <div className="bg-white p-8 sm:p-12 rounded-2xl border border-slate-100 text-center">
            <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Cloud className="w-7 h-7 text-blue-500" />
            </div>
            <p className="text-slate-600 font-medium mb-1">{t("noWeatherTitle")}</p>
            <p className="text-slate-400 text-sm mb-4">{t("noWeatherDesc")}</p>
            <a href="/farms/new" className="text-green-700 font-medium hover:underline text-sm">{t("addFirstFarm")}</a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {farms.map((farm) => {
              const w = weatherMap[farm.id];
              return (
                <div key={farm.id} className="bg-gradient-to-br from-[#0d3b2e] to-[#146b4f] rounded-2xl p-5 sm:p-6 text-white">
                  <div className="flex items-center gap-2 mb-4">
                    <Cloud className="w-5 h-5 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{farm.farm_name}</p>
                      <p className="text-xs text-green-200 flex items-center gap-1 truncate"><MapPin className="w-3 h-3 flex-shrink-0" /> {farm.district}, {farm.state}</p>
                    </div>
                  </div>
                  {w ? (
                    <>
                      <p className="text-2xl sm:text-3xl font-bold mb-1">{w.temperature}°C</p>
                      <p className="text-green-200 text-sm mb-4 capitalize">{w.description}</p>
                      <div className="grid grid-cols-3 gap-2 text-xs border-t border-white/20 pt-3">
                        <div><p className="text-green-200 flex items-center gap-1"><Droplet className="w-3 h-3" /> {t("humidity")}</p><p className="font-semibold">{w.humidity}%</p></div>
                        <div><p className="text-green-200 flex items-center gap-1"><Wind className="w-3 h-3" /> {t("wind")}</p><p className="font-semibold">{w.wind_speed} m/s</p></div>
                        <div><p className="text-green-200">{t("rain")}</p><p className="font-semibold">{Math.round(w.rain_probability * 100)}%</p></div>
                      </div>
                    </>
                  ) : (
                    <p className="text-green-200 text-sm">{t("weatherUnavailable")}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}



























// "use client";

// import { useAuth } from "@/context/AuthContext";
// import { useRouter } from "next/navigation";
// import { useEffect, useState } from "react";
// import { getMyFarms, getFarmWeather } from "@/lib/api";
// import { Farm } from "@/types/farm";
// import { Weather } from "@/types/weather";
// import { Cloud, Droplet, Wind, MapPin } from "lucide-react";

// export default function AllWeatherPage() {
//   const { farmer, token, loading } = useAuth();
//   const router = useRouter();

//   const [farms, setFarms] = useState<Farm[]>([]);
//   const [weatherMap, setWeatherMap] = useState<Record<number, Weather>>({});
//   const [pageLoading, setPageLoading] = useState(true);

//   useEffect(() => {
//     if (!loading && !farmer) router.push("/login");
//   }, [loading, farmer, router]);

//   useEffect(() => {
//     if (!token) return;
//     getMyFarms(token).then(async (farmList) => {
//       setFarms(farmList);
//       const results: Record<number, Weather> = {};
//       await Promise.all(
//         farmList.map(async (farm) => {
//           try {
//             results[farm.id] = await getFarmWeather(farm.id, token);
//           } catch {
//             // skip farms where weather fetch fails
//           }
//         })
//       );
//       setWeatherMap(results);
//       setPageLoading(false);
//     });
//   }, [token]);

//   if (loading || !farmer) return null;

//   return (
//     <div className="min-h-screen bg-slate-50 p-4 sm:p-6 md:p-8">
//       <div className="max-w-5xl mx-auto">
//         <div className="mb-6">
//           <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Weather</h1>
//           <p className="text-slate-500 text-sm mt-1">Live weather for each of your farm locations.</p>
//         </div>

//         {pageLoading ? (
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
//             {[1, 2].map((i) => (
//               <div key={i} className="bg-white border border-slate-100 rounded-2xl h-52 animate-pulse" />
//             ))}
//           </div>
//         ) : farms.length === 0 ? (
//           <div className="bg-white p-8 sm:p-12 rounded-2xl border border-slate-100 text-center">
//             <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
//               <Cloud className="w-7 h-7 text-blue-500" />
//             </div>
//             <p className="text-slate-600 font-medium mb-1">No weather data yet</p>
//             <p className="text-slate-400 text-sm mb-4">Add a farm to see live weather here.</p>
//             <a href="/farms/new" className="text-green-700 font-medium hover:underline text-sm">Add your first farm</a>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
//             {farms.map((farm) => {
//               const w = weatherMap[farm.id];
//               return (
//                 <div key={farm.id} className="bg-gradient-to-br from-[#0d3b2e] to-[#146b4f] rounded-2xl p-5 sm:p-6 text-white">
//                   <div className="flex items-center gap-2 mb-4">
//                     <Cloud className="w-5 h-5 flex-shrink-0" />
//                     <div className="min-w-0">
//                       <p className="font-semibold text-sm truncate">{farm.farm_name}</p>
//                       <p className="text-xs text-green-200 flex items-center gap-1 truncate"><MapPin className="w-3 h-3 flex-shrink-0" /> {farm.district}, {farm.state}</p>
//                     </div>
//                   </div>
//                   {w ? (
//                     <>
//                       <p className="text-2xl sm:text-3xl font-bold mb-1">{w.temperature}°C</p>
//                       <p className="text-green-200 text-sm mb-4 capitalize">{w.description}</p>
//                       <div className="grid grid-cols-3 gap-2 text-xs border-t border-white/20 pt-3">
//                         <div><p className="text-green-200 flex items-center gap-1"><Droplet className="w-3 h-3" /> Humidity</p><p className="font-semibold">{w.humidity}%</p></div>
//                         <div><p className="text-green-200 flex items-center gap-1"><Wind className="w-3 h-3" /> Wind</p><p className="font-semibold">{w.wind_speed} m/s</p></div>
//                         <div><p className="text-green-200">Rain</p><p className="font-semibold">{Math.round(w.rain_probability * 100)}%</p></div>
//                       </div>
//                     </>
//                   ) : (
//                     <p className="text-green-200 text-sm">Weather unavailable</p>
//                   )}
//                 </div>
//               );
//             })}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }