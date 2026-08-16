"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { loginFarmer } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Droplet, Mail, Lock, Eye, EyeOff, ShieldCheck, ArrowRight, Sprout, TrendingUp } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const t = useTranslations("loginPage");

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await loginFarmer(formData);
      login(response.access_token);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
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
        <div className="p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
          <div className="flex items-center gap-2.5 mb-6 md:mb-8">
            <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <Droplet className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-slate-900 text-sm leading-tight">{t("brand")}</p>
              <p className="text-xs text-slate-400">{t("brandSubtitle")}</p>
            </div>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{t("welcomeBack")}</h1>
          <p className="text-slate-500 text-sm mt-1 mb-6">{t("subtitle")}</p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-xl">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
              <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Mail className="w-4 h-4 text-green-600" />
              </div>
              <div className="flex-1 min-w-0">
                <label className="text-xs font-medium text-slate-500">{t("emailLabel")}</label>
                <input type="email" name="email" placeholder={t("emailPlaceholder")} value={formData.email} onChange={handleChange} required className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none bg-transparent" />
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
              <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Lock className="w-4 h-4 text-green-600" />
              </div>
              <div className="flex-1 min-w-0">
                <label className="text-xs font-medium text-slate-500">{t("passwordLabel")}</label>
                <input type={showPassword ? "text" : "password"} name="password" placeholder={t("passwordPlaceholder")} value={formData.password} onChange={handleChange} required className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none bg-transparent" />
              </div>
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-slate-400 hover:text-slate-600 flex-shrink-0">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3.5 rounded-xl font-medium hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-sm hover:shadow-md">
              {loading ? t("loggingIn") : t("logIn")} {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            {t("noAccount")}{" "}
            <a href="/signup" className="text-green-600 font-medium hover:underline">{t("signUp")}</a>
          </p>

          <div className="flex items-center justify-center gap-1.5 mt-6 text-xs text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5" /> {t("secureText")}
          </div>
        </div>
      </div>
    </div>
  );
}




























// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import { loginFarmer } from "@/lib/api";
// import { useAuth } from "@/context/AuthContext";
// import { Droplet, Mail, Lock, Eye, EyeOff, ShieldCheck, ArrowRight, Sprout, TrendingUp } from "lucide-react";

// export default function LoginPage() {
//   const router = useRouter();
//   const { login } = useAuth();

//   const [formData, setFormData] = useState({ email: "", password: "" });
//   const [showPassword, setShowPassword] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [loading, setLoading] = useState(false);

//   function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
//     setFormData({ ...formData, [e.target.name]: e.target.value });
//   }

//   async function handleSubmit(e: React.FormEvent) {
//     e.preventDefault();
//     setError(null);
//     setLoading(true);

//     try {
//       const response = await loginFarmer(formData);
//       login(response.access_token);
//       router.push("/dashboard");
//     } catch (err) {
//       setError(err instanceof Error ? err.message : "Login failed");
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
//             (a farm/irrigation photo works well here)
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
//               <Sprout className="w-3.5 h-3.5" /> Welcome back
//             </span>
//             <h2 className="text-3xl lg:text-4xl font-bold leading-tight mb-3">
//               Smarter Irrigation,<br />Better Harvests
//             </h2>
//             <p className="text-white/80 text-sm leading-relaxed max-w-sm mb-6">
//               Log in to check your live farm weather, AI irrigation recommendations, and manage all your fields in one place.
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
//         <div className="p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
//           <div className="flex items-center gap-2.5 mb-6 md:mb-8">
//             <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center flex-shrink-0">
//               <Droplet className="w-5 h-5 text-white" />
//             </div>
//             <div>
//               <p className="font-bold text-slate-900 text-sm leading-tight">AI Irrigation Management</p>
//               <p className="text-xs text-slate-400">Smart farming, better tomorrow</p>
//             </div>
//           </div>

//           <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Welcome Back! 👋</h1>
//           <p className="text-slate-500 text-sm mt-1 mb-6">Log in to continue to your account</p>

//           {error && (
//             <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-xl">{error}</div>
//           )}

//           <form onSubmit={handleSubmit} className="space-y-4">
//             <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
//               <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                 <Mail className="w-4 h-4 text-green-600" />
//               </div>
//               <div className="flex-1 min-w-0">
//                 <label className="text-xs font-medium text-slate-500">Email Address</label>
//                 <input type="email" name="email" placeholder="Enter your email" value={formData.email} onChange={handleChange} required className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none bg-transparent" />
//               </div>
//             </div>

//             <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
//               <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
//                 <Lock className="w-4 h-4 text-green-600" />
//               </div>
//               <div className="flex-1 min-w-0">
//                 <label className="text-xs font-medium text-slate-500">Password</label>
//                 <input type={showPassword ? "text" : "password"} name="password" placeholder="Enter your password" value={formData.password} onChange={handleChange} required className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none bg-transparent" />
//               </div>
//               <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-slate-400 hover:text-slate-600 flex-shrink-0">
//                 {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
//               </button>
//             </div>

//             <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3.5 rounded-xl font-medium hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-sm hover:shadow-md">
//               {loading ? "Logging In..." : "Log In"} {!loading && <ArrowRight className="w-4 h-4" />}
//             </button>
//           </form>

//           <p className="mt-5 text-center text-sm text-slate-500">
//             Don&apos;t have an account?{" "}
//             <a href="/signup" className="text-green-600 font-medium hover:underline">Sign Up</a>
//           </p>

//           <div className="flex items-center justify-center gap-1.5 mt-6 text-xs text-slate-400">
//             <ShieldCheck className="w-3.5 h-3.5" /> Your data is safe and secure with us
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }