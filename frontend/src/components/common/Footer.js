import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, ShieldCheck, Phone, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0D1F18] text-emerald-200/90 pt-12 pb-8 border-t border-emerald-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand & Mission */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-slate-950 font-bold">
                <Sprout className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-lg text-white">
                Kisan<span className="text-amber-400">Connect</span> AI
              </span>
            </div>
            <p className="text-xs text-emerald-300/80 leading-relaxed">
              Empowering farmers across South India with direct-to-consumer commerce, collaborative bulk order aggregation, and AI-powered market intelligence. Eliminating middlemen for honest fair trade.
            </p>
            <div className="flex items-center gap-3 text-xs text-amber-300 pt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Direct Escrow & Verified FPO Network</span>
            </div>
          </div>

          {/* South India Regional Hubs */}
          <div>
            <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-3">Regional Hubs</h4>
            <ul className="space-y-1.5 text-xs text-emerald-200/80">
              <li className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-amber-400" /> Udupi & Brahmavar Yard</li>
              <li className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-amber-400" /> Manipal Wholesale Terminal</li>
              <li className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-amber-400" /> Kundapura Agro Cluster</li>
              <li className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-amber-400" /> Mangalore Central Mandi Gate</li>
              <li className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-amber-400" /> Bangalore Green Hub</li>
            </ul>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-3">Quick Navigation</h4>
            <ul className="space-y-1.5 text-xs text-emerald-200/80">
              <li><Link to="/marketplace" className="hover:text-amber-300 transition">Consumer Marketplace</Link></li>
              <li><Link to="/bulk-orders" className="hover:text-amber-300 transition">Bulk Order Bidding Pool</Link></li>
              <li><Link to="/farmer/advisor" className="hover:text-amber-300 transition">AI Farm Advisor & Opportunity Map</Link></li>
              <li><Link to="/farmer/logistics" className="hover:text-amber-300 transition">Shared Logistics Route Optimizer</Link></li>
              <li><Link to="/farmer/dashboard" className="hover:text-amber-300 transition">Farmer Produce Management</Link></li>
              <li><Link to="/help-support" className="hover:text-amber-300 transition">Help & Support Guidance</Link></li>
            </ul>
          </div>

          {/* Support & Contact */}
          <div>
            <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-3">Helpline & FPO Desk</h4>
            <div className="space-y-2 text-xs text-emerald-200/80">
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>Farmer Toll-Free: 1800-425-AGRI (24x7)</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-emerald-400" />
                <span>support@kisanconnect.ai</span>
              </p>
              <div className="p-2.5 rounded-lg bg-emerald-900/40 border border-emerald-800/60 mt-2">
                <div className="text-[11px] font-bold text-amber-300">KisanConnect AI Platform</div>
                <div className="text-[10px] text-emerald-300/70">Connecting Demand → Collective Supply → Smart Logistics</div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-emerald-900/60 text-center text-xs text-emerald-400/60 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>© 2026 KisanConnect AI. Built for Indian Agricultural Empowerment.</div>
          <div className="flex items-center gap-4 text-[11px]">
            <span>Privacy Policy</span>
            <span>•</span>
            <span>Terms of Agricultural Trade</span>
            <span>•</span>
            <span>FPO Guidelines</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
