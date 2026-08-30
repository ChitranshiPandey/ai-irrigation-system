"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useTranslations } from "next-intl";
import { Menu, X, Droplet, Home, Plus, LogOut } from "lucide-react";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import NotificationBell from "@/components/NotificationBell";
import { useTranslatedText } from "@/hooks/useTranslatedText";

function TranslatedFarmerName({ name }: { name: string }) {
  const translated = useTranslatedText(name);
  return <>{translated}</>;
}

export default function MobileTopBar() {
  const { farmer, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const t = useTranslations("sidebar");

  function handleLogout() {
    setOpen(false);
    logout();
    router.push("/login");
  }

  return (
    <>
      <div className="lg:hidden sticky top-0 z-40 bg-[#0d3b2e] px-3 sm:px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <button onClick={() => setOpen(true)} className="text-green-200 p-1 flex-shrink-0">
            <Menu className="w-5 h-5" />
          </button>
          <div className="w-6 h-6 bg-white/10 rounded-md flex items-center justify-center flex-shrink-0">
            <Droplet className="w-3.5 h-3.5 text-green-300" fill="currentColor" />
          </div>
          <span className="font-semibold text-white text-sm truncate">{t("brand")}</span>
        </div>
        <NotificationBell variant="dark" />
      </div>

      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-[78vw] max-w-72 bg-[#0d3b2e] flex flex-col h-full">
            <div className="flex items-center justify-between px-5 py-6">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Droplet className="w-5 h-5 text-green-300" fill="currentColor" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-white text-sm leading-tight truncate">{t("brand")}</p>
                  <p className="text-xs text-green-300/70 truncate">{t("brandSubtitle")}</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="text-green-200 p-1 flex-shrink-0">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-3 mb-1">
              <LanguageSwitcher variant="dark" />
            </div>

            <div className="px-3 mb-1 mt-1">
              <a href="/" className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-green-200/80 hover:bg-white/5 hover:text-white transition-colors">
                <Home className="w-4 h-4 flex-shrink-0" /> {t("backToHome")}
              </a>
            </div>

            <div className="px-3 mt-1">
              <a href="/farms/new" className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium bg-white/10 text-white hover:bg-white/20 transition-colors">
                <Plus className="w-4 h-4 flex-shrink-0" /> {t("addFarm")}
              </a>
            </div>

            <div className="p-3 mt-auto">
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/5 mb-2">
                <div className="w-8 h-8 bg-green-400/20 rounded-full flex items-center justify-center text-green-200 text-xs font-semibold flex-shrink-0">
                  {farmer?.full_name?.charAt(0).toUpperCase() || "F"}
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-white font-medium truncate">
                    {farmer?.full_name ? <TranslatedFarmerName name={farmer.full_name} /> : ""}
                  </p>
                  <p className="text-xs text-green-300/70">{t("farmer")}</p>
                </div>
              </div>
              <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-200 hover:bg-red-500/10 rounded-xl transition-colors">
                <LogOut className="w-4 h-4 flex-shrink-0" /> {t("signOut")}
              </button>
            </div>
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setOpen(false)}></div>
        </div>
      )}
    </>
  );
}