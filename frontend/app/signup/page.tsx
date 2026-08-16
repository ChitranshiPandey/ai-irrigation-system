"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { signupFarmer } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { getAllStates, getDistrictsByState } from "@/lib/locationData";
import { UserPlus, User, Mail, Lock, Eye, EyeOff, MapPin, Building2, Home, ShieldCheck, Sparkles, Droplet, Sprout, TrendingUp } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const { login } = useAuth();
  const t = useTranslations("signupPage");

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
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-8 md:py-12">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left panel — hero image + copy (hidden on mobile) */}
        <div className="relative hidden md:block bg-gradient-to-br from-green-100 to-emerald-50">
          <img
            src="/auth-hero.jpg"
            alt="Smart irrigation in a farm field"
            className="absolute inset-0 w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
          <div className="relative h-full flex flex-col justify-end p-8 lg:p-10 text-white">
            <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur text-white text-xs font-medium px-3 py-1.5 rounded-full mb-4 w-fit">
              <Sprout className="w-3.5 h-3.5" /> {t("badge")}
            </span>
            <h2 className="text-3xl lg:text-4xl font-bold leading-tight mb-3">
              {t("heroTitle1")}<br />{t("heroTitle2")}
            </h2>
            <p className="text-white/80 text-sm leading-relaxed max-w-sm mb-6">
              {t("heroSubtitle")}
            </p>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-white/15 backdrop-blur rounded-lg flex items-center justify-center">
                  <Droplet className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium">{t("smartIrrigation")}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-white/15 backdrop-blur rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium">{t("betterYields")}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right panel — form */}
        <div className="p-6 sm:p-8 lg:p-10 flex flex-col justify-center max-h-[92vh] md:max-h-[90vh] overflow-y-auto">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <UserPlus className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-slate-900 text-sm leading-tight">{t("createAccountTitle")}</p>
              <p className="text-xs text-slate-400">{t("createAccountSubtitle")}</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-xl">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
                <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-xs font-medium text-slate-500">{t("fullName")}</label>
                  <input type="text" name="full_name" placeholder={t("fullNamePlaceholder")} value={formData.full_name} onChange={handleChange} required className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none bg-transparent" />
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
                <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Mail className="w-4 h-4 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-xs font-medium text-slate-500">{t("emailLabel")}</label>
                  <input type="email" name="email" placeholder={t("emailPlaceholder")} value={formData.email} onChange={handleChange} required className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none bg-transparent" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
                <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Droplet className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-xs font-medium text-slate-500">{t("phone")}</label>
                  <input type="tel" name="phone" placeholder={t("phonePlaceholder")} value={formData.phone} onChange={handleChange} className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none bg-transparent" />
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
                <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Lock className="w-4 h-4 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-xs font-medium text-slate-500">{t("password")}</label>
                  <input type={showPassword ? "text" : "password"} name="password" placeholder={t("passwordPlaceholder")} value={formData.password} onChange={handleChange} required minLength={6} className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none bg-transparent" />
                </div>
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-slate-400 hover:text-slate-600 flex-shrink-0">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
                <div className="w-9 h-9 bg-rose-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-4 h-4 text-rose-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-xs font-medium text-slate-500">{t("state")}</label>
                  <select name="state" value={formData.state} onChange={handleChange} required className="w-full text-sm text-slate-900 outline-none bg-transparent">
                    <option value="">{t("selectYourState")}</option>
                    {getAllStates().map((state) => (<option key={state} value={state}>{state}</option>))}
                  </select>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
                <div className="w-9 h-9 bg-cyan-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-4 h-4 text-cyan-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-xs font-medium text-slate-500">{t("district")}</label>
                  <select name="district" value={formData.district} onChange={handleChange} required disabled={!formData.state} className="w-full text-sm text-slate-900 outline-none bg-transparent disabled:text-slate-400">
                    <option value="">{formData.state ? t("selectYourDistrict") : t("selectStateFirst")}</option>
                    {getDistrictsByState(formData.state).map((district) => (<option key={district} value={district}>{district}</option>))}
                  </select>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
              <div className="w-9 h-9 bg-teal-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Home className="w-4 h-4 text-teal-600" />
              </div>
              <div className="flex-1 min-w-0">
                <label className="text-xs font-medium text-slate-500">{t("village")}</label>
                <input type="text" name="village" placeholder={t("villagePlaceholder")} value={formData.village} onChange={handleChange} className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none bg-transparent" />
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3.5 rounded-xl font-medium hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-sm hover:shadow-md mt-2">
              {loading ? t("creatingAccount") : t("createAccount")}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-slate-500">
            {t("alreadyAccount")}{" "}
            <a href="/login" className="text-green-600 font-medium hover:underline">{t("logIn")}</a>
          </p>

          <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-slate-100 text-center">
            <div>
              <div className="w-8 h-8 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-green-600" />
              </div>
              <p className="text-[11px] font-medium text-slate-700">{t("secure")}</p>
            </div>
            <div>
              <div className="w-8 h-8 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-1">
                <Sparkles className="w-3.5 h-3.5 text-green-600" />
              </div>
              <p className="text-[11px] font-medium text-slate-700">{t("smartInsights")}</p>
            </div>
            <div>
              <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-1">
                <Droplet className="w-3.5 h-3.5 text-blue-500" />
              </div>
              <p className="text-[11px] font-medium text-slate-700">{t("waterSaving")}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


























// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import { signupFarmer } from "@/lib/api";
// import { useAuth } from "@/context/AuthContext";
// import { getAllStates, getDistrictsByState } from "@/lib/locationData";
// import { UserPlus, User, Mail, Lock, Eye, EyeOff, MapPin, Building2, Home, ShieldCheck, Sparkles, Droplet, Sprout, TrendingUp } from "lucide-react";

// export default function SignupPage() {
//   const router = useRouter();
//   const { login } = useAuth();

//   const [formData, setFormData] = useState({
//     full_name: "",
//     email: "",
//     phone: "",
//     password: "",
//     state: "",
//     district: "",
//     village: "",
//   });

//   const [showPassword, setShowPassword] = useState(false);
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
//     setLoading(true);

//     try {
//       const response = await signupFarmer(formData);
//       login(response.access_token);
//       router.push("/dashboard");
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Signup failed");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-8 md:py-12">
//       <div className="w-full max-w-5xl bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden grid grid-cols-1 md:grid-cols-2">
//         {/* Left panel — hero image + copy (hidden on mobile) */}
//         <div className="relative hidden md:block bg-gradient-to-br from-green-100 to-emerald-50">
//           {/*
//             Drop your image at: frontend/public/auth-hero.jpg
//             (reuse the same file as the login page, or use a different one)
//           */}
//           <img
//             src="/auth-hero.jpg"
//             alt="Smart irrigation in a farm field"
//             className="absolute inset-0 w-full h-full object-cover"
//             onError={(e) => {
//               (e.target as HTMLImageElement).style.display = "none";
//             }}
//           />
//           <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
//           <div className="relative h-full flex flex-col justify-end p-8 lg:p-10 text-white">
//             <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur text-white text-xs font-medium px-3 py-1.5 rounded-full mb-4 w-fit">
//               <Sprout className="w-3.5 h-3.5" /> Join the future of farming
//             </span>
//             <h2 className="text-3xl lg:text-4xl font-bold leading-tight mb-3">
//               Smarter Irrigation,<br />Better Harvests
//             </h2>
//             <p className="text-white/80 text-sm leading-relaxed max-w-sm mb-6">
//               Create your account and unlock AI-powered irrigation recommendations, real-time insights, and better crop yields.
//             </p>
//             <div className="flex items-center gap-6">
//               <div className="flex items-center gap-2">
//                 <div className="w-8 h-8 bg-white/15 backdrop-blur rounded-lg flex items-center justify-center">
//                   <Droplet className="w-4 h-4" />
//                 </div>
//                 <span className="text-xs font-medium">Smart Irrigation</span>
//               </div>
//               <div className="flex items-center gap-2">
//                 <div className="w-8 h-8 bg-white/15 backdrop-blur rounded-lg flex items-center justify-center">
//                   <TrendingUp className="w-4 h-4" />
//                 </div>
//                 <span className="text-xs font-medium">Better Yields</span>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Right panel — form */}
//         <div className="p-6 sm:p-8 lg:p-10 flex flex-col justify-center max-h-[92vh] md:max-h-[90vh] overflow-y-auto">
//           <div className="flex items-center gap-2.5 mb-6">
//             <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center flex-shrink-0">
//               <UserPlus className="w-5 h-5 text-white" />
//             </div>
//             <div>
//               <p className="font-bold text-slate-900 text-sm leading-tight">Create Your Account</p>
//               <p className="text-xs text-slate-400">Start your smart farming journey today</p>
//             </div>
//           </div>

//           {error && (
//             <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-xl">{error}</div>
//           )}

//           <form onSubmit={handleSubmit} className="space-y-3">
//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//               <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
//                 <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                   <User className="w-4 h-4 text-green-600" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <label className="text-xs font-medium text-slate-500">Full Name</label>
//                   <input type="text" name="full_name" placeholder="Enter your full name" value={formData.full_name} onChange={handleChange} required className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none bg-transparent" />
//                 </div>
//               </div>

//               <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
//                 <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                   <Mail className="w-4 h-4 text-green-600" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <label className="text-xs font-medium text-slate-500">Email Address</label>
//                   <input type="email" name="email" placeholder="Enter your email" value={formData.email} onChange={handleChange} required className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none bg-transparent" />
//                 </div>
//               </div>
//             </div>

//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//               <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
//                 <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                   <Droplet className="w-4 h-4 text-blue-600" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <label className="text-xs font-medium text-slate-500">Phone Number</label>
//                   <input type="tel" name="phone" placeholder="Enter your phone number" value={formData.phone} onChange={handleChange} className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none bg-transparent" />
//                 </div>
//               </div>

//               <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
//                 <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                   <Lock className="w-4 h-4 text-green-600" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <label className="text-xs font-medium text-slate-500">Password</label>
//                   <input type={showPassword ? "text" : "password"} name="password" placeholder="Create a password" value={formData.password} onChange={handleChange} required minLength={6} className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none bg-transparent" />
//                 </div>
//                 <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-slate-400 hover:text-slate-600 flex-shrink-0">
//                   {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
//                 </button>
//               </div>
//             </div>

//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//               <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
//                 <div className="w-9 h-9 bg-rose-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                   <MapPin className="w-4 h-4 text-rose-600" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <label className="text-xs font-medium text-slate-500">State</label>
//                   <select name="state" value={formData.state} onChange={handleChange} required className="w-full text-sm text-slate-900 outline-none bg-transparent">
//                     <option value="">Select your state</option>
//                     {getAllStates().map((state) => (<option key={state} value={state}>{state}</option>))}
//                   </select>
//                 </div>
//               </div>

//               <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
//                 <div className="w-9 h-9 bg-cyan-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                   <Building2 className="w-4 h-4 text-cyan-600" />
//                 </div>
//                 <div className="flex-1 min-w-0">
//                   <label className="text-xs font-medium text-slate-500">District</label>
//                   <select name="district" value={formData.district} onChange={handleChange} required disabled={!formData.state} className="w-full text-sm text-slate-900 outline-none bg-transparent disabled:text-slate-400">
//                     <option value="">{formData.state ? "Select your district" : "Select a state first"}</option>
//                     {getDistrictsByState(formData.state).map((district) => (<option key={district} value={district}>{district}</option>))}
//                   </select>
//                 </div>
//               </div>
//             </div>

//             <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
//               <div className="w-9 h-9 bg-teal-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                 <Home className="w-4 h-4 text-teal-600" />
//               </div>
//               <div className="flex-1 min-w-0">
//                 <label className="text-xs font-medium text-slate-500">Village (optional)</label>
//                 <input type="text" name="village" placeholder="Enter your village name" value={formData.village} onChange={handleChange} className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none bg-transparent" />
//               </div>
//             </div>

//             <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3.5 rounded-xl font-medium hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-sm hover:shadow-md mt-2">
//               {loading ? "Creating Account..." : "Create Account"}
//             </button>
//           </form>

//           <p className="mt-4 text-center text-sm text-slate-500">
//             Already have an account?{" "}
//             <a href="/login" className="text-green-600 font-medium hover:underline">Log In</a>
//           </p>

//           <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-slate-100 text-center">
//             <div>
//               <div className="w-8 h-8 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-1">
//                 <ShieldCheck className="w-3.5 h-3.5 text-green-600" />
//               </div>
//               <p className="text-[11px] font-medium text-slate-700">100% Secure</p>
//             </div>
//             <div>
//               <div className="w-8 h-8 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-1">
//                 <Sparkles className="w-3.5 h-3.5 text-green-600" />
//               </div>
//               <p className="text-[11px] font-medium text-slate-700">Smart Insights</p>
//             </div>
//             <div>
//               <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-1">
//                 <Droplet className="w-3.5 h-3.5 text-blue-500" />
//               </div>
//               <p className="text-[11px] font-medium text-slate-700">Water Saving</p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }