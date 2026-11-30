import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sprout, 
  ArrowRight, 
  ShieldCheck, 
  TrendingUp, 
  Truck, 
  Layers, 
  Sparkles, 
  CheckCircle2, 
  ShoppingBag,
  HelpCircle,
  LogIn
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../components/common/LanguageProvider';

export default function LandingPage() {
  const { demoLogin, user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleExploreMarketplace = () => {
    if (!user) {
      // Prompt sign in / sign up choice as requested by user
      navigate('/login?redirect=marketplace');
    } else {
      navigate('/marketplace');
    }
  };

  return (
    <div className="bg-[#FAF8F5] min-h-screen text-[#1A2E26]">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#134E3A] via-[#0E3B2C] to-[#134E3A] text-white pt-16 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 bg-emerald-800/80 border border-emerald-600/50 rounded-full px-3.5 py-1 text-xs font-semibold text-emerald-200 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>AI-Powered Direct Agricultural Marketplace</span>
            </div>

            <h1 
              data-testid="hero-heading"
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-white"
            >
              {t('hero_title_1')} <br />
              <span className="text-amber-400">{t('hero_title_2')}</span> {t('hero_title_3')}
            </h1>

            <p className="text-base sm:text-lg text-emerald-100/90 leading-relaxed max-w-2xl">
              {t('hero_sub')}
            </p>

            {/* Action Buttons: If not logged in, clicking Explore Marketplace redirects to login/signup choice */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleExploreMarketplace}
                data-testid="hero-explore-button"
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-6 py-3.5 rounded-xl shadow-lg hover:shadow-xl transition flex items-center gap-2 text-sm sm:text-base group"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{t('explore_btn')}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <Link
                to="/bulk-orders"
                data-testid="hero-bulk-orders-button"
                className="bg-emerald-800 hover:bg-emerald-700 text-white font-semibold px-6 py-3.5 rounded-xl border border-emerald-600/60 shadow transition flex items-center gap-2 text-sm sm:text-base"
              >
                <Layers className="w-4 h-4 text-amber-300" />
                <span>{t('bulk_bidding_btn')}</span>
              </Link>

              {!user && (
                <Link
                  to="/register"
                  data-testid="hero-signup-button"
                  className="bg-white/10 hover:bg-white/20 text-white font-medium px-5 py-3.5 rounded-xl backdrop-blur transition text-sm"
                >
                  {t('join_btn')}
                </Link>
              )}
            </div>

            {/* Quick Trust Highlights */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-emerald-800/80 text-xs sm:text-sm text-emerald-200">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>{t('no_middlemen')}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>{t('ai_best_match')}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>{t('shared_logistics_tag')}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CORE VALUE PROPOSITION & BENCHMARK COMPARISON */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            Why KisanConnect AI Matters
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1A2E26] tracking-tight">
            Transforming Agricultural Commerce in India
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            Traditional mandis subject farmers to delayed payments, opaque grading, and 20-30% middleman margins. KisanConnect AI creates transparent, direct digital linkages.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-emerald-900/10 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
              <Sprout className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Direct Farmer-to-Consumer</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Sell freshly harvested vegetables, coconuts, bananas, and pulses directly to local families and restaurants without APMC intermediaries.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-emerald-900/10 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Collective Bulk Bidding</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Small and marginal farmers collaborate to fulfill massive 5,000kg to 20,000kg institutional orders from hotels and retail chains.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-emerald-900/10 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">AI Farm Advisor</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Algorithmic price forecasting and regional supply-demand opportunity maps show what to harvest, where demand is highest, and fair market values.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-emerald-900/10 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
              <Truck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Smart Shared Logistics</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Multi-pickup node route optimization combines adjacent farmer harvests into single vehicle trips, saving up to 35% in freight costs.
            </p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="bg-white py-16 px-4 sm:px-6 lg:px-8 border-y border-emerald-900/10">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-600">
              The Collective Supply Engine
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Multiple Farmers → Bulk Order → One Buyer
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Smallholder farmers pool their harvests with AI Best Match Scoring, unified route planning, and mutual contact coordination.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-[#FAF8F5] border border-slate-200 space-y-3">
              <div className="text-xs font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded w-fit">
                Step 1: Requirement
              </div>
              <h4 className="text-base font-bold text-slate-900">Buyer Posts Large Requirement</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Wholesale buyers post institutional requirements (e.g. 5,000 kg Onion @ ₹30/kg) with delivery dates and quality specifications.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#FAF8F5] border border-slate-200 space-y-3">
              <div className="text-xs font-mono font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded w-fit">
                Step 2: Collective Bidding & AI Advice
              </div>
              <h4 className="text-base font-bold text-slate-900">Farmers Pitch Partial Quantities</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Farmers submit available volumes. AI Assistant advises pros & cons. Buyers can accept or reject individual farmer contributions.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#FAF8F5] border border-slate-200 space-y-3">
              <div className="text-xs font-mono font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded w-fit">
                Step 3: Shared Route & Mutual Contact
              </div>
              <h4 className="text-base font-bold text-slate-900">Finalized Farmers & Single Vehicle</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Finalized farmers and buyers receive each other's details. AI calculates the nearest shared route stops to cut freight costs by 35%.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
