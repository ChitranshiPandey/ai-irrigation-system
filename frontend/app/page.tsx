"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Cloud, Brain, Droplets, TrendingUp, ArrowRight, Leaf, Sprout } from "lucide-react";

export default function LandingPage() {
  const t = useTranslations("landing");

  return (
    <div className="min-h-screen bg-white">
      {/* HERO */}
      <section className="max-w-7xl mx-auto px-6 py-16 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-xs font-medium px-3 py-1.5 rounded-full mb-5">
              <Leaf className="w-3.5 h-3.5" /> {t("badge")}
            </span>

            <h1 className="text-5xl md:text-6xl font-bold text-slate-900 leading-[1.1] tracking-tight">
              {t("titleLine1")}
              <br />
              <span className="text-green-600">{t("titleLine2")}</span>
            </h1>
            <p className="mt-6 text-slate-500 text-lg leading-relaxed max-w-md">
              {t("subtitle")}
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link href="/signup" className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-green-600 text-white rounded-xl font-medium text-sm hover:bg-green-700 transition-all duration-300 shadow-sm hover:shadow-lg hover:shadow-green-600/20">
                {t("getStarted")} <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="#how-it-works" className="inline-flex items-center justify-center gap-2 px-7 py-3.5 border border-slate-200 text-slate-700 rounded-xl font-medium text-sm hover:bg-slate-50 transition-all duration-300">
                {t("learnMore")} <Sprout className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Hero image with floating cards */}
          <div className="relative">
            <div className="rounded-3xl overflow-hidden aspect-[4/3] bg-gradient-to-br from-green-100 to-emerald-50 border border-green-100">
              <img
                src="/hero-farm.jpg"
                alt="Smart irrigation in a farm field"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                  const fallback = (e.target as HTMLImageElement).nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = "flex";
                }}
              />
              <div className="w-full h-full hidden items-center justify-center flex-col gap-2 text-green-600/60">
                <Leaf className="w-12 h-12" />
                <p className="text-sm font-medium">Add hero-farm.jpg to /public</p>
              </div>
            </div>

            {/* Floating weather card */}
            <div className="absolute -top-4 -right-4 sm:top-4 sm:right-4 bg-white rounded-2xl shadow-lg border border-slate-100 px-4 py-3 flex items-center gap-3">
              <Cloud className="w-8 h-8 text-blue-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-slate-400">Indore, Madhya Pradesh</p>
                <p className="text-lg font-bold text-slate-900 leading-none mt-0.5">26.8°C</p>
                <p className="text-xs text-slate-400 mt-0.5">{t("weatherCondition")}</p>
              </div>
            </div>

            {/* Floating stat cards */}
            <div className="absolute -bottom-6 left-4 right-4 sm:-bottom-8 sm:left-8 sm:right-8 grid grid-cols-2 gap-3">
              <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-4">
                <p className="text-2xl font-bold text-green-700">32%</p>
                <p className="text-xs text-slate-500 mt-1 leading-snug">{t("waterSaving")}</p>
              </div>
              <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-4">
                <p className="text-2xl font-bold text-green-700">96%</p>
                <p className="text-xs text-slate-500 mt-1 leading-snug">{t("predictionAccuracy")}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom feature strip */}
        <div className="mt-20 sm:mt-16 bg-white border border-slate-100 rounded-2xl shadow-sm p-5 sm:p-6 grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <Droplets className="w-5 h-5 text-green-600" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900">{t("features.smartIrrigation")}</p>
              <p className="text-xs text-slate-400">{t("features.smartIrrigationDesc")}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <Cloud className="w-5 h-5 text-blue-500" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900">{t("features.realTimeWeather")}</p>
              <p className="text-xs text-slate-400">{t("features.realTimeWeatherDesc")}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <Sprout className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900">{t("features.soilCropInsights")}</p>
              <p className="text-xs text-slate-400">{t("features.soilCropInsightsDesc")}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-5 h-5 text-orange-600" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900">{t("features.increaseYield")}</p>
              <p className="text-xs text-slate-400">{t("features.increaseYieldDesc")}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="bg-slate-50 border-t border-slate-100 mt-4">
        <div className="max-w-7xl mx-auto px-6 py-20 md:py-24">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">{t("whyChooseUs")}</h2>
            <p className="text-slate-500 mt-3 text-lg">{t("whyChooseUsSubtitle")}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 border border-slate-100">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4">
                <Cloud className="w-6 h-6 text-blue-500" />
              </div>
              <h3 className="font-semibold text-slate-900">{t("cards.weatherPowered")}</h3>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{t("cards.weatherPoweredDesc")}</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 border border-slate-100">
              <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center mb-4">
                <Brain className="w-6 h-6 text-purple-500" />
              </div>
              <h3 className="font-semibold text-slate-900">{t("cards.aiRecommendation")}</h3>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{t("cards.aiRecommendationDesc")}</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 border border-slate-100">
              <div className="w-12 h-12 bg-cyan-50 rounded-xl flex items-center justify-center mb-4">
                <Droplets className="w-6 h-6 text-cyan-600" />
              </div>
              <h3 className="font-semibold text-slate-900">{t("cards.waterOptimization")}</h3>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{t("cards.waterOptimizationDesc")}</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 border border-slate-100">
              <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-slate-900">{t("cards.betterYield")}</h3>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{t("cards.betterYieldDesc")}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-20 md:py-24">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">{t("howItWorks")}</h2>
          <p className="text-slate-500 mt-3 text-lg">{t("howItWorksSubtitle")}</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 mx-auto bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-lg mb-4">1</div>
            <h3 className="font-semibold text-slate-900">{t("steps.step1Title")}</h3>
            <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{t("steps.step1Desc")}</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 mx-auto bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-lg mb-4">2</div>
            <h3 className="font-semibold text-slate-900">{t("steps.step2Title")}</h3>
            <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{t("steps.step2Desc")}</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 mx-auto bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-lg mb-4">3</div>
            <h3 className="font-semibold text-slate-900">{t("steps.step3Title")}</h3>
            <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{t("steps.step3Desc")}</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 mx-auto bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-lg mb-4">4</div>
            <h3 className="font-semibold text-slate-900">{t("steps.step4Title")}</h3>
            <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{t("steps.step4Desc")}</p>
          </div>
        </div>
      </section>

      <section className="bg-slate-50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="bg-slate-900 rounded-3xl px-8 py-16 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">{t("ctaTitle")}</h2>
            <p className="text-slate-400 mt-3 text-lg max-w-md mx-auto">{t("ctaSubtitle")}</p>
            <Link href="/signup" className="inline-flex items-center gap-2 mt-8 px-7 py-3.5 bg-green-600 text-white rounded-xl font-medium text-sm hover:bg-green-700 transition-all duration-300">{t("ctaButton")} <ArrowRight className="w-4 h-4" /></Link>
          </div>
        </div>
      </section>

      <footer className="py-8 text-center text-sm text-slate-400">{t("footer")}</footer>
    </div>
  );
}