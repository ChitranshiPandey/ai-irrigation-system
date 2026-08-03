"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginFarmer } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Droplet, Mail, Lock, Eye, EyeOff, ShieldCheck, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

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
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-slate-50 to-emerald-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mb-4">
            <Droplet className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            <span className="text-green-600">AI</span> Irrigation Management
          </h1>
          <p className="text-slate-500 text-sm mt-1">Smart irrigation for a better tomorrow</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-8">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-slate-900">Welcome Back! 👋</h2>
            <p className="text-slate-500 text-sm mt-1">Log in to continue to your account</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
              <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Mail className="w-4 h-4 text-green-600" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-slate-500">Email Address</label>
                <input type="email" name="email" placeholder="Enter your email" value={formData.email} onChange={handleChange} required className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none" />
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl p-3 flex items-center gap-3 focus-within:ring-2 focus-within:ring-green-500 focus-within:border-green-500">
              <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Lock className="w-4 h-4 text-green-600" />
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-slate-500">Password</label>
                <input type={showPassword ? "text" : "password"} name="password" placeholder="Enter your password" value={formData.password} onChange={handleChange} required className="w-full text-sm text-slate-900 placeholder-slate-400 outline-none" />
              </div>
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-slate-400 hover:text-slate-600 flex-shrink-0">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3.5 rounded-xl font-medium hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-sm hover:shadow-md">
              {loading ? "Logging In..." : "Log In"} {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            Don&apos;t have an account?{" "}
            <a href="/signup" className="text-green-600 font-medium hover:underline">Sign Up</a>
          </p>
        </div>

        <div className="flex items-center justify-center gap-1.5 mt-5 text-xs text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5" /> Your data is safe and secure with us
        </div>
      </div>
    </div>
  );
}