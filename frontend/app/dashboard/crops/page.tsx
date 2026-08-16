"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { getMyFarms } from "@/lib/api";
import { Farm } from "@/types/farm";
import { Leaf, MapPin, LandPlot } from "lucide-react";

const stageColors: Record<string, string> = {
  Sowing: "bg-amber-50 text-amber-700",
  Germination: "bg-lime-50 text-lime-700",
  Vegetative: "bg-green-50 text-green-700",
  Flowering: "bg-purple-50 text-purple-700",
  Maturity: "bg-orange-50 text-orange-700",
  Harvest: "bg-blue-50 text-blue-700",
};

export default function CropsPage() {
  const { farmer, token, loading } = useAuth();
  const router = useRouter();
  const t = useTranslations("crops");

  const [farms, setFarms] = useState<Farm[]>([]);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    if (!loading && !farmer) router.push("/login");
  }, [loading, farmer, router]);

  useEffect(() => {
    if (!token) return;
    getMyFarms(token)
      .then(setFarms)
      .finally(() => setPageLoading(false));
  }, [token]);

  const groupedByCrop = useMemo(() => {
    const groups: Record<string, Farm[]> = {};
    for (const farm of farms) {
      const key = farm.crop_type;
      if (!groups[key]) groups[key] = [];
      groups[key].push(farm);
    }
    return groups;
  }, [farms]);

  const totalAreaByCrop = (list: Farm[]) =>
    list.reduce((sum, f) => sum + f.field_area, 0).toFixed(1);

  if (loading || !farmer) return null;

  const cropNames = Object.keys(groupedByCrop);

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">{t("title")}</h1>
          <p className="text-slate-500 text-sm mt-1">
            {pageLoading
              ? t("loading")
              : t(cropNames.length === 1 ? "subtitleCount" : "subtitleCounts", { count: cropNames.length })}
          </p>
        </div>

        {pageLoading ? (
          <p className="text-slate-400 text-sm">{t("loadingCropData")}</p>
        ) : cropNames.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl border border-slate-100 text-center">
            <p className="text-slate-500 mb-3">{t("noCropsTitle")}</p>
            <a href="/farms/new" className="text-green-600 font-medium hover:underline">{t("addFirstFarm")}</a>
          </div>
        ) : (
          <div className="space-y-6">
            {cropNames.map((cropName) => {
              const fields = groupedByCrop[cropName];
              return (
                <div key={cropName} className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 bg-green-50 border-b border-green-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center">
                        <Leaf className="w-4 h-4 text-green-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{cropName}</p>
                        <p className="text-xs text-slate-500">
                          {t(fields.length === 1 ? "growingInField" : "growingInFields", { count: fields.length })} - {t("acresTotal", { acres: totalAreaByCrop(fields) })}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-50">
                    {fields.map((farm) => (
                      <a key={farm.id} href={`/dashboard/farms/${farm.id}`} className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center flex-shrink-0">
                            <LandPlot className="w-3.5 h-3.5 text-slate-400" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900">{farm.farm_name}</p>
                            <p className="text-xs text-slate-400 flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {farm.district}, {farm.state} - {farm.field_area} acres - {farm.soil_type} {t("soil")}
                            </p>
                          </div>
                        </div>
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${stageColors[farm.growth_stage] || "bg-slate-50 text-slate-600"}`}>
                          {farm.growth_stage}
                        </span>
                      </a>
                    ))}
                  </div>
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
// import { useEffect, useState, useMemo } from "react";
// import { getMyFarms } from "@/lib/api";
// import { Farm } from "@/types/farm";
// import { Leaf, MapPin, LandPlot } from "lucide-react";

// const stageColors: Record<string, string> = {
//   Sowing: "bg-amber-50 text-amber-700",
//   Germination: "bg-lime-50 text-lime-700",
//   Vegetative: "bg-green-50 text-green-700",
//   Flowering: "bg-purple-50 text-purple-700",
//   Maturity: "bg-orange-50 text-orange-700",
//   Harvest: "bg-blue-50 text-blue-700",
// };

// export default function CropsPage() {
//   const { farmer, token, loading } = useAuth();
//   const router = useRouter();

//   const [farms, setFarms] = useState<Farm[]>([]);
//   const [pageLoading, setPageLoading] = useState(true);

//   useEffect(() => {
//     if (!loading && !farmer) router.push("/login");
//   }, [loading, farmer, router]);

//   useEffect(() => {
//     if (!token) return;
//     getMyFarms(token)
//       .then(setFarms)
//       .finally(() => setPageLoading(false));
//   }, [token]);

//   const groupedByCrop = useMemo(() => {
//     const groups: Record<string, Farm[]> = {};
//     for (const farm of farms) {
//       const key = farm.crop_type;
//       if (!groups[key]) groups[key] = [];
//       groups[key].push(farm);
//     }
//     return groups;
//   }, [farms]);

//   const totalAreaByCrop = (list: Farm[]) =>
//     list.reduce((sum, f) => sum + f.field_area, 0).toFixed(1);

//   if (loading || !farmer) return null;

//   const cropNames = Object.keys(groupedByCrop);

//   return (
//     <div className="p-4 md:p-8">
//       <div className="max-w-5xl mx-auto">
//         <div className="mb-6">
//           <h1 className="text-2xl font-bold text-slate-900">Crops</h1>
//           <p className="text-slate-500 text-sm mt-1">
//             {pageLoading ? "Loading..." : `${cropNames.length} crop type${cropNames.length === 1 ? "" : "s"} growing across your farms.`}
//           </p>
//         </div>

//         {pageLoading ? (
//           <p className="text-slate-400 text-sm">Loading crop data...</p>
//         ) : cropNames.length === 0 ? (
//           <div className="bg-white p-10 rounded-2xl border border-slate-100 text-center">
//             <p className="text-slate-500 mb-3">No crops yet. Add a farm to see crop details here.</p>
//             <a href="/farms/new" className="text-green-600 font-medium hover:underline">Add your first farm</a>
//           </div>
//         ) : (
//           <div className="space-y-6">
//             {cropNames.map((cropName) => {
//               const fields = groupedByCrop[cropName];
//               return (
//                 <div key={cropName} className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
//                   <div className="flex items-center justify-between px-5 py-4 bg-green-50 border-b border-green-100">
//                     <div className="flex items-center gap-2.5">
//                       <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center">
//                         <Leaf className="w-4 h-4 text-green-600" />
//                       </div>
//                       <div>
//                         <p className="font-semibold text-slate-900">{cropName}</p>
//                         <p className="text-xs text-slate-500">Growing in {fields.length} field{fields.length === 1 ? "" : "s"} - {totalAreaByCrop(fields)} acres total</p>
//                       </div>
//                     </div>
//                   </div>

//                   <div className="divide-y divide-slate-50">
//                     {fields.map((farm) => (
//                       <a key={farm.id} href={`/dashboard/farms/${farm.id}`} className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 transition-colors">
//                         <div className="flex items-center gap-3">
//                           <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                             <LandPlot className="w-3.5 h-3.5 text-slate-400" />
//                           </div>
//                           <div>
//                             <p className="text-sm font-medium text-slate-900">{farm.farm_name}</p>
//                             <p className="text-xs text-slate-400 flex items-center gap-1">
//                               <MapPin className="w-3 h-3" /> {farm.district}, {farm.state} - {farm.field_area} acres - {farm.soil_type} soil
//                             </p>
//                           </div>
//                         </div>
//                         <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${stageColors[farm.growth_stage] || "bg-slate-50 text-slate-600"}`}>
//                           {farm.growth_stage}
//                         </span>
//                       </a>
//                     ))}
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }