import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, ScanLine, Brain, ShieldCheck, ArrowRight } from 'lucide-react';

export default function Landing() {
  return (
    <div className="bg-gradient-to-b from-emerald-50 via-white to-slate-50 min-h-screen flex flex-col justify-between">
      {/* Header Bar */}
      <header className="max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sprout className="w-6 h-6 text-emerald-600" />
          <span className="font-bold text-xl text-slate-800 tracking-tight">AgriWise AI</span>
        </div>
        <div className="flex gap-4">
          <Link 
            to="/auth/login" 
            className="text-sm font-semibold text-slate-700 hover:text-emerald-700 transition-colors"
          >
            Sign In
          </Link>
          <Link 
            to="/auth/register" 
            className="text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg shadow-sm transition-colors"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto w-full px-6 py-12 md:py-20 flex flex-col md:flex-row items-center gap-12 flex-1">
        <div className="flex-1 space-y-6">
          <div className="inline-flex items-center gap-1.5 bg-emerald-100/70 border border-emerald-200 text-emerald-800 px-3 py-1 rounded-full text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Version 2.0 Released
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight leading-tight">
            Precision Agronomy <br />
            <span className="text-emerald-600">Driven by Intelligence</span>
          </h1>
          <p className="text-slate-600 leading-relaxed text-base max-w-xl">
            Bridge the gap between agronomical science and daily field decision-making. AgriWise AI translates soil chemistry, crop telemetry, and visual disease diagnostics into clear, actionable, location-specific guides.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              to="/auth/register"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-lg shadow-md transition-all hover:translate-x-0.5"
            >
              <span>Build Farm Profile</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/auth/login"
              className="inline-flex items-center justify-center border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold px-6 py-3 rounded-lg transition-colors bg-white"
            >
              Access Dashboard
            </Link>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
          {/* Feature 1 */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="p-3 bg-emerald-50 rounded-lg text-emerald-650 text-emerald-600 w-fit">
              <Brain className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-800 text-base">Smart Crop Advisories</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Provides tailored sowing, irrigation, fertilization, and harvesting instructions mapped to soil telemetry and crop growth stages.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="p-3 bg-blue-50 rounded-lg text-blue-600 w-fit">
              <ScanLine className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-800 text-base">Leaf Pathology Scanner</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Snap crop leaf photos to diagnose diseases, identify pathogens with high confidence, and receive IPM biological and chemical remedies.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="p-3 bg-amber-50 rounded-lg text-amber-600 w-fit">
              <Sprout className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-800 text-base">Field & Soil Tracker</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Maintains historical field stats, soil NPK balances, pH curves, and irrigation structures for a digital map of your farm.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="p-3 bg-purple-50 rounded-lg text-purple-600 w-fit">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-800 text-base">Data Isolation Rules</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Ensures row-level tenant security, separating personal data, farm records, and histories safely in dedicated databases.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-400">
          <p>© 2026 AgriWise AI Advisory Platform. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:underline">Privacy Policy</a>
            <a href="#" className="hover:underline">Terms of Service</a>
            <a href="#" className="hover:underline">Agronomy Sources</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
