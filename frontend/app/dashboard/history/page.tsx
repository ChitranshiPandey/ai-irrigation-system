"use client";

import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { getMyFarms, getFarmPredictionHistory, PredictionHistoryEntry } from "@/lib/api";
import { Farm } from "@/types/farm";
import { Calendar, Droplet, TrendingUp, Clock, Search, ChevronRight, Sprout } from "lucide-react";
import { LineChart, Line, ResponsiveContainer } from "recharts";

const DEPTH_MM: Record<string, number> = { Low: 10, Medium: 20, High: 32 };

const needBadgeColor: Record<string, string> = {
  Low: "bg-green-50 text-green-700",
  Medium: "bg-amber-50 text-amber-700",
  High: "bg-red-50 text-red-700",
};

interface FarmRow {
  farm: Farm;
  entries: PredictionHistoryEntry[];
}

export default function AllHistoryPage() {
  const { farmer, token, loading } = useAuth();
  const router = useRouter();

  const [rows, setRows] = useState<FarmRow[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!loading && !farmer) router.push("/login");
  }, [loading, farmer, router]);

  useEffect(() => {
    if (!token) return;
    getMyFarms(token).then(async (farmList) => {
      const results: FarmRow[] = await Promise.all(
        farmList.map(async (farm) => {
          try {
            const history = await getFarmPredictionHistory(farm.id, token);
            return { farm, entries: history.entries };
          } catch {
            return { farm, entries: [] };
          }
        })
      );
      setRows(results);
      setPageLoading(false);
    });
  }, [token]);

  const filteredRows = useMemo(
    () => rows.filter((r) => r.farm.farm_name.toLowerCase().includes(search.toLowerCase())),
    [rows, search]
  );

  // Real, computed stats -- not placeholder numbers
  const totalFarms = rows.length;
  const allEntries = rows.flatMap((r) => r.entries);
  const totalRecords = allEntries.length;
  const avgWaterLiters = allEntries.length
    ? Math.round(allEntries.reduce((sum, e) => sum + e.water_liters, 0) / allEntries.length)
    : 0;
  const lastActivity = allEntries.length
    ? new Date(Math.max(...allEntries.map((e) => new Date(e.created_at).getTime())))
    : null;

  if (loading || !farmer) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-6 h-6 text-green-600" /> Irrigation History
          </h1>
          <p className="text-slate-500 text-sm mt-1">Select a farm to see its full recommendation history and trend.</p>
        </div>

        {/* Stat cards -- all real, computed from logged data */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <div className="bg-white p-4 rounded-2xl border border-slate-100">
            <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center mb-3">
              <Sprout className="w-4.5 h-4.5 text-green-600" />
            </div>
            <p className="text-xl sm:text-2xl font-bold text-slate-900">{totalFarms}</p>
            <p className="text-xs text-slate-400">Registered farms</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100">
            <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center mb-3">
              <Droplet className="w-4.5 h-4.5 text-blue-600" />
            </div>
            <p className="text-xl sm:text-2xl font-bold text-slate-900">{totalRecords}</p>
            <p className="text-xs text-slate-400">Total recommendations</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100">
            <div className="w-9 h-9 bg-violet-50 rounded-xl flex items-center justify-center mb-3">
              <TrendingUp className="w-4.5 h-4.5 text-violet-600" />
            </div>
            <p className="text-xl sm:text-2xl font-bold text-slate-900">{avgWaterLiters.toLocaleString()} L</p>
            <p className="text-xs text-slate-400">Avg per recommendation</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-100">
            <div className="w-9 h-9 bg-orange-50 rounded-xl flex items-center justify-center mb-3">
              <Calendar className="w-4.5 h-4.5 text-orange-600" />
            </div>
            <p className="text-sm sm:text-base font-bold text-slate-900">
              {lastActivity ? lastActivity.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
            </p>
            <p className="text-xs text-slate-400">Latest activity</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-900">Farm History Overview</h2>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search farms..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-sm pl-9 pr-3 py-2 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
          </div>

          {pageLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-slate-50 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-slate-500">{rows.length === 0 ? "No farms yet." : "No farms match your search."}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-400 border-b border-slate-100">
                    <th className="px-5 py-3 font-medium">Farm Name</th>
                    <th className="px-5 py-3 font-medium">Last Irrigation</th>
                    <th className="px-5 py-3 font-medium">Irrigation Level</th>
                    <th className="px-5 py-3 font-medium">Water Applied</th>
                    <th className="px-5 py-3 font-medium">Next Irrigation</th>
                    <th className="px-5 py-3 font-medium">Trend</th>
                    <th className="px-5 py-3 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map(({ farm, entries }) => {
                    const latest = entries[0] || null;
                    const sparkData = [...entries].slice(0, 6).reverse().map((e) => ({ v: e.water_liters }));
                    const nextDate = latest
                      ? new Date(new Date(latest.created_at).getTime() + latest.next_irrigation_in_days * 86400000)
                      : null;
                    const mm = latest ? DEPTH_MM[latest.irrigation_need] ?? "—" : "—";

                    return (
                      <tr key={farm.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900">{farm.farm_name}</p>
                          <p className="text-xs text-slate-400">{farm.crop_type} · {farm.soil_type} Soil</p>
                          <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">{farm.district}, {farm.state}</p>
                        </td>
                        <td className="px-5 py-4 text-slate-700">
                          {latest ? (
                            <>
                              <p>{new Date(latest.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                              <p className="text-xs text-slate-400">{new Date(latest.created_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</p>
                            </>
                          ) : (
                            <span className="text-slate-400">No history yet</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          {latest ? (
                            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${needBadgeColor[latest.irrigation_need] || "bg-slate-50 text-slate-600"}`}>
                              {latest.irrigation_need}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          {latest ? (
                            <>
                              <p className="font-semibold text-slate-900">{latest.water_liters.toLocaleString()} L</p>
                              <p className="text-xs text-slate-400">{mm} mm</p>
                            </>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          {nextDate ? (
                            <>
                              <p className="text-slate-700">{nextDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                              <p className="text-xs text-slate-400">In {latest!.next_irrigation_in_days} days</p>
                            </>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          {sparkData.length >= 2 ? (
                            <div className="w-20 h-8">
                              <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={sparkData}>
                                  <Line type="monotone" dataKey="v" stroke="#15803d" strokeWidth={2} dot={false} />
                                </LineChart>
                              </ResponsiveContainer>
                            </div>
                          ) : (
                            <div className="w-20 h-px bg-slate-200" />
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <a href={`/dashboard/farms/${farm.id}/history`} className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 text-slate-400 hover:text-green-600 hover:border-green-200 transition-colors">
                            <ChevronRight className="w-4 h-4" />
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-start gap-2 bg-green-50 border border-green-100 rounded-xl px-4 py-3 text-sm text-green-800">
          <span>💡</span>
          <p><span className="font-semibold">Tip:</span> More history helps track real irrigation patterns for each farm over time.</p>
        </div>
      </div>
    </div>
  );
}


















// "use client";

// import { useAuth } from "@/context/AuthContext";
// import { useRouter } from "next/navigation";
// import { useEffect, useState } from "react";
// import { getMyFarms, getFarmPredictionHistory, PredictionHistoryEntry } from "@/lib/api";
// import { Farm } from "@/types/farm";
// import { History, Droplet, ChevronRight } from "lucide-react";

// const needColor: Record<string, string> = {
//   Low: "bg-green-50 text-green-700 border-green-100",
//   Medium: "bg-amber-50 text-amber-700 border-amber-100",
//   High: "bg-red-50 text-red-700 border-red-100",
// };

// export default function AllHistoryPage() {
//   const { farmer, token, loading } = useAuth();
//   const router = useRouter();

//   const [farms, setFarms] = useState<Farm[]>([]);
//   const [latestByFarm, setLatestByFarm] = useState<Record<number, PredictionHistoryEntry | null>>({});
//   const [pageLoading, setPageLoading] = useState(true);

//   useEffect(() => {
//     if (!loading && !farmer) router.push("/login");
//   }, [loading, farmer, router]);

//   useEffect(() => {
//     if (!token) return;
//     getMyFarms(token).then(async (farmList) => {
//       setFarms(farmList);
//       const results: Record<number, PredictionHistoryEntry | null> = {};
//       await Promise.all(
//         farmList.map(async (farm) => {
//           try {
//             const history = await getFarmPredictionHistory(farm.id, token);
//             results[farm.id] = history.entries[0] || null;
//           } catch {
//             results[farm.id] = null;
//           }
//         })
//       );
//       setLatestByFarm(results);
//       setPageLoading(false);
//     });
//   }, [token]);

//   if (loading || !farmer) return null;

//   return (
//     <div className="min-h-screen bg-slate-50 p-4 sm:p-6 md:p-8">
//       <div className="max-w-4xl mx-auto">
//         <div className="mb-6">
//           <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
//             <History className="w-6 h-6 text-green-600" /> Irrigation History
//           </h1>
//           <p className="text-slate-500 text-sm mt-1">Select a farm to see its full recommendation history and trend.</p>
//         </div>

//         {pageLoading ? (
//           <div className="space-y-3">
//             {[1, 2].map((i) => (
//               <div key={i} className="bg-white border border-slate-100 rounded-2xl h-20 animate-pulse" />
//             ))}
//           </div>
//         ) : farms.length === 0 ? (
//           <div className="bg-white p-8 sm:p-12 rounded-2xl border border-slate-100 text-center">
//             <p className="text-slate-500 mb-2">No farms yet.</p>
//             <a href="/farms/new" className="text-green-700 font-medium hover:underline text-sm">Add your first farm</a>
//           </div>
//         ) : (
//           <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
//             {farms.map((farm) => {
//               const latest = latestByFarm[farm.id];
//               const statusColor = latest ? (needColor[latest.irrigation_need] || "bg-slate-50 text-slate-600 border-slate-100") : "bg-slate-50 text-slate-400 border-slate-100";
//               const statusText = latest ? `${latest.irrigation_need} · ${latest.water_liters.toLocaleString()} L · ${new Date(latest.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}` : "No history yet";
//               return (
//                 <a key={farm.id} href={`/dashboard/farms/${farm.id}/history`} className="flex items-center justify-between px-5 py-4 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
//                   <div className="flex items-center gap-3 min-w-0">
//                     <div className={`w-10 h-10 rounded-lg flex items-center justify-center border flex-shrink-0 ${statusColor}`}>
//                       <Droplet className="w-4 h-4" />
//                     </div>
//                     <div className="min-w-0">
//                       <p className="text-sm font-semibold text-slate-900 truncate">{farm.farm_name}</p>
//                       <p className="text-xs text-slate-400">{statusText}</p>
//                     </div>
//                   </div>
//                   <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
//                 </a>
//               );
//             })}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }