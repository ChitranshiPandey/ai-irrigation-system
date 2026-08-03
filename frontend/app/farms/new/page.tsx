"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createFarm } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { getAllStates, getDistrictsByState } from "@/lib/locationData";
import { Sprout, CheckCircle2, Leaf, Mountain, LandPlot, Sparkles, MapPin, Building2, Home, Plus } from "lucide-react";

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
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-slate-50 to-emerald-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-lg border border-slate-100 p-8 md:p-10">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <Sprout className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Add a New Farm</h1>
          <p className="text-slate-500 text-sm mt-1">Fill in the details below to register a new farm.</p>
        </div>

        {error && (
          <div className="mb-5 p-3 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
              <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-slate-500">Farm Name</label>
                <input type="text" name="farm_name" placeholder="e.g. North Field" value={formData.farm_name} onChange={handleChange} required className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none" />
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
              <div className="w-9 h-9 bg-emerald-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Leaf className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-slate-500">Crop Type</label>
                <input type="text" name="crop_type" placeholder="Search for crop type..." value={formData.crop_type} onChange={handleChange} required list="crop-options" autoComplete="off" className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none" />
                <datalist id="crop-options">
                  {CROP_OPTIONS.map((crop) => (<option key={crop} value={crop} />))}
                </datalist>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
              <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Mountain className="w-4 h-4 text-amber-600" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-slate-500">Soil Type</label>
                <input type="text" name="soil_type" placeholder="Search for soil type..." value={formData.soil_type} onChange={handleChange} required list="soil-options" autoComplete="off" className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none" />
                <datalist id="soil-options">
                  {SOIL_OPTIONS.map((soil) => (<option key={soil} value={soil} />))}
                </datalist>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
              <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <LandPlot className="w-4 h-4 text-blue-600" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-slate-500">Field Area (in acres)</label>
                <input type="number" step="0.1" min="0.1" name="field_area" placeholder="e.g. 5.25" value={formData.field_area} onChange={handleChange} required className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none" />
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
              <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-4 h-4 text-purple-600" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-slate-500">Growth Stage</label>
                <select name="growth_stage" value={formData.growth_stage} onChange={handleChange} required className="w-full text-sm text-slate-900 outline-none bg-white">
                  <option value="">Select growth stage</option>
                  <option value="Sowing">Sowing</option>
                  <option value="Germination">Germination</option>
                  <option value="Vegetative">Vegetative</option>
                  <option value="Flowering">Flowering</option>
                  <option value="Maturity">Maturity</option>
                  <option value="Harvest">Harvest</option>
                </select>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
              <div className="w-9 h-9 bg-rose-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <MapPin className="w-4 h-4 text-rose-600" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-slate-500">State</label>
                <select name="state" value={formData.state} onChange={handleChange} required className="w-full text-sm text-slate-900 outline-none bg-white">
                  <option value="">Select state</option>
                  {getAllStates().map((state) => (<option key={state} value={state}>{state}</option>))}
                </select>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
              <div className="w-9 h-9 bg-cyan-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Building2 className="w-4 h-4 text-cyan-600" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-slate-500">District</label>
                <select name="district" value={formData.district} onChange={handleChange} required disabled={!formData.state} className="w-full text-sm text-slate-900 outline-none bg-white disabled:text-slate-400">
                  <option value="">{formData.state ? "Select district" : "Select a state first"}</option>
                  {getDistrictsByState(formData.state).map((district) => (<option key={district} value={district}>{district}</option>))}
                </select>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
              <div className="w-9 h-9 bg-teal-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Home className="w-4 h-4 text-teal-600" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-slate-500">Village (optional)</label>
                <input type="text" name="village" placeholder="Enter village name" value={formData.village} onChange={handleChange} className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none" />
              </div>
            </div>

          </div>

          <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3.5 rounded-xl font-medium hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-sm hover:shadow-md mt-2">
            <Plus className="w-4 h-4" /> {loading ? "Adding Farm..." : "Add Farm"}
          </button>
        </form>
      </div>
    </div>
  );
}