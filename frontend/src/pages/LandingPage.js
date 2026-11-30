import React from 'react';
import { useNavigate } from 'react-router-dom';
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
  Award,
  Landmark,
  FileCheck,
  CreditCard,
  Building2,
  Leaf
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../components/common/LanguageProvider';

const TRANSFORM_POINTS = [
  {
    id: 1,
    title: 'Direct Farmer-to-Consumer',
    description: 'Sell freshly harvested vegetables, coconuts, bananas, and pulses directly to local families and restaurants with 0% middleman margins.',
    icon: Sprout,
    tag: 'Zero Middleman Cut',
    color: 'emerald',
    iconBg: 'bg-emerald-50 text-emerald-700',
    border: 'border-emerald-200'
  },
  {
    id: 2,
    title: 'Collective Bulk Bidding',
    description: 'Small and marginal farmers aggregate their harvests to fulfill massive 5,000kg to 20,000kg institutional orders from hotels and retail chains.',
    icon: Layers,
    tag: 'Pooled Volume Aggregation',
    color: 'amber',
    iconBg: 'bg-amber-50 text-amber-700',
    border: 'border-amber-200'
  },
  {
    id: 3,
    title: 'AI Farm Advisor',
    description: 'Algorithmic price forecasting and regional supply-demand opportunity maps show what to harvest, where demand is highest, and fair market values.',
    icon: TrendingUp,
    tag: 'Real-time Price Intelligence',
    color: 'emerald',
    iconBg: 'bg-emerald-50 text-emerald-700',
    border: 'border-emerald-200'
  },
  {
    id: 4,
    title: 'Smart Shared Logistics',
    description: 'Multi-pickup node route optimization combines adjacent farmer harvests into single vehicle trips, saving up to 35% in transit & cold-chain freight.',
    icon: Truck,
    tag: '35% Freight Cost Reduction',
    color: 'amber',
    iconBg: 'bg-amber-50 text-amber-700',
    border: 'border-amber-200'
  }
];

const GOV_POLICIES = [
  {
    code: 'PM-KISAN',
    name: 'PM Kisan Samman Nidhi',
    benefit: '₹6,000 / year Cash Support',
    category: 'Direct Income Support',
    description: 'Direct cash transfer of ₹6,000 per year delivered in 3 equal quarterly tranches directly into farmer bank accounts.',
    icon: Landmark,
    badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-300'
  },
  {
    code: 'PMFBY',
    name: 'PM Fasal Bima Yojana',
    benefit: 'Comprehensive Crop Insurance',
    category: 'Risk & Weather Protection',
    description: 'Comprehensive risk insurance covering pre-sowing to post-harvest losses caused by unseasonal rain, pests, and natural droughts at minimal premium (1.5% - 2%).',
    icon: ShieldCheck,
    badgeBg: 'bg-blue-100 text-blue-800 border-blue-300'
  },
  {
    code: 'e-NAM',
    name: 'National Agriculture Market',
    benefit: 'One Nation One Ag Market',
    category: 'Digital Market Integration',
    description: 'Pan-India electronic trading portal networking 1,300+ APMC mandis to enable transparent online auctions, national buyer access, and real-time electronic payouts.',
    icon: FileCheck,
    badgeBg: 'bg-amber-100 text-amber-800 border-amber-300'
  },
  {
    code: 'KCC',
    name: 'Kisan Credit Card Scheme',
    benefit: '4% Subsidized Farm Credit',
    category: 'Institutional Credit',
    description: 'Affordable working capital and crop loan facility with prompt repayment incentive reducing effective interest down to 4% for up to ₹3 Lakh.',
    icon: CreditCard,
    badgeBg: 'bg-purple-100 text-purple-800 border-purple-300'
  },
  {
    code: 'AIF',
    name: 'Agriculture Infrastructure Fund',
    benefit: '₹1 Lakh Cr Infrastructure Debt',
    category: 'Cold Chain & Storage',
    description: 'Financing facility with 3% annual interest subvention and CGTMSE credit guarantee for setting up cold storages, warehouses, assaying units, and FPO packhouses.',
    icon: Building2,
    badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-300'
  },
  {
    code: 'PKVY',
    name: 'Paramparagat Krishi Vikas Yojana',
    benefit: '₹50,000 / ha Organic Assistance',
    category: 'Sustainable & Organic Farming',
    description: 'Financial and technical assistance for organic cluster adoption, bio-fertilizer inputs, PGS-India certification, and premium organic commodity marketing.',
    icon: Leaf,
    badgeBg: 'bg-teal-100 text-teal-800 border-teal-300'
  }
];

export default function LandingPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleExploreMarketplace = () => {
    if (!user) {
      navigate('/login');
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

            {/* Action Buttons: Clean Explore Marketplace button redirecting to login if unauthenticated */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleExploreMarketplace}
                data-testid="hero-explore-button"
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition flex items-center gap-2.5 text-base group cursor-pointer"
              >
                <ShoppingBag className="w-5 h-5" />
                <span>{t('explore_btn')}</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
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

      {/* TRANSFORMING AGRICULTURAL COMMERCE IN INDIA - CIRCULAR MOVING TRAIN */}
      <section className="py-16 overflow-hidden border-b border-emerald-900/10 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Why KisanConnect AI Matters</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1A2E26] tracking-tight">
            Transforming Agricultural Commerce in India
          </h2>
          <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto">
            Traditional mandis subject farmers to delayed payments, opaque grading, and 20-30% middleman margins. KisanConnect AI creates transparent, direct digital linkages.
          </p>
          <div className="text-[11px] font-semibold text-emerald-700">
            🚆 Continuous Live Train · Hover anywhere to pause
          </div>
        </div>

        {/* Circular Moving Train Carousel */}
        <div className="relative w-full overflow-hidden py-4">
          <div className="train-track flex gap-6 px-4">
            {/* Duplicated multiple times to ensure seamless infinite circular loop */}
            {[...TRANSFORM_POINTS, ...TRANSFORM_POINTS, ...TRANSFORM_POINTS, ...TRANSFORM_POINTS].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={`transform-${idx}`}
                  className="w-[300px] sm:w-[350px] flex-shrink-0 bg-[#FAF8F5] rounded-2xl p-6 border-2 border-emerald-900/10 hover:border-emerald-600 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 rounded-xl ${item.iconBg} flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200">
                        {item.tag}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-slate-200/80 flex items-center justify-between text-[11px] font-semibold text-emerald-800">
                    <span>Direct Impact</span>
                    <span className="flex items-center gap-1 text-emerald-700">
                      Verified <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* GOVERNMENT SCHEMES & POLICIES FOR FARMERS - SLIDING TRAIN */}
      <section className="py-16 overflow-hidden border-b border-emerald-900/10 bg-[#FAF8F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-900 bg-amber-100 px-3 py-1 rounded-full border border-amber-300">
            <Landmark className="w-3.5 h-3.5 text-amber-700" />
            <span>Official Government Welfare &amp; Policies</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1A2E26] tracking-tight">
            Government Policies &amp; Schemes for Farmers
          </h2>
          <p className="text-slate-600 text-sm sm:text-base max-w-2xl mx-auto">
            Essential central and state government agricultural policies providing direct financial assistance, subsidized insurance, modern infrastructure, and national market access.
          </p>
          <div className="text-[11px] font-semibold text-amber-800">
            🏛️ Live Policy Carousel · Hover anywhere to pause
          </div>
        </div>

        {/* Circular Sliding Policy Train */}
        <div className="relative w-full overflow-hidden py-4">
          <div className="train-track-reverse flex gap-6 px-4">
            {/* Duplicated multiple times to ensure seamless infinite circular loop */}
            {[...GOV_POLICIES, ...GOV_POLICIES, ...GOV_POLICIES, ...GOV_POLICIES].map((policy, idx) => {
              const Icon = policy.icon;
              return (
                <div
                  key={`policy-${idx}`}
                  className="w-[320px] sm:w-[370px] flex-shrink-0 bg-white rounded-2xl p-6 border-2 border-amber-200/80 hover:border-amber-500 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center border border-amber-200 group-hover:scale-110 transition-transform">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${policy.badgeBg}`}>
                        {policy.code}
                      </span>
                    </div>

                    <div className="text-[10px] font-bold text-amber-700 uppercase tracking-wider mb-1">
                      {policy.category}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-1">
                      {policy.name}
                    </h3>
                    <div className="inline-block bg-emerald-50 text-emerald-800 font-bold text-xs px-2.5 py-1 rounded-lg border border-emerald-200 mb-3">
                      ✓ {policy.benefit}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {policy.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-medium text-slate-500">
                    <span>Central / State Scheme</span>
                    <span className="font-semibold text-amber-800">Govt. of India</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="bg-white py-16 px-4 sm:px-6 lg:px-8 border-b border-emerald-900/10">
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
                Step 2: Collective Bidding &amp; AI Advice
              </div>
              <h4 className="text-base font-bold text-slate-900">Farmers Pitch Partial Quantities</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Farmers submit available volumes. AI Assistant advises pros &amp; cons. Buyers can accept or reject individual farmer contributions.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#FAF8F5] border border-slate-200 space-y-3">
              <div className="text-xs font-mono font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded w-fit">
                Step 3: Shared Route &amp; Mutual Contact
              </div>
              <h4 className="text-base font-bold text-slate-900">Finalized Farmers &amp; Single Vehicle</h4>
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
