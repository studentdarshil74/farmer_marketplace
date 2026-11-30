import React from 'react';
import { 
  Phone, 
  Mail, 
  MapPin, 
  HelpCircle, 
  ShieldCheck, 
  FileText, 
  Layers, 
  Truck, 
  Sprout, 
  MessageSquare,
  Bot
} from 'lucide-react';
import { useLanguage } from '../components/common/LanguageProvider';

export default function HelpSupportPage() {
  const { t } = useLanguage();

  const faqs = [
    {
      q: "How does collective bulk order pooling work?",
      a: "A wholesale buyer posts a large requirement (e.g. 5,000 kg Onion). Multiple smallholder farmers from Udupi, Kundapura, or Mangalore contribute partial quantities (e.g. 1,500kg or 2,000kg). The buyer reviews each contribution with an AI Best Match Score and can accept or reject them. Once accepted, all farmers and the buyer share contact details and coordinate a single truckload."
    },
    {
      q: "What is the 'AI Assistant: Pros & Cons' feature?",
      a: "When a farmer views any open bulk order, our AI engine compares the target price against prevailing APMC mandi benchmarks, evaluates the road distance to the delivery destination, and factors in freight and packaging expenses. It displays a clean checklist of PROS (e.g. higher price, guaranteed large volume clearance) and CONS (e.g. transit distance, packaging requirements)."
    },
    {
      q: "How does Shared Route Logistics save money for farmers?",
      a: "Instead of each farmer paying separate tempo freight fees, KisanConnect AI consolidates pickups along the NH66 coastal corridor into a single multi-ton Eicher truck. By pooling loads, freight costs drop by ~35% and farmers save up to ₹1,800 per shipment."
    },
    {
      q: "How can I change my delivery location?",
      a: "Click on the 'Deliver to' button in the navigation header. You can pick from established regional hubs (Udupi, Manipal, Kundapura, Mangalore, Bangalore) or type in your custom village/town name to recalculate farm distances instantly."
    },
    {
      q: "Can I log back into my account with my login ID and password?",
      a: "Yes! Every user sets up a unique email/login ID and password during registration. You can log out anytime and sign back in with those exact credentials. All your listings, bids, cart, and order history remain securely preserved in our database."
    }
  ];

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-10 px-4 sm:px-6 lg:px-8 text-[#1A2E26]">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-900 text-xs px-3 py-1 rounded-full font-bold">
            <HelpCircle className="w-4 h-4 text-emerald-700" />
            <span>KisanConnect Helpdesk & Support</span>
          </div>
          <h1 data-testid="help-support-heading" className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Help & Platform Guidance
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto">
            Everything you need to know about direct farm sales, collective bulk orders, shared logistics, and AI market assistance.
          </p>
        </div>

        {/* Contact Channels Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2 text-center flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-2">
              <Phone className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Farmer Helpline</h3>
            <p className="text-xs text-slate-500">24/7 vernacular voice assistance for South Indian growers</p>
            <div className="text-sm font-extrabold text-[#134E3A] pt-1">
              1800-425-AGRI (Toll Free)
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2 text-center flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center mb-2">
              <Mail className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">FPO & Trade Desk</h3>
            <p className="text-xs text-slate-500">Inquiries regarding institutional bulk procurement and logistics</p>
            <div className="text-sm font-extrabold text-amber-900 pt-1">
              support@kisanconnect.ai
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2 text-center flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-2">
              <Bot className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Kisan AI Chatbot</h3>
            <p className="text-xs text-slate-500">Instant answers about pricing, shared trucks, and order tracking</p>
            <div className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full pt-1">
              Click floating bottom-right icon
            </div>
          </div>
        </div>

        {/* FAQs */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <h2 className="text-xl font-extrabold text-slate-900 pb-3 border-b border-slate-100 flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-700" />
            <span>Frequently Asked Questions</span>
          </h2>

          <div className="space-y-4">
            {faqs.map((f, i) => (
              <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-1.5 text-xs">
                <h4 className="font-bold text-slate-900 text-sm">{f.q}</h4>
                <p className="text-slate-600 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Regional Agricultural Hub Centers */}
        <div className="bg-emerald-950 text-emerald-100 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-amber-400" />
            <span>Physical Aggregation & Weighbridge Stations</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="p-3 bg-emerald-900/60 rounded-xl border border-emerald-800">
              <b className="text-white block text-sm">Brahmavar Yard</b>
              <span className="text-emerald-300/80">NH66 Junction, Udupi</span>
            </div>
            <div className="p-3 bg-emerald-900/60 rounded-xl border border-emerald-800">
              <b className="text-white block text-sm">Koteshwara Hub</b>
              <span className="text-emerald-300/80">Main APMC Gate, Kundapura</span>
            </div>
            <div className="p-3 bg-emerald-900/60 rounded-xl border border-emerald-800">
              <b className="text-white block text-sm">Bantwal Terminal</b>
              <span className="text-emerald-300/80">Agro Market Road, Mangalore</span>
            </div>
            <div className="p-3 bg-emerald-900/60 rounded-xl border border-emerald-800">
              <b className="text-white block text-sm">Manipal Central</b>
              <span className="text-emerald-300/80">Wholesale Receiving, Manipal</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
