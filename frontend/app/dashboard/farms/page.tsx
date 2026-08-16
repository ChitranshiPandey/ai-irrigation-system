"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { getMyFarms, deleteFarm } from "@/lib/api";
import { useTranslatedText } from "@/hooks/useTranslatedText";
import { Farm } from "@/types/farm";
import { Plus, Eye, Trash2, MapPin, Sprout } from "lucide-react";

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

export default function AllFarmsPage() {
  const { farmer, token, loading } = useAuth();
  const router = useRouter();
  const t = useTranslations("farmsPage");
  const td = useTranslations("dashboard");

  const [farms, setFarms] = useState<Farm[]>([]);
  const [farmsLoading, setFarmsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !farmer) router.push("/login");
  }, [loading, farmer, router]);

  useEffect(() => {
    if (!token) return;
    getMyFarms(token)
      .then(setFarms)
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

  if (loading || !farmer) return null;

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{t("title")}</h1>
            <p className="text-slate-500 text-sm mt-1">
              {farmsLoading ? t("loading") : t(farms.length === 1 ? "registeredFarm" : "registeredFarms", { count: farms.length })}
            </p>
          </div>
          <a href="/farms/new" className="inline-flex items-center justify-center gap-1.5 bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-green-800 transition w-full sm:w-auto">
            <Plus className="w-4 h-4" /> {t("addFarm")}
          </a>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-xl">{error}</div>
        )}

        {farmsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white border border-slate-100 rounded-2xl h-64 animate-pulse" />
            ))}
          </div>
        ) : farms.length === 0 ? (
          <div className="bg-white p-8 sm:p-12 rounded-2xl border border-slate-100 text-center">
            <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sprout className="w-7 h-7 text-green-700" />
            </div>
            <p className="text-slate-600 font-medium mb-1">{t("noFarmsTitle")}</p>
            <p className="text-slate-400 text-sm mb-4">{t("noFarmsDesc")}</p>
            <a href="/farms/new" className="inline-flex items-center gap-1.5 bg-green-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-green-800 transition">
              <Plus className="w-4 h-4" /> {t("addFarm")}
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {farms.map((farm, i) => (
              <div key={farm.id} className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className={`h-20 sm:h-24 bg-gradient-to-br ${fieldGradients[i % fieldGradients.length]} relative`}>
                  <span className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur text-green-700 text-xs font-medium px-2.5 py-1 rounded-full">{td("active")}</span>
                </div>
                <div className="p-4 sm:p-5">
                  <h3 className="font-bold text-slate-900 mb-2 truncate"><TranslatedFarmName name={farm.farm_name} /></h3>
                  <div className="text-xs text-slate-500 space-y-1 mb-4">
                    <p><span className="text-slate-400">{td("crop")}</span> {farm.crop_type}</p>
                    <p><span className="text-slate-400">{td("soil")}</span> {farm.soil_type}</p>
                    <p><span className="text-slate-400">{td("area")}</span> {farm.field_area} {td("acres")}</p>
                    <p className="flex items-center gap-1 truncate"><MapPin className="w-3 h-3 flex-shrink-0" /> {farm.district}, {farm.state}</p>
                  </div>
                  <div className="flex gap-2">
                    <a href={`/dashboard/farms/${farm.id}`} className="flex-1 flex items-center justify-center gap-1 border border-slate-200 text-slate-700 text-xs font-medium py-2 rounded-lg hover:bg-slate-50">
                      <Eye className="w-3 h-3" /> {td("view")}
                    </a>
                    <button onClick={() => handleDelete(farm.id)} className="flex-1 flex items-center justify-center gap-1 border border-red-100 text-red-600 text-xs font-medium py-2 rounded-lg hover:bg-red-50">
                      <Trash2 className="w-3 h-3" /> {td("delete")}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}