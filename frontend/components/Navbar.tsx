"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useTranslations } from "next-intl";
import { Home, LogOut, User } from "lucide-react";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useTranslatedText } from "@/hooks/useTranslatedText";

function TranslatedFarmerName({ name }: { name: string }) {
  const translated = useTranslatedText(name);
  return <>{translated}</>;
}

export default function Navbar() {
  const { farmer, logout, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("nav");

  if (pathname.startsWith("/dashboard")) return null;

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <nav className="border-b border-slate-100 px-3 sm:px-4 md:px-8 py-3 sm:py-3.5 bg-white/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex justify-between items-center gap-2">
        <Link href="/" className="flex items-center gap-2 flex-shrink-0 min-w-0">
          <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0">AI</div>
          <span className="hidden sm:block font-semibold text-slate-900 text-sm md:text-base truncate">AI Irrigation Management</span>
        </Link>

        <div className="hidden md:flex items-center gap-1 bg-slate-50 border border-slate-100 rounded-full p-1 flex-shrink-0">
          <Link href="/" className="flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-white rounded-full transition-all duration-200"><Home className="w-3.5 h-3.5" /> {t("home")}</Link>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3 flex-shrink-0">
          <div className="scale-90 sm:scale-100 origin-right">
            <LanguageSwitcher />
          </div>
          {loading ? null : farmer ? (
            <>
              <Link href="/dashboard" className="hidden sm:flex items-center gap-2 pl-3 pr-1 py-1 rounded-full bg-slate-50 border border-slate-100">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center"><User className="w-3.5 h-3.5 text-green-700" /></div>
                <span className="text-sm text-slate-700 font-medium"><TranslatedFarmerName name={farmer.full_name} /></span>
              </Link>
              <Link href="/dashboard" className="sm:hidden flex items-center justify-center w-9 h-9 rounded-full bg-green-100">
                <User className="w-4 h-4 text-green-700" />
              </Link>
              <button onClick={handleLogout} className="flex items-center gap-1.5 px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-medium text-red-600 border border-red-100 rounded-full hover:bg-red-50 transition-all duration-200">
                <LogOut className="w-3.5 h-3.5" /> <span className="hidden sm:inline">{t("logout")}</span>
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-slate-700 border border-slate-200 rounded-full hover:bg-slate-50 transition-all duration-200 whitespace-nowrap">Login</Link>
              <Link href="/signup" className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-white bg-green-600 rounded-full hover:bg-green-700 transition-all duration-200 whitespace-nowrap">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}




















// "use client";

// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import { useAuth } from "@/context/AuthContext";
// import { useTranslations } from "next-intl";
// import { Home, LogOut, User } from "lucide-react";
// import LanguageSwitcher from "@/components/LanguageSwitcher";
// import { useTranslatedText } from "@/hooks/useTranslatedText";

// function TranslatedFarmerName({ name }: { name: string }) {
//   const translated = useTranslatedText(name);
//   return <>{translated}</>;
// }

// export default function Navbar() {
//   const { farmer, logout, loading } = useAuth();
//   const router = useRouter();
//   const pathname = usePathname();
//   const t = useTranslations("nav");

//   if (pathname.startsWith("/dashboard")) return null;

//   function handleLogout() {
//     logout();
//     router.push("/login");
//   }

//   return (
//     <nav className="border-b border-slate-100 px-4 md:px-8 py-3.5 bg-white/80 backdrop-blur-md sticky top-0 z-50">
//       <div className="max-w-7xl mx-auto flex justify-between items-center">
//         <Link href="/" className="flex items-center gap-2.5">
//           <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">AI</div>
//           <span className="font-semibold text-slate-900 text-sm md:text-base">AI Irrigation Management</span>
//         </Link>
//         <div className="hidden md:flex items-center gap-1 bg-slate-50 border border-slate-100 rounded-full p-1">
//           <Link href="/" className="flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-white rounded-full transition-all duration-200"><Home className="w-3.5 h-3.5" /> {t("home")}</Link>
//         </div>
//         <div className="flex items-center gap-3">
//           <LanguageSwitcher />
//           {loading ? null : farmer ? (
//             <>
//               <Link href="/dashboard" className="flex items-center gap-2 pl-3 pr-1 py-1 rounded-full bg-slate-50 border border-slate-100">
//                 <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center"><User className="w-3.5 h-3.5 text-green-700" /></div>
//                 <span className="text-sm text-slate-700 font-medium"><TranslatedFarmerName name={farmer.full_name} /></span>
//               </Link>
//               <button onClick={handleLogout} className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-red-600 border border-red-100 rounded-full hover:bg-red-50 transition-all duration-200"><LogOut className="w-3.5 h-3.5" /> {t("logout")}</button>
//             </>
//           ) : (
//             <>
//               <Link href="/login" className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 rounded-full hover:bg-slate-50 transition-all duration-200">Login</Link>
//               <Link href="/signup" className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-full hover:bg-green-700 transition-all duration-200">Sign Up</Link>
//             </>
//           )}
//         </div>
//       </div>
//     </nav>
//   );
// }