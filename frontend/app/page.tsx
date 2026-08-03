"use client";

import Link from "next/link";
import { Cloud, Brain, Droplets, TrendingUp, ArrowRight } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <section className="max-w-7xl mx-auto px-6 py-20 md:py-28">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-5xl md:text-6xl font-bold text-slate-900 leading-[1.1] tracking-tight">
              Smarter Water.
              <br />
              <span className="text-green-600">Better Crops.</span>
            </h1>
            <p className="mt-6 text-slate-500 text-lg leading-relaxed max-w-md">AI-powered irrigation recommendations based on weather, soil, and crop data - helping farmers save water and increase yield.</p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link href="/signup" className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-green-600 text-white rounded-xl font-medium text-sm hover:bg-green-700 transition-all duration-300 shadow-sm hover:shadow-lg hover:shadow-green-600/20">Get Started <ArrowRight className="w-4 h-4" /></Link>
              <a href="#how-it-works" className="inline-flex items-center justify-center px-7 py-3.5 border border-slate-200 text-slate-700 rounded-xl font-medium text-sm hover:bg-slate-50 transition-all duration-300">Learn More</a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div className="bg-green-50 border border-green-100 p-7 rounded-2xl">
              <p className="text-4xl font-bold text-green-700">32%</p>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">Water saving compared to last month</p>
            </div>
            <div className="bg-green-50 border border-green-100 p-7 rounded-2xl">
              <p className="text-4xl font-bold text-green-700">96%</p>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">AI prediction accuracy</p>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="bg-slate-50 border-t border-slate-100 mt-4">
        <div className="max-w-7xl mx-auto px-6 py-20 md:py-24">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">Why Choose Us</h2>
            <p className="text-slate-500 mt-3 text-lg">Everything you need to farm smarter</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 border border-slate-100">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4">
                <Cloud className="w-6 h-6 text-blue-500" />
              </div>
              <h3 className="font-semibold text-slate-900">Weather Powered</h3>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">Real-time weather data and forecast</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 border border-slate-100">
              <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center mb-4">
                <Brain className="w-6 h-6 text-purple-500" />
              </div>
              <h3 className="font-semibold text-slate-900">AI Recommendation</h3>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">Machine learning based irrigation advice</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 border border-slate-100">
              <div className="w-12 h-12 bg-cyan-50 rounded-xl flex items-center justify-center mb-4">
                <Droplets className="w-6 h-6 text-cyan-600" />
              </div>
              <h3 className="font-semibold text-slate-900">Water Optimization</h3>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">Save water and reduce wastage</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 border border-slate-100">
              <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-slate-900">Better Yield</h3>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">Increase productivity and profitability</p>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-20 md:py-24">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">How It Works</h2>
          <p className="text-slate-500 mt-3 text-lg">Four simple steps to smarter irrigation</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 mx-auto bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-lg mb-4">1</div>
            <h3 className="font-semibold text-slate-900">Input Farm Details</h3>
            <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">Enter crop, soil, location and field information</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 mx-auto bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-lg mb-4">2</div>
            <h3 className="font-semibold text-slate-900">AI Analyzes Data</h3>
            <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">Our AI analyzes weather, soil and historical data</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 mx-auto bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-lg mb-4">3</div>
            <h3 className="font-semibold text-slate-900">Get Recommendation</h3>
            <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">Receive smart irrigation schedule and amount</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 mx-auto bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-lg mb-4">4</div>
            <h3 className="font-semibold text-slate-900">Better Results</h3>
            <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">Save water, reduce cost and improve yield</p>
          </div>
        </div>
      </section>

      <section className="bg-slate-50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="bg-slate-900 rounded-3xl px-8 py-16 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">Ready to farm smarter?</h2>
            <p className="text-slate-400 mt-3 text-lg max-w-md mx-auto">Join farmers already saving water and improving yield with AI.</p>
            <Link href="/signup" className="inline-flex items-center gap-2 mt-8 px-7 py-3.5 bg-green-600 text-white rounded-xl font-medium text-sm hover:bg-green-700 transition-all duration-300">Create Your Free Account <ArrowRight className="w-4 h-4" /></Link>
          </div>
        </div>
      </section>

      <footer className="py-8 text-center text-sm text-slate-400">© 2026 AI Irrigation Management System</footer>
    </div>
  );
}