"use client";

import { useState } from "react";
import { useLanguage, Locale } from "@/context/LanguageContext";
import { Languages, Check } from "lucide-react";

const LANGUAGES: { code: Locale; label: string }[] = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "kn", label: "ಕನ್ನಡ" },
];

export default function LanguageSwitcher({ variant = "light" }: { variant?: "light" | "dark" }) {
  const { locale, setLocale } = useLanguage();
  const [open, setOpen] = useState(false);
  const current = LANGUAGES.find((l) => l.code === locale);

  const buttonClass =
    variant === "dark"
      ? "w-full inline-flex items-center justify-center gap-1.5 bg-white/10 text-white border border-white/20 text-sm font-semibold px-3 py-2.5 rounded-xl hover:bg-white/20 transition"
      : "inline-flex items-center gap-1.5 bg-green-600 text-white border border-green-600 text-sm font-semibold px-3.5 py-2 rounded-full hover:bg-green-700 transition shadow-sm";

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className={buttonClass}>
        <Languages className="w-4 h-4" /> {current?.label}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)}></div>
          <div className={`absolute mt-2 w-40 bg-white border border-slate-100 rounded-xl shadow-lg overflow-hidden z-50 ${variant === "dark" ? "left-0" : "right-0"}`}>
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  setLocale(lang.code);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-2.5 text-sm hover:bg-slate-50 transition ${
                  locale === lang.code ? "text-green-700 font-semibold bg-green-50" : "text-slate-700"
                }`}
              >
                {lang.label}
                {locale === lang.code && <Check className="w-3.5 h-3.5" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}