"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { createFarm } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { getAllStates, getDistrictsByState } from "@/lib/locationData";
import { Sprout, CheckCircle2, Leaf, Mountain, LandPlot, Sparkles, MapPin, Building2, Home, Plus, Droplet, TrendingUp, ShieldCheck, Info } from "lucide-react";

const CROP_OPTIONS = [
  "Wheat", "Rice", "Maize", "Cotton", "Sugarcane", "Soybean", "Groundnut",
  "Bajra (Pearl Millet)", "Jowar (Sorghum)", "Barley", "Mustard", "Gram (Chickpea)",
  "Tur (Pigeon Pea)", "Moong (Green Gram)", "Urad (Black Gram)", "Sunflower",
  "Sesame", "Potato", "Onion", "Tomato", "Chilli", "Turmeric", "Ginger",
  "Banana", "Mango", "Grapes", "Jute", "Tea", "Coffee", "Rubber", "Coconut",
  "Millet", "Sorghum", "Lentil", "Peas", "Cabbage", "Cauliflower", "Brinjal",
];

const SOIL_OPTIONS = [
  "Alluvial", "Black (Regur)", "Red", "Laterite", "Arid/Desert",
  "Saline/Alkaline", "Peaty/Marshy", "Forest/Mountain", "Loamy", "Sandy", "Clay",
];

export default function AddFarmPage() {
  const router = useRouter();
  const { token } = useAuth();
  const t = useTranslations("farmForm");

  const [formData, setFormData] = useState({
    farm_name: "",
    crop_type: "",
    soil_type: "",
    field_area: "",
    growth_stage: "",
    state: "",
    district: "",
    village: "",
  });

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    if (name === "state") {
      setFormData({ ...formData, state: value, district: "" });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError("You must be logged in.");
      return;
    }

    setLoading(true);
    try {
      await createFarm({ ...formData, field_area: parseFloat(formData.field_area) }, token);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add farm");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-8 md:py-12">
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden grid grid-cols-1 md:grid-cols-5">
        {/* Left panel — copy + benefits + image (hidden on mobile) */}
        <div className="relative hidden md:flex md:col-span-2 flex-col justify-between bg-gradient-to-br from-green-50 to-emerald-50 p-8 lg:p-10 overflow-hidden">
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold text-slate-900 leading-tight">
              {t("heroTitle1")}<br /><span className="text-green-600">{t("heroTitle2")}</span>
            </h2>
            <p className="text-slate-500 text-sm mt-3 leading-relaxed">
              {t("heroSubtitle")}
            </p>

            <div className="mt-8 space-y-5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Sprout className="w-5 h-5 text-green-700" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900 text-sm">{t("aiInsights")}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{t("aiInsightsDesc")}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Droplet className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900 text-sm">{t("waterOpt")}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{t("waterOptDesc")}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <ShieldCheck className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900 text-sm">{t("secure")}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{t("secureDesc")}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative mt-8 rounded-2xl overflow-hidden h-80 lg:h-88 bg-gradient-to-br from-green-200 to-emerald-300">
            <img
              src="/farm-form-hero.jpg"
              alt="Farm field"
              className="absolute inset-0 w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
        </div>

        {/* Right panel — form */}
        <div className="md:col-span-3 p-6 sm:p-8 lg:p-10">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <Sprout className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">{t("pageTitle")}</h1>
            <p className="text-slate-500 text-base mt-1.5">{t("pageSubtitle")}</p>
          </div>

          {error && (
            <div className="mb-5 p-3 bg-red-50 text-red-700 text-sm rounded-xl">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div className="border border-slate-200 rounded-xl p-4 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
                <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-sm font-semibold text-slate-700">{t("farmName")}</label>
                  <input type="text" name="farm_name" placeholder={t("farmNamePlaceholder")} value={formData.farm_name} onChange={handleChange} required className="w-full text-base text-slate-900 placeholder-slate-400 outline-none bg-transparent mt-0.5" />
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl p-4 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
                <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Leaf className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-sm font-semibold text-slate-700">{t("cropType")}</label>
                  <input type="text" name="crop_type" placeholder={t("cropTypePlaceholder")} value={formData.crop_type} onChange={handleChange} required list="crop-options" autoComplete="off" className="w-full text-base text-slate-900 placeholder-slate-400 outline-none bg-transparent mt-0.5" />
                  <datalist id="crop-options">
                    {CROP_OPTIONS.map((crop) => (<option key={crop} value={crop} />))}
                  </datalist>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl p-4 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
                <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Mountain className="w-5 h-5 text-amber-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-sm font-semibold text-slate-700">{t("soilType")}</label>
                  <input type="text" name="soil_type" placeholder={t("soilTypePlaceholder")} value={formData.soil_type} onChange={handleChange} required list="soil-options" autoComplete="off" className="w-full text-base text-slate-900 placeholder-slate-400 outline-none bg-transparent mt-0.5" />
                  <datalist id="soil-options">
                    {SOIL_OPTIONS.map((soil) => (<option key={soil} value={soil} />))}
                  </datalist>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl p-4 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <LandPlot className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-sm font-semibold text-slate-700">{t("fieldArea")}</label>
                  <input type="number" step="0.1" min="0.1" name="field_area" placeholder="e.g. 5.25" value={formData.field_area} onChange={handleChange} required className="w-full text-base text-slate-900 placeholder-slate-400 outline-none bg-transparent mt-0.5" />
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl p-4 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
                <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-sm font-semibold text-slate-700">{t("growthStage")}</label>
                  <select name="growth_stage" value={formData.growth_stage} onChange={handleChange} required className="w-full text-base text-slate-900 outline-none bg-transparent mt-0.5">
                    <option value="">{t("selectGrowthStage")}</option>
                    <option value="Sowing">Sowing</option>
                    <option value="Germination">Germination</option>
                    <option value="Vegetative">Vegetative</option>
                    <option value="Flowering">Flowering</option>
                    <option value="Maturity">Maturity</option>
                    <option value="Harvest">Harvest</option>
                  </select>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl p-4 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
                <div className="w-10 h-10 bg-rose-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-rose-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-sm font-semibold text-slate-700">{t("state")}</label>
                  <select name="state" value={formData.state} onChange={handleChange} required className="w-full text-base text-slate-900 outline-none bg-transparent mt-0.5">
                    <option value="">{t("selectState")}</option>
                    {getAllStates().map((state) => (<option key={state} value={state}>{state}</option>))}
                  </select>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl p-4 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
                <div className="w-10 h-10 bg-cyan-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-5 h-5 text-cyan-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-sm font-semibold text-slate-700">{t("district")}</label>
                  <select name="district" value={formData.district} onChange={handleChange} required disabled={!formData.state} className="w-full text-base text-slate-900 outline-none bg-transparent mt-0.5 disabled:text-slate-400">
                    <option value="">{formData.state ? t("selectDistrict") : t("selectStateFirst")}</option>
                    {getDistrictsByState(formData.state).map((district) => (<option key={district} value={district}>{district}</option>))}
                  </select>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl p-4 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
                <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Home className="w-5 h-5 text-teal-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-sm font-semibold text-slate-700">{t("village")}</label>
                  <input type="text" name="village" placeholder={t("villagePlaceholder")} value={formData.village} onChange={handleChange} className="w-full text-base text-slate-900 placeholder-slate-400 outline-none bg-transparent mt-0.5" />
                </div>
              </div>

            </div>

            <div className="flex items-start gap-2 bg-green-50 border border-green-100 rounded-xl px-4 py-3 text-sm text-green-800">
              <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <p><span className="font-semibold">{t("tip")}</span> {t("tipText")}</p>
            </div>

            <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-xl font-semibold text-base hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-sm hover:shadow-md">
              <Plus className="w-5 h-5" /> {loading ? t("addingFarm") : t("addFarm")}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

























// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import { createFarm } from "@/lib/api";
// import { useAuth } from "@/context/AuthContext";
// import { getAllStates, getDistrictsByState } from "@/lib/locationData";
// import { Sprout, CheckCircle2, Leaf, Mountain, LandPlot, Sparkles, MapPin, Building2, Home, Plus, Droplet, TrendingUp, ShieldCheck, Info } from "lucide-react";

// const CROP_OPTIONS = [
//   "Wheat", "Rice", "Maize", "Cotton", "Sugarcane", "Soybean", "Groundnut",
//   "Bajra (Pearl Millet)", "Jowar (Sorghum)", "Barley", "Mustard", "Gram (Chickpea)",
//   "Tur (Pigeon Pea)", "Moong (Green Gram)", "Urad (Black Gram)", "Sunflower",
//   "Sesame", "Potato", "Onion", "Tomato", "Chilli", "Turmeric", "Ginger",
//   "Banana", "Mango", "Grapes", "Jute", "Tea", "Coffee", "Rubber", "Coconut",
//   "Millet", "Sorghum", "Lentil", "Peas", "Cabbage", "Cauliflower", "Brinjal",
// ];

// const SOIL_OPTIONS = [
//   "Alluvial", "Black (Regur)", "Red", "Laterite", "Arid/Desert",
//   "Saline/Alkaline", "Peaty/Marshy", "Forest/Mountain", "Loamy", "Sandy", "Clay",
// ];

// export default function AddFarmPage() {
//   const router = useRouter();
//   const { token } = useAuth();

//   const [formData, setFormData] = useState({
//     farm_name: "",
//     crop_type: "",
//     soil_type: "",
//     field_area: "",
//     growth_stage: "",
//     state: "",
//     district: "",
//     village: "",
//   });

//   const [error, setError] = useState<string | null>(null);
//   const [loading, setLoading] = useState(false);

//   function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
//     const { name, value } = e.target;
//     if (name === "state") {
//       setFormData({ ...formData, state: value, district: "" });
//     } else {
//       setFormData({ ...formData, [name]: value });
//     }
//   }

//   async function handleSubmit(e: React.FormEvent) {
//     e.preventDefault();
//     setError(null);

//     if (!token) {
//       setError("You must be logged in.");
//       return;
//     }

//     setLoading(true);
//     try {
//       await createFarm({ ...formData, field_area: parseFloat(formData.field_area) }, token);
//       router.push("/dashboard");
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Failed to add farm");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-8 md:py-12">
//       <div className="w-full max-w-6xl bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden grid grid-cols-1 md:grid-cols-5">
//         {/* Left panel — copy + benefits + image (hidden on mobile) */}
//         <div className="relative hidden md:flex md:col-span-2 flex-col justify-between bg-gradient-to-br from-green-50 to-emerald-50 p-8 lg:p-10 overflow-hidden">
//           <div>
//             <h2 className="text-2xl lg:text-3xl font-bold text-slate-900 leading-tight">
//               Add Your Farm,<br /><span className="text-green-600">Grow Smarter!</span>
//             </h2>
//             <p className="text-slate-500 text-sm mt-3 leading-relaxed">
//               Provide accurate farm details and let our AI give you the best irrigation recommendations.
//             </p>

//             <div className="mt-8 space-y-5">
//               <div className="flex items-start gap-3">
//                 <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
//                   <Sprout className="w-5 h-5 text-green-700" />
//                 </div>
//                 <div>
//                   <p className="font-semibold text-slate-900 text-sm">AI-Powered Insights</p>
//                   <p className="text-xs text-slate-500 mt-0.5">Smart recommendations tailored to your farm</p>
//                 </div>
//               </div>
//               <div className="flex items-start gap-3">
//                 <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
//                   <Droplet className="w-5 h-5 text-blue-600" />
//                 </div>
//                 <div>
//                   <p className="font-semibold text-slate-900 text-sm">Water Optimization</p>
//                   <p className="text-xs text-slate-500 mt-0.5">Save water and improve crop productivity</p>
//                 </div>
//               </div>
//               <div className="flex items-start gap-3">
//                 <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
//                   <ShieldCheck className="w-5 h-5 text-purple-600" />
//                 </div>
//                 <div>
//                   <p className="font-semibold text-slate-900 text-sm">Secure & Reliable</p>
//                   <p className="text-xs text-slate-500 mt-0.5">Your data is safe and encrypted</p>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/*
//             Drop your image at: frontend/public/farm-form-hero.jpg
//             (a farm/field landscape photo works well here)
//           */}
//           <div className="relative mt-8 rounded-2xl overflow-hidden h-80 lg:h-88 bg-gradient-to-br from-green-200 to-emerald-300">
//             <img
//               src="/farm-form-hero.jpg"
//               alt="Farm field"
//               className="absolute inset-0 w-full h-full object-cover"
//               onError={(e) => {
//                 (e.target as HTMLImageElement).style.display = "none";
//               }}
//             />
//           </div>
//         </div>

//         {/* Right panel — form */}
//         <div className="md:col-span-3 p-6 sm:p-8 lg:p-10">
//           <div className="flex flex-col items-center text-center mb-8">
//             <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
//               <Sprout className="w-8 h-8 text-green-600" />
//             </div>
//             <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Add a New Farm</h1>
//             <p className="text-slate-500 text-base mt-1.5">Fill in the details below to register your new farm.</p>
//           </div>

//           {error && (
//             <div className="mb-5 p-3 bg-red-50 text-red-700 text-sm rounded-xl">{error}</div>
//           )}

//           <form onSubmit={handleSubmit} className="space-y-4">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

//               <div className="border border-slate-200 rounded-xl p-4 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
//                 <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                   <CheckCircle2 className="w-5 h-5 text-green-600" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <label className="text-sm font-semibold text-slate-700">Farm Name</label>
//                   <input type="text" name="farm_name" placeholder="e.g. North Field" value={formData.farm_name} onChange={handleChange} required className="w-full text-base text-slate-900 placeholder-slate-400 outline-none bg-transparent mt-0.5" />
//                 </div>
//               </div>

//               <div className="border border-slate-200 rounded-xl p-4 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
//                 <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                   <Leaf className="w-5 h-5 text-emerald-600" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <label className="text-sm font-semibold text-slate-700">Crop Type</label>
//                   <input type="text" name="crop_type" placeholder="Search for crop type..." value={formData.crop_type} onChange={handleChange} required list="crop-options" autoComplete="off" className="w-full text-base text-slate-900 placeholder-slate-400 outline-none bg-transparent mt-0.5" />
//                   <datalist id="crop-options">
//                     {CROP_OPTIONS.map((crop) => (<option key={crop} value={crop} />))}
//                   </datalist>
//                 </div>
//               </div>

//               <div className="border border-slate-200 rounded-xl p-4 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
//                 <div className="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                   <Mountain className="w-5 h-5 text-amber-600" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <label className="text-sm font-semibold text-slate-700">Soil Type</label>
//                   <input type="text" name="soil_type" placeholder="Search for soil type..." value={formData.soil_type} onChange={handleChange} required list="soil-options" autoComplete="off" className="w-full text-base text-slate-900 placeholder-slate-400 outline-none bg-transparent mt-0.5" />
//                   <datalist id="soil-options">
//                     {SOIL_OPTIONS.map((soil) => (<option key={soil} value={soil} />))}
//                   </datalist>
//                 </div>
//               </div>

//               <div className="border border-slate-200 rounded-xl p-4 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
//                 <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                   <LandPlot className="w-5 h-5 text-blue-600" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <label className="text-sm font-semibold text-slate-700">Field Area (in acres)</label>
//                   <input type="number" step="0.1" min="0.1" name="field_area" placeholder="e.g. 5.25" value={formData.field_area} onChange={handleChange} required className="w-full text-base text-slate-900 placeholder-slate-400 outline-none bg-transparent mt-0.5" />
//                 </div>
//               </div>

//               <div className="border border-slate-200 rounded-xl p-4 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
//                 <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                   <Sparkles className="w-5 h-5 text-purple-600" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <label className="text-sm font-semibold text-slate-700">Growth Stage</label>
//                   <select name="growth_stage" value={formData.growth_stage} onChange={handleChange} required className="w-full text-base text-slate-900 outline-none bg-transparent mt-0.5">
//                     <option value="">Select growth stage</option>
//                     <option value="Sowing">Sowing</option>
//                     <option value="Germination">Germination</option>
//                     <option value="Vegetative">Vegetative</option>
//                     <option value="Flowering">Flowering</option>
//                     <option value="Maturity">Maturity</option>
//                     <option value="Harvest">Harvest</option>
//                   </select>
//                 </div>
//               </div>

//               <div className="border border-slate-200 rounded-xl p-4 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
//                 <div className="w-10 h-10 bg-rose-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                   <MapPin className="w-5 h-5 text-rose-600" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <label className="text-sm font-semibold text-slate-700">State</label>
//                   <select name="state" value={formData.state} onChange={handleChange} required className="w-full text-base text-slate-900 outline-none bg-transparent mt-0.5">
//                     <option value="">Select state</option>
//                     {getAllStates().map((state) => (<option key={state} value={state}>{state}</option>))}
//                   </select>
//                 </div>
//               </div>

//               <div className="border border-slate-200 rounded-xl p-4 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
//                 <div className="w-10 h-10 bg-cyan-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                   <Building2 className="w-5 h-5 text-cyan-600" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <label className="text-sm font-semibold text-slate-700">District</label>
//                   <select name="district" value={formData.district} onChange={handleChange} required disabled={!formData.state} className="w-full text-base text-slate-900 outline-none bg-transparent mt-0.5 disabled:text-slate-400">
//                     <option value="">{formData.state ? "Select district" : "Select a state first"}</option>
//                     {getDistrictsByState(formData.state).map((district) => (<option key={district} value={district}>{district}</option>))}
//                   </select>
//                 </div>
//               </div>

//               <div className="border border-slate-200 rounded-xl p-4 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
//                 <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                   <Home className="w-5 h-5 text-teal-600" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <label className="text-sm font-semibold text-slate-700">Village (optional)</label>
//                   <input type="text" name="village" placeholder="Enter village name" value={formData.village} onChange={handleChange} className="w-full text-base text-slate-900 placeholder-slate-400 outline-none bg-transparent mt-0.5" />
//                 </div>
//               </div>

//             </div>

//             <div className="flex items-start gap-2 bg-green-50 border border-green-100 rounded-xl px-4 py-3 text-sm text-green-800">
//               <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
//               <p><span className="font-semibold">Tip:</span> Accurate details help our AI provide the best irrigation recommendations for your farm.</p>
//             </div>

//             <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-xl font-semibold text-base hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-sm hover:shadow-md">
//               <Plus className="w-5 h-5" /> {loading ? "Adding Farm..." : "Add Farm"}
//             </button>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// }