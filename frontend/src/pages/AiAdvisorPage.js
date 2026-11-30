import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  TrendingUp, 
  MapPin, 
  Sparkles, 
  Compass, 
  AlertCircle, 
  ArrowRight, 
  CheckCircle2, 
  Scale, 
  BarChart3,
  Calendar,
  Layers
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { toast } from 'sonner';

export default function AiAdvisorPage() {
  const { API, user } = useAuth();
  
  const [intelList, setIntelList] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState('Tomato');
  const [opportunityMap, setOpportunityMap] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAdvisorData = async () => {
    setLoading(true);
    try {
      const [intelRes, mapRes] = await Promise.all([
        axios.get(`${API}/ai/market-intelligence`),
        axios.get(`${API}/ai/opportunity-map`)
      ]);
      setIntelList(intelRes.data);
      setOpportunityMap(mapRes.data);
    } catch (e) {
      toast.error('Failed to load AI advisor models');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdvisorData();
  }, []);

  const currentCropIntel = intelList.find(c => c.crop.toLowerCase() === selectedCrop.toLowerCase()) || intelList[0] || {};

  // Prepare chart data combining historical & predicted
  const chartData = [
    ...(currentCropIntel.historical_prices || []).map(h => ({ date: h.date, actualPrice: h.price, predictedPrice: null })),
    ...(currentCropIntel.predicted_trend || []).map(p => ({ date: p.date, actualPrice: null, predictedPrice: p.price }))
  ];

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-8 px-4 sm:px-6 lg:px-8 text-[#1A2E26]">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-emerald-950 via-[#0D1F18] to-emerald-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="max-w-3xl space-y-3 relative z-10">
            <div className="inline-flex items-center gap-1.5 bg-amber-400/20 text-amber-300 text-xs px-3 py-1 rounded-full font-bold border border-amber-400/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Farm Advisor & Predictive Intelligence</span>
            </div>
            <h1 data-testid="advisor-heading" className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              What, When & Where to Harvest
            </h1>
            <p className="text-xs sm:text-sm text-emerald-200/90 leading-relaxed">
              Algorithmic price forecasting and South India regional demand-supply opportunity maps empower farmers to plan crop cycles, target high-margin coastal wholesale markets, and bypass seasonal gluts.
            </p>
            <div className="text-[11px] text-amber-300/80 italic pt-1">
              *Clearly labeled: Estimates calculated from regional wholesale arrivals and historical trends. Not guaranteed prices.
            </div>
          </div>
        </div>

        {/* SECTION 1: PRICE TREND PREDICTION ENGINE */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 lg:p-8 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-700" />
                <span>Price Trend Prediction Engine</span>
              </h2>
              <p className="text-xs text-slate-500">Historical mandis vs. 30-day algorithmic projections</p>
            </div>

            {/* Crop Selector Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {intelList.map((item) => (
                <button
                  key={item.crop}
                  data-testid={`select-crop-${item.crop.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                  onClick={() => setSelectedCrop(item.crop)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap transition ${selectedCrop.toLowerCase() === item.crop.toLowerCase() ? 'bg-[#134E3A] text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                >
                  {item.crop}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Current Mandi Price</span>
              <span data-testid="current-crop-price" className="text-2xl font-extrabold text-slate-900 font-mono">
                ₹{currentCropIntel.current_price}/kg
              </span>
              <span className="text-[10px] text-slate-500 block mt-1">Udupi / Manipal Yard</span>
            </div>

            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200">
              <span className="text-[10px] uppercase font-bold text-emerald-800 block">AI Predicted (30 Days)</span>
              <span data-testid="predicted-crop-price" className="text-2xl font-extrabold text-[#134E3A] font-mono">
                {currentCropIntel.predicted_trend?.[2]?.range || '₹41–₹46/kg'}
              </span>
              <span className="text-[10px] text-emerald-700 font-bold block mt-1">
                Confidence: {currentCropIntel.confidence || 85}%
              </span>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Regional Demand</span>
              <span className={`text-xl font-extrabold font-mono ${currentCropIntel.demand === 'VERY HIGH' ? 'text-emerald-700' : 'text-slate-900'}`}>
                {currentCropIntel.demand || 'HIGH'}
              </span>
              <span className="text-[10px] text-slate-500 block mt-1">Institutions & Hotels</span>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Regional Supply</span>
              <span className={`text-xl font-extrabold font-mono ${currentCropIntel.supply === 'LOW' ? 'text-amber-600' : 'text-slate-900'}`}>
                {currentCropIntel.supply || 'MEDIUM'}
              </span>
              <span className="text-[10px] text-slate-500 block mt-1">Farm yard inventory</span>
            </div>
          </div>

          {/* Recharts Price Graph */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="flex justify-between items-center text-xs mb-4">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 font-bold text-slate-700">
                  <span className="w-3 h-3 rounded-full bg-slate-800"></span>
                  Past Mandi Price (₹)
                </span>
                <span className="flex items-center gap-1.5 font-bold text-emerald-700">
                  <span className="w-3 h-3 rounded-full bg-emerald-600"></span>
                  AI Forecasted Price (₹)
                </span>
              </div>
              <span className="text-[10px] text-slate-400">Values in ₹ per kg</span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} domain={['dataMin - 5', 'dataMax + 5']} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                  />
                  <Line type="monotone" dataKey="actualPrice" stroke="#1e293b" strokeWidth={3} dot={{ r: 4 }} connectNulls={false} />
                  <Line type="monotone" dataKey="predictedPrice" stroke="#10b981" strokeWidth={3} strokeDasharray="5 5" dot={{ r: 4 }} connectNulls={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Recommendation Box */}
          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs space-y-1.5">
            <div className="font-bold text-emerald-950 flex items-center gap-2 text-sm">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>AI Farm Advisor Recommendation for {currentCropIntel.crop}:</span>
            </div>
            <p className="text-slate-700 leading-relaxed">
              {currentCropIntel.recommendation}
            </p>
          </div>
        </div>

        {/* SECTION 2: DEMAND-SUPPLY OPPORTUNITY MAP */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 lg:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <Compass className="w-5 h-5 text-amber-600" />
                <span>Demand-Supply Opportunity Map (South India)</span>
              </h2>
              <p className="text-xs text-slate-500">
                Identifies regional markets where DEMAND IS HIGH and SUPPLY IS LOW ("High Opportunity Markets")
              </p>
            </div>
            <span className="text-xs bg-amber-100 text-amber-900 font-bold px-3 py-1 rounded-full w-fit">
              5 Key Coastal & Urban Markets
            </span>
          </div>

          {/* Cards for each regional hub */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {opportunityMap.map((hub, idx) => (
              <div
                key={idx}
                data-testid={`opportunity-card-${hub.region.toLowerCase()}`}
                className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:shadow-md transition space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-900 text-base flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-amber-500" />
                    {hub.region}
                  </span>
                  <span className="text-[10px] font-mono bg-slate-200/80 text-slate-700 px-2 py-0.5 rounded font-bold">
                    {hub.district}
                  </span>
                </div>

                <div className="p-3 bg-white rounded-xl border border-slate-200/80 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Key Crop Gap:</span>
                    <b className="text-slate-900">{hub.crop}</b>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Demand:</span>
                    <span className="text-emerald-700 font-bold font-mono">{hub.demand}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Supply:</span>
                    <span className="text-amber-700 font-bold font-mono">{hub.supply}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-100">
                    <span className="text-slate-500">Mandi Benchmark:</span>
                    <b className="text-[#134E3A] font-mono">₹{hub.avg_mandi_price}/kg</b>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Market Reason</span>
                  <p className="text-xs text-slate-600 leading-relaxed">{hub.reason}</p>
                </div>

                <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200/70 text-emerald-950 text-xs">
                  <b className="text-emerald-800 block text-[11px] mb-0.5">Actionable Insight:</b>
                  {hub.recommended_action}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
