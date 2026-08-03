"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Home, LayoutDashboard, PlusCircle, LogOut, User } from "lucide-react";

export default function Navbar() {
  const { farmer, logout, loading } = useAuth();
  const router = useRouter();

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <nav className="border-b border-slate-100 px-4 md:px-8 py-3.5 bg-white/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">AI</div>
          <span className="font-semibold text-slate-900 text-sm md:text-base">AI Irrigation Management</span>
        </Link>

        <div className="hidden md:flex items-center gap-1 bg-slate-50 border border-slate-100 rounded-full p-1">
          <Link href="/" className="flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-white rounded-full transition-all duration-200">
            <Home className="w-3.5 h-3.5" /> Home
          </Link>
          {farmer && (
            <>
              <Link href="/dashboard" className="flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-white rounded-full transition-all duration-200">
                <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
              </Link>
              <Link href="/farms/new" className="flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-white rounded-full transition-all duration-200">
                <PlusCircle className="w-3.5 h-3.5" /> Add Farm
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          {loading ? null : farmer ? (
            <>
              <div className="hidden sm:flex items-center gap-2 pl-3 pr-1 py-1 rounded-full bg-slate-50 border border-slate-100">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                  <User className="w-3.5 h-3.5 text-green-700" />
                </div>
                <span className="text-sm text-slate-700 font-medium">{farmer.full_name}</span>
              </div>
              <button onClick={handleLogout} className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-red-600 border border-red-100 rounded-full hover:bg-red-50 transition-all duration-200">
                <LogOut className="w-3.5 h-3.5" /> Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-full hover:bg-slate-50 transition-all duration-200">Login</Link>
              <Link href="/signup" className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-full hover:bg-green-700 transition-all duration-200">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}