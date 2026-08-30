"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useTranslations } from "next-intl";
import { LayoutDashboard, Sprout, Cloud, Settings, LogOut, Plus, Home, Leaf, Droplet, History, Bell } from "lucide-react";
import { useState, useEffect } from "react";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useTranslatedText } from "@/hooks/useTranslatedText";
import { getMyAlerts } from "@/lib/api";

function TranslatedFarmerName({ name }: { name: string }) {
  const translated = useTranslatedText(name);
  return <>{translated}</>;
}

export default function Sidebar() {
  const { farmer, token, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [unreadAlertCount, setUnreadAlertCount] = useState(0);
  const t = useTranslations("sidebar");

  function handleLogout() {
    logout();
    router.push("/login");
  }

  useEffect(() => {
    if (!token) return;
    async function poll() {
      try {
        const data = await getMyAlerts(token!);
        setUnreadAlertCount(data.unread_count);
      } catch {}
    }
    poll();
    const interval = setInterval(poll, 30000);
    return () => clearInterval(interval);
  }, [token]);

  const links = [
    { href: "/dashboard", label: t("dashboard"), icon: LayoutDashboard },
    { href: "/dashboard/farms", label: t("myFarms"), icon: Sprout },
    { href: "/dashboard/crops", label: t("crops"), icon: Leaf },
    { href: "/dashboard/weather", label: t("weather"), icon: Cloud },
    { href: "/dashboard/history", label: t("history"), icon: History },
    { href: "/dashboard/alerts", label: t("alerts"), icon: Bell },
    { href: "/dashboard/settings", label: t("settings"), icon: Settings },
  ];

  return (
    <aside className="hidden lg:flex w-60 bg-[#0d3b2e] flex-col h-screen sticky top-0 flex-shrink-0">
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
      </div>

      <div className="px-3 mb-1">
        <LanguageSwitcher variant="dark" />
      </div>

      <div className="px-3 mb-1 mt-1">
        <Link href="/" className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-green-200/80 hover:bg-white/5 hover:text-white transition-colors">
          <Home className="w-4 h-4 flex-shrink-0" /> <span className="truncate">{t("backToHome")}</span>
        </Link>
      </div>

      <p className="px-4 text-xs font-medium text-green-300/50 mt-3 mb-1">{t("workspace")}</p>
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          const active = pathname === link.href;
          const isAlerts = link.href === "/dashboard/alerts";
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                active ? "bg-white text-green-800 shadow-sm" : "text-green-100/90 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0"><Icon className="w-4 h-4 flex-shrink-0" /> <span className="truncate">{link.label}</span></span>
              {isAlerts && unreadAlertCount > 0 && (
                <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center flex-shrink-0">
                  {unreadAlertCount > 9 ? "9+" : unreadAlertCount}
                </span>
              )}
            </Link>
          );
        })}
        <a href="/farms/new" className="flex items-center gap-2.5 px-3 py-2.5 mt-2 rounded-xl text-sm font-medium bg-white/10 text-white hover:bg-white/20 transition-colors">
          <Plus className="w-4 h-4 flex-shrink-0" /> <span className="truncate">{t("addFarm")}</span>
        </a>
      </nav>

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
    </aside>
  );
}



































// "use client";

// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import { useAuth } from "@/context/AuthContext";
// import { useTranslations } from "next-intl";
// import { LayoutDashboard, Sprout, Cloud, Settings, LogOut, Plus, Home, Leaf, Menu, X, Droplet, History, Bell } from "lucide-react";
// import { useState, useEffect } from "react";
// import LanguageSwitcher from "@/components/LanguageSwitcher";
// import { useTranslatedText } from "@/hooks/useTranslatedText";
// import { getMyAlerts } from "@/lib/api";

// function TranslatedFarmerName({ name }: { name: string }) {
//   const translated = useTranslatedText(name);
//   return <>{translated}</>;
// }

// export default function Sidebar() {
//   const { farmer, token, logout } = useAuth();
//   const pathname = usePathname();
//   const router = useRouter();
//   const [open, setOpen] = useState(false);
//   const [unreadAlertCount, setUnreadAlertCount] = useState(0);
//   const t = useTranslations("sidebar");

//   function handleLogout() {
//     logout();
//     router.push("/login");
//   }

//   // Close mobile drawer automatically whenever the route changes
//   useEffect(() => {
//     setOpen(false);
//   }, [pathname]);

//   useEffect(() => {
//     if (!token) return;
//     async function poll() {
//       try {
//         const data = await getMyAlerts(token!);
//         setUnreadAlertCount(data.unread_count);
//       } catch {}
//     }
//     poll();
//     const interval = setInterval(poll, 30000);
//     return () => clearInterval(interval);
//   }, [token]);

//   const links = [
//     { href: "/dashboard", label: t("dashboard"), icon: LayoutDashboard },
//     { href: "/dashboard/farms", label: t("myFarms"), icon: Sprout },
//     { href: "/dashboard/crops", label: t("crops"), icon: Leaf },
//     { href: "/dashboard/weather", label: t("weather"), icon: Cloud },
//     { href: "/dashboard/history", label: t("history"), icon: History },
//     { href: "/dashboard/alerts", label: t("alerts"), icon: Bell },
//     { href: "/dashboard/settings", label: t("settings"), icon: Settings },
//   ];

//   const sidebarContent = (
//     <>
//       <div className="flex items-center justify-between px-5 py-6">
//         <div className="flex items-center gap-2.5 min-w-0">
//           <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
//             <Droplet className="w-5 h-5 text-green-300" fill="currentColor" />
//           </div>
//           <div className="min-w-0">
//             <p className="font-semibold text-white text-sm leading-tight truncate">{t("brand")}</p>
//             <p className="text-xs text-green-300/70 truncate">{t("brandSubtitle")}</p>
//           </div>
//         </div>
//         <button onClick={() => setOpen(false)} className="lg:hidden text-green-200 flex-shrink-0 p-1">
//           <X className="w-5 h-5" />
//         </button>
//       </div>

//       <div className="px-3 mb-1">
//         <LanguageSwitcher variant="dark" />
//       </div>

//       <div className="px-3 mb-1 mt-1">
//         <Link href="/" className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-green-200/80 hover:bg-white/5 hover:text-white transition-colors">
//           <Home className="w-4 h-4 flex-shrink-0" /> <span className="truncate">{t("backToHome")}</span>
//         </Link>
//       </div>

//       <p className="px-4 text-xs font-medium text-green-300/50 mt-3 mb-1">{t("workspace")}</p>
//       <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
//         {links.map((link) => {
//           const Icon = link.icon;
//           const active = pathname === link.href;
//           const isAlerts = link.href === "/dashboard/alerts";
//           return (
//             <Link
//               key={link.href}
//               href={link.href}
//               className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
//                 active ? "bg-white text-green-800 shadow-sm" : "text-green-100/90 hover:bg-white/10 hover:text-white"
//               }`}
//             >
//               <span className="flex items-center gap-2.5 min-w-0"><Icon className="w-4 h-4 flex-shrink-0" /> <span className="truncate">{link.label}</span></span>
//               {isAlerts && unreadAlertCount > 0 && (
//                 <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center flex-shrink-0">
//                   {unreadAlertCount > 9 ? "9+" : unreadAlertCount}
//                 </span>
//               )}
//             </Link>
//           );
//         })}
//         <a href="/farms/new" className="flex items-center gap-2.5 px-3 py-2.5 mt-2 rounded-xl text-sm font-medium bg-white/10 text-white hover:bg-white/20 transition-colors">
//           <Plus className="w-4 h-4 flex-shrink-0" /> <span className="truncate">{t("addFarm")}</span>
//         </a>
//       </nav>

//       <div className="p-3 mt-auto">
//         <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/5 mb-2">
//           <div className="w-8 h-8 bg-green-400/20 rounded-full flex items-center justify-center text-green-200 text-xs font-semibold flex-shrink-0">
//             {farmer?.full_name?.charAt(0).toUpperCase() || "F"}
//           </div>
//           <div className="min-w-0">
//             <p className="text-sm text-white font-medium truncate">
//               {farmer?.full_name ? <TranslatedFarmerName name={farmer.full_name} /> : ""}
//             </p>
//             <p className="text-xs text-green-300/70">{t("farmer")}</p>
//           </div>
//         </div>
//         <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-200 hover:bg-red-500/10 rounded-xl transition-colors">
//           <LogOut className="w-4 h-4 flex-shrink-0" /> {t("signOut")}
//         </button>
//       </div>
//     </>
//   );

//   return (
//     <>
//       {/* Mobile + tablet top bar -- visible below the lg breakpoint (1024px) */}
//       <div className="lg:hidden sticky top-0 z-40 bg-[#0d3b2e] px-3 sm:px-4 py-3 flex items-center justify-between">
//         <div className="flex items-center gap-2 min-w-0">
//           <div className="w-7 h-7 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
//             <Droplet className="w-4 h-4 text-green-300" fill="currentColor" />
//           </div>
//           <span className="font-semibold text-white text-sm truncate">{t("brand")}</span>
//         </div>
//         <button onClick={() => setOpen(true)} className="text-green-200 flex-shrink-0 p-1.5">
//           <Menu className="w-5 h-5" />
//         </button>
//       </div>

//       {/* Desktop sidebar -- only shown at lg (1024px) and above */}
//       <aside className="hidden lg:flex w-60 bg-[#0d3b2e] flex-col h-screen sticky top-0 flex-shrink-0">
//         {sidebarContent}
//       </aside>

//       {/* Mobile drawer */}
//       {open && (
//         <div className="lg:hidden fixed inset-0 z-50 flex">
//           <div className="w-[80vw] max-w-72 bg-[#0d3b2e] flex flex-col h-full">{sidebarContent}</div>
//           <div className="flex-1 bg-black/40" onClick={() => setOpen(false)}></div>
//         </div>
//       )}
//     </>
//   );
// }
























// "use client";

// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import { useAuth } from "@/context/AuthContext";
// import { useTranslations } from "next-intl";
// import { LayoutDashboard, Sprout, Cloud, Settings, LogOut, Plus, Home, Leaf, Menu, X, Droplet, History, Bell } from "lucide-react";
// import { useState, useEffect } from "react";
// import LanguageSwitcher from "@/components/LanguageSwitcher";
// import { useTranslatedText } from "@/hooks/useTranslatedText";
// import { getMyAlerts } from "@/lib/api";

// function TranslatedFarmerName({ name }: { name: string }) {
//   const translated = useTranslatedText(name);
//   return <>{translated}</>;
// }

// export default function Sidebar() {
//   const { farmer, token, logout } = useAuth();
//   const pathname = usePathname();
//   const router = useRouter();
//   const [open, setOpen] = useState(false);
//   const [unreadAlertCount, setUnreadAlertCount] = useState(0);
//   const t = useTranslations("sidebar");

//   function handleLogout() {
//     logout();
//     router.push("/login");
//   }

//   useEffect(() => {
//     if (!token) return;

//     async function poll() {
//       try {
//         const data = await getMyAlerts(token!);
//         setUnreadAlertCount(data.unread_count);
//       } catch {}
//     }
//     poll();
//     const interval = setInterval(poll, 30000);
//     return () => clearInterval(interval);
//   }, [token]);

//   const links = [
//     { href: "/dashboard", label: t("dashboard"), icon: LayoutDashboard },
//     { href: "/dashboard/farms", label: t("myFarms"), icon: Sprout },
//     { href: "/dashboard/crops", label: t("crops"), icon: Leaf },
//     { href: "/dashboard/weather", label: t("weather"), icon: Cloud },
//     { href: "/dashboard/history", label: t("history"), icon: History },
//     { href: "/dashboard/alerts", label: t("alerts"), icon: Bell },
//     { href: "/dashboard/settings", label: t("settings"), icon: Settings },
//   ];

//   const sidebarContent = (
//     <>
//       <div className="flex items-center justify-between px-5 py-6">
//         <div className="flex items-center gap-2.5">
//           <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
//             <Droplet className="w-5 h-5 text-green-300" fill="currentColor" />
//           </div>
//           <div>
//             <p className="font-semibold text-white text-sm leading-tight">{t("brand")}</p>
//             <p className="text-xs text-green-300/70">{t("brandSubtitle")}</p>
//           </div>
//         </div>
//         <button onClick={() => setOpen(false)} className="md:hidden text-green-200">
//           <X className="w-5 h-5" />
//         </button>
//       </div>

//       <div className="px-3 mb-1">
//         <LanguageSwitcher variant="dark" />
//       </div>

//       <div className="px-3 mb-1 mt-1">
//         <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-green-200/80 hover:bg-white/5 hover:text-white transition-colors">
//           <Home className="w-4 h-4" /> {t("backToHome")}
//         </Link>
//       </div>

//       <p className="px-4 text-xs font-medium text-green-300/50 mt-3 mb-1">{t("workspace")}</p>
//       <nav className="flex-1 px-3 space-y-1">
//         {links.map((link) => {
//           const Icon = link.icon;
//           const active = pathname === link.href;
//           const isAlerts = link.href === "/dashboard/alerts";
//           return (
//             <Link
//               key={link.href}
//               href={link.href}
//               onClick={() => setOpen(false)}
//               className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
//                 active ? "bg-white text-green-800 shadow-sm" : "text-green-100/90 hover:bg-white/10 hover:text-white"
//               }`}
//             >
//               <span className="flex items-center gap-2.5"><Icon className="w-4 h-4" /> {link.label}</span>
//               {isAlerts && unreadAlertCount > 0 && (
//                 <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
//                   {unreadAlertCount > 9 ? "9+" : unreadAlertCount}
//                 </span>
//               )}
//             </Link>
//           );
//         })}
//         <a href="/farms/new" onClick={() => setOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 mt-2 rounded-xl text-sm font-medium bg-white/10 text-white hover:bg-white/20 transition-colors">
//           <Plus className="w-4 h-4" /> {t("addFarm")}
//         </a>
//       </nav>

//       <div className="p-3 mt-auto">
//         <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/5 mb-2">
//           <div className="w-8 h-8 bg-green-400/20 rounded-full flex items-center justify-center text-green-200 text-xs font-semibold flex-shrink-0">
//             {farmer?.full_name?.charAt(0).toUpperCase() || "F"}
//           </div>
//           <div className="min-w-0">
//             <p className="text-sm text-white font-medium truncate">
//               {farmer?.full_name ? <TranslatedFarmerName name={farmer.full_name} /> : ""}
//             </p>
//             <p className="text-xs text-green-300/70">{t("farmer")}</p>
//           </div>
//         </div>
//         <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-200 hover:bg-red-500/10 rounded-xl transition-colors">
//           <LogOut className="w-4 h-4" /> {t("signOut")}
//         </button>
//       </div>
//     </>
//   );

//   return (
//     <>
//       <div className="md:hidden sticky top-0 z-40 bg-[#0d3b2e] px-4 py-3 flex items-center justify-between">
//         <div className="flex items-center gap-2">
//           <div className="w-7 h-7 bg-white/10 rounded-lg flex items-center justify-center">
//             <Droplet className="w-4 h-4 text-green-300" fill="currentColor" />
//           </div>
//           <span className="font-semibold text-white text-sm">{t("brand")}</span>
//         </div>
//         <button onClick={() => setOpen(true)} className="text-green-200">
//           <Menu className="w-5 h-5" />
//         </button>
//       </div>

//       <aside className="hidden md:flex w-60 bg-[#0d3b2e] flex-col h-screen sticky top-0 flex-shrink-0">
//         {sidebarContent}
//       </aside>

//       {open && (
//         <div className="md:hidden fixed inset-0 z-50 flex">
//           <div className="w-64 bg-[#0d3b2e] flex flex-col h-full">{sidebarContent}</div>
//           <div className="flex-1 bg-black/40" onClick={() => setOpen(false)}></div>
//         </div>
//       )}
//     </>
//   );
// }























