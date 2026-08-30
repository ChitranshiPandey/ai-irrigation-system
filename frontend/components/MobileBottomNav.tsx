"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { LayoutDashboard, Sprout, Leaf, Cloud, History, Bell, Settings } from "lucide-react";

export default function MobileBottomNav({ unreadAlertCount }: { unreadAlertCount: number }) {
  const pathname = usePathname();
  const t = useTranslations("sidebar");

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
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-100 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
      <div className="flex items-stretch justify-between px-1 overflow-x-auto">
        {links.map((link) => {
          const Icon = link.icon;
          const active = pathname === link.href;
          const isAlerts = link.href === "/dashboard/alerts";
          return (
            <Link
              key={link.href}
              href={link.href}
              className="relative flex flex-col items-center justify-center gap-0.5 flex-1 min-w-[46px] py-2"
            >
              <Icon className={`w-5 h-5 ${active ? "text-green-600" : "text-slate-400"}`} />
              <span className={`text-[10px] leading-none ${active ? "text-green-600 font-semibold" : "text-slate-400"}`}>
                {link.label}
              </span>
              {active && <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-green-600 rounded-full"></span>}
              {isAlerts && unreadAlertCount > 0 && (
                <span className="absolute top-1 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}