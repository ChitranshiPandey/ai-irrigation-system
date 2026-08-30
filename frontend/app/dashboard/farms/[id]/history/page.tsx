"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getFarmById, getFarmPredictionHistory, PredictionHistoryEntry } from "@/lib/api";
import { Farm } from "@/types/farm";
import { ArrowLeft, History, Droplet } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Tooltip } from "recharts";

const needColor: Record<string, string> = {
  Low: "bg-green-50 text-green-700 border-green-100",
  Medium: "bg-amber-50 text-amber-700 border-amber-100",
  High: "bg-red-50 text-red-700 border-red-100",
};

export default function FarmHistoryPage() {
  const params = useParams();
  const router = useRouter();
  const { token, farmer, loading: authLoading } = useAuth();

  const [farm, setFarm] = useState<Farm | null>(null);
  const [entries, setEntries] = useState<PredictionHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !farmer) router.push("/login");
  }, [authLoading, farmer, router]);

  useEffect(() => {
    if (!token) return;
    const farmId = Number(params.id);

    Promise.all([
      getFarmById(farmId, token),
      getFarmPredictionHistory(farmId, token),
    ])
      .then(([farmData, historyData]) => {
        setFarm(farmData);
        setEntries(historyData.entries);
      })
      .finally(() => setLoading(false));
  }, [token, params.id]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-500">Loading...</p>
      </div>
    );
  }

  if (!farm) return null;

  // Chart wants oldest-to-newest order, and a short readable time label
  const chartData = [...entries].reverse().map((e) => ({
    time: new Date(e.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }),
    liters: Math.round(e.water_liters),
  }));

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <a href={`/dashboard/farms/${farm.id}`} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-green-600 mb-5 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to {farm.farm_name}
        </a>

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <History className="w-6 h-6 text-green-600" /> Irrigation History
          </h1>
          <p className="text-slate-500 text-sm mt-1">Recent AI recommendations for {farm.farm_name}</p>
        </div>

        {entries.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl border border-slate-100 text-center">
            <p className="text-slate-500">No history yet. View this farm's recommendation a few times to start building history.</p>
          </div>
        ) : (
          <>
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 mb-6">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Water Recommended Over Time</h2>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="time" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} label={{ value: "Liters", angle: -90, position: "insideLeft", fontSize: 12, fill: "#94a3b8" }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="liters" stroke="#15803d" strokeWidth={2.5} dot={{ r: 4, fill: "#15803d" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h2 className="font-bold text-slate-900">Recent Recommendations</h2>
              </div>
              <div className="divide-y divide-slate-50">
                {entries.map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center border ${needColor[entry.irrigation_need] || "bg-slate-50 text-slate-600 border-slate-100"}`}>
                        <Droplet className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{entry.irrigation_need} Irrigation</p>
                        <p className="text-xs text-slate-400">
                          {new Date(entry.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-900">{entry.water_liters.toLocaleString()} L</p>
                      <p className="text-xs text-slate-400">{(entry.confidence * 100).toFixed(0)}% confidence</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}