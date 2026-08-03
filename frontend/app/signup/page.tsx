"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signupFarmer } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { getAllStates, getDistrictsByState } from "@/lib/locationData";
import { UserPlus, User, Mail, Lock, Eye, EyeOff, MapPin, Building2, Home, ShieldCheck, Sparkles, Droplet } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    state: "",
    district: "",
    village: "",
  });

  const [showPassword, setShowPassword] = useState(false);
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
    setLoading(true);

    try {
      const response = await signupFarmer(formData);
      login(response.access_token);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-slate-50 to-emerald-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mb-4">
            <UserPlus className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Create Your Account</h1>
          <p className="text-slate-500 text-sm mt-1">Join AI Irrigation Management and start your smart farming journey</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-8">
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
              <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-green-600" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-slate-500">Full Name</label>
                <input type="text" name="full_name" placeholder="Enter your full name" value={formData.full_name} onChange={handleChange} required className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none" />
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
              <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Mail className="w-4 h-4 text-green-600" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-slate-500">Email Address</label>
                <input type="email" name="email" placeholder="Enter your email address" value={formData.email} onChange={handleChange} required className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none" />
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
              <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Droplet className="w-4 h-4 text-blue-600" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-slate-500">Phone Number</label>
                <input type="tel" name="phone" placeholder="Enter your phone number" value={formData.phone} onChange={handleChange} className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none" />
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
              <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Lock className="w-4 h-4 text-green-600" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-slate-500">Password</label>
                <input type={showPassword ? "text" : "password"} name="password" placeholder="Create a strong password" value={formData.password} onChange={handleChange} required minLength={6} className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none" />
              </div>
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-slate-400 hover:text-slate-600 flex-shrink-0">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
              <div className="w-9 h-9 bg-rose-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <MapPin className="w-4 h-4 text-rose-600" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-slate-500">State</label>
                <select name="state" value={formData.state} onChange={handleChange} required className="w-full text-sm text-slate-900 outline-none bg-white">
                  <option value="">Select your state</option>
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
                  <option value="">{formData.state ? "Select your district" : "Select a state first"}</option>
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
                <input type="text" name="village" placeholder="Enter your village name" value={formData.village} onChange={handleChange} className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none" />
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3.5 rounded-xl font-medium hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-sm hover:shadow-md mt-2">
              {loading ? "Creating Account..." : "Sign Up"}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <a href="/login" className="text-green-600 font-medium hover:underline">Log In</a>
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-6 text-center">
          <div>
            <div className="w-9 h-9 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-1.5">
              <ShieldCheck className="w-4 h-4 text-green-600" />
            </div>
            <p className="text-xs font-medium text-slate-700">Secure & Safe</p>
          </div>
          <div>
            <div className="w-9 h-9 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-1.5">
              <Sparkles className="w-4 h-4 text-green-600" />
            </div>
            <p className="text-xs font-medium text-slate-700">Smart Insights</p>
          </div>
          <div>
            <div className="w-9 h-9 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-1.5">
              <Droplet className="w-4 h-4 text-blue-500" />
            </div>
            <p className="text-xs font-medium text-slate-700">Water Saving</p>
          </div>
        </div>
      </div>
    </div>
  );
}