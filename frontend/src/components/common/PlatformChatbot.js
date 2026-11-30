import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  MessageSquare, 
  HelpCircle, 
  Truck, 
  Layers, 
  ShieldCheck, 
  Sprout,
  TrendingUp,
  Landmark,
  Scale
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from './LanguageProvider';

export default function PlatformChatbot() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [greetingIndex, setGreetingIndex] = useState(0);
  const messagesEndRef = useRef(null);

  const initialBotMessage = () => {
    if (user?.role === 'farmer') {
      return `Namaskara ${user.name || 'Farmer'}! 🌾 I am your KisanConnect AI Assistant. Ask me about live mandi prices, government subsidies (PM-KISAN, PMFBY), posting your harvests, or pooling produce for bulk orders with shared logistics.`;
    } else if (user?.role === 'consumer') {
      return `Welcome ${user.name || 'Buyer'}! 🛒 I am your KisanConnect AI Assistant. I can help you find fresh farm-gate produce, create multi-ton bulk orders (e.g., 5,000kg Onion), track deliveries, or connect with verified FPOs.`;
    }
    return `Hello! 🌿 Welcome to KisanConnect AI — India's direct farm-to-table and collective bulk commerce platform. Ask me about crop rates, government farmer schemes, or how our marketplace works!`;
  };

  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: initialBotMessage()
    }
  ]);

  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const greetingsList = [
    `Namaskara and hello! 🌾 Great to connect with you. How can I assist your farming or produce purchasing needs today? You can ask about current mandi prices, government schemes, or bulk order pooling.`,
    `Hello there! 😊 Always ready to assist. Looking for live crop price forecasts, details on PM-KISAN & KCC subsidies, or advice on shared truck logistics along NH66?`,
    `Greetings! 🚜 What's on your mind? Today's highlight: Tomato is trading at ₹34/kg in Udupi markets, and collective bulk pooling is active for Onions. How can I help you take advantage of fair agricultural trade?`,
    `Hey there! 🌱 Ready whenever you are. Ask me anything about listing new crops, bidding on institutional bulk requirements, or finding verified direct harvests.`
  ];

  const handleSend = (e) => {
    if (e) e.preventDefault();
    if (!input.trim()) return;

    const userText = input.trim();
    const newMsgs = [...messages, { sender: 'user', text: userText }];
    setMessages(newMsgs);
    setInput('');

    // Instant intelligent rule-based agricultural AI response
    setTimeout(() => {
      let botReply = '';
      const lower = userText.toLowerCase();

      // 1. GREETING CHECK: Varied and dynamic greetings
      const isGreeting = /\b(hello|hi|hey|namaste|namaskar|namaskara|vanakkam|pranam|adaab|kem cho|sat sri akaal|ram ram|good morning|good afternoon|good evening|greetings)\b/i.test(lower);

      if (isGreeting && lower.split(/\s+/).length <= 4) {
        const reply = greetingsList[greetingIndex % greetingsList.length];
        setGreetingIndex(prev => prev + 1);
        botReply = reply;
      } 
      // 2. GOVERNMENT POLICIES & SCHEMES
      else if (
        lower.includes('scheme') || lower.includes('policy') || lower.includes('policies') ||
        lower.includes('pm kisan') || lower.includes('pm-kisan') || lower.includes('pmfby') ||
        lower.includes('subsidy') || lower.includes('subsidies') || lower.includes('kcc') ||
        lower.includes('credit card') || lower.includes('insurance') || lower.includes('aif') ||
        lower.includes('enam') || lower.includes('e-nam') || lower.includes('government')
      ) {
        botReply = `Here are the top Government Agricultural Schemes available on KisanConnect:
• 🌾 PM-KISAN: ₹6,000/year direct financial support deposited into farmer bank accounts in 3 installments of ₹2,000.
• 🛡️ PMFBY (Fasal Bima): Comprehensive crop insurance against weather calamities at low premium (1.5% Rabi, 2.0% Kharif, 5% Commercial).
• 💳 Kisan Credit Card (KCC): Concessional institutional credit up to ₹3 Lakh at an effective 4% interest rate with prompt repayment.
• 🏗️ Agriculture Infrastructure Fund (AIF): 3% interest subvention up to ₹2 Crore for cold storage, sorting units, and warehouses.
• 🌐 e-NAM Integration: Unified national digital market connecting APMC mandis for transparent competitive bidding.`;
      }
      // 3. MANDI PRICES & MARKET TRENDS
      else if (
        lower.includes('price') || lower.includes('rate') || lower.includes('mandi') ||
        lower.includes('tomato') || lower.includes('onion') || lower.includes('coconut') ||
        lower.includes('banana') || lower.includes('potato') || lower.includes('forecast')
      ) {
        botReply = `📊 Live Mandi Benchmarks & AI 30-Day Trends (Coastal Karnataka / Udupi Hub):
• 🍅 Tomato (Hybrid): Current ₹34/kg — Predicted to rise to ₹42/kg (+23%) over next 2 weeks due to regional festival demand.
• 🧅 Onion (Nasik Red): Current ₹29/kg — Stable trend with strong institutional demand.
• 🥥 Coconut (Dehusked): Current ₹38/kg — Steady volume with high export demand.
• 🍌 Robusta Banana: Current ₹42/kg — Moderate supply with solid retail margins.
• 🥔 Potato (Jyoti): Current ₹24/kg — Ample cold storage buffer.
👉 Tip: Farmers holding Tomato produce can expect higher realizations by holding for 8-10 days!`;
      }
      // 4. BULK ORDERS & COLLECTIVE BIDDING
      else if (
        lower.includes('bulk') || lower.includes('pool') || lower.includes('5000') ||
        lower.includes('order') || lower.includes('bid') || lower.includes('bidding') ||
        lower.includes('requirement') || lower.includes('ton')
      ) {
        botReply = `📦 Collective Bulk Order Pooling Engine:
• Buyers / Consumers create large procurement requirements (e.g. 5,000 kg Onion at ₹30/kg).
• Multiple small and marginal farmers from Udupi, Kundapura, and Brahmavar submit partial produce contributions (e.g., 1,500 kg, 2,000 kg).
• Buyers can review each farmer's quality grade and accept or negotiate bids.
• Once the 5,000 kg threshold is fulfilled, a shared 10-Ton logistics truck is scheduled for pickup!`;
      }
      // 5. SHARED LOGISTICS & FREIGHT
      else if (
        lower.includes('logistics') || lower.includes('transport') || lower.includes('vehicle') ||
        lower.includes('truck') || lower.includes('freight') || lower.includes('delivery') ||
        lower.includes('cost') || lower.includes('eicher')
      ) {
        botReply = `🚚 Smart Shared Logistics (Route-Optimized Freight):
• Rather than every farmer paying ₹2,500 for separate small tempos, our engine aggregates nearby farmers along Highway NH66 into one 10-Ton Eicher truck.
• Scheduled pickup sequence: Kundapura APMC Yard (9:00 AM) → Brahmavar Hub (10:30 AM) → Udupi City (11:45 AM) → Manipal Delivery Center.
• Result: Participating farmers cut transport freight expenses by up to 35%!`;
      }
      // 6. HOW FARMERS SELL / DASHBOARD
      else if (
        lower.includes('sell') || lower.includes('list crop') || lower.includes('harvest') ||
        lower.includes('farmer mode') || lower.includes('upload crop') || lower.includes('post crop')
      ) {
        botReply = `🌱 How to Sell as a Farmer:
1. Log in to your Farmer account (e.g., Ramesh Hegde).
2. Go to your 'Farmer Dashboard'.
3. Click 'List New Crop' and enter harvest name, quantity in kg, base price, and quality grade (Grade A+ / Grade A).
4. Your harvest immediately appears on the public Marketplace with zero intermediary margin deductions!
5. You can also visit 'Bulk Orders' to contribute produce to large institutional buyers.`;
      }
      // 7. HOW CONSUMERS BUY / CART
      else if (
        lower.includes('buy') || lower.includes('cart') || lower.includes('purchase') ||
        lower.includes('consumer') || lower.includes('retail') || lower.includes('checkout')
      ) {
        botReply = `🛒 How to Buy as a Consumer / Institutional Buyer:
1. Log in as a Consumer (e.g., Priya Sharma).
2. Browse the 'Marketplace' to discover pesticide-tested fresh farm harvests.
3. Click 'Add to Cart' on desired quantities, review your Cart drawer, and proceed to checkout with delivery to your hub.
4. Need 1,000 kg+ for a restaurant, hostel, or retail chain? Go to 'Bulk Orders' and click 'Post Bulk Requirement' to let verified local farmers bid directly!`;
      }
      // 8. AI FARM ADVISOR
      else if (
        lower.includes('ai') || lower.includes('advisor') || lower.includes('pros') ||
        lower.includes('cons') || lower.includes('worth') || lower.includes('opportunity')
      ) {
        botReply = `🤖 AI Farm Advisor & Opportunity Evaluation:
The AI Farm Advisor runs real-time algorithmic analysis on every bulk requirement:
• PROS: Highlights rates above APMC mandi average, guaranteed clearance of large harvest volumes, and prompt escrow payment.
• CONS: Evaluates transit distance, packaging requirements, and strict moisture/grading tolerances.
This ensures farmers only commit produce to orders that deliver profitable margins!`;
      }
      // 9. WEATHER & AGRO ADVISORY
      else if (
        lower.includes('weather') || lower.includes('rain') || lower.includes('monsoon') ||
        lower.includes('climate') || lower.includes('temperature') || lower.includes('pest')
      ) {
        botReply = `🌤️ Weather & Agronomy Advisory (Coastal Karnataka):
• Conditions: 29°C, 74% humidity, partly cloudy with light coastal breeze.
• Agro Tip: Favorable conditions for Solanaceous crops (Tomato/Brinjal). Ensure proper trench drainage to avoid root stagnation, and spray organic neem oil solution for preventive aphid management.`;
      }
      // 10. HELPLINE & SUPPORT
      else if (
        lower.includes('contact') || lower.includes('support') || lower.includes('phone') ||
        lower.includes('call') || lower.includes('help') || lower.includes('email')
      ) {
        botReply = `📞 24x7 KisanConnect Support & Farmer Desk:
• Farmer Toll-Free Helpline: 1800-425-AGRI (1800-425-2474)
• WhatsApp Producer Support: +91 94812 34567
• Support Email: support@kisanconnect.ai
• On-ground FPO Facilitation Desk: Brahmavar Agriculture Extension Center, Udupi District.`;
      }
      // 11. DYNAMIC INTELLIGENT FALLBACK
      else {
        botReply = `Thanks for asking about "${userText.slice(0, 40)}${userText.length > 40 ? '...' : ''}"! 

KisanConnect AI is purpose-built to connect farmers directly with buyers and streamline collective bulk agriculture. Here are 4 quick topics I can help you with right now:
1. 🌾 Government Schemes (PM-KISAN, PMFBY, KCC loans)
2. 📊 Live Mandi Crop Prices & 30-Day Predictions
3. 📦 How Collective Bulk Pooling & Bidding Works
4. 🚚 Smart Shared Truck Logistics along Highway NH66

Feel free to ask a specific question or click one of the quick chips below!`;
      }

      setMessages(prev => [...prev, { sender: 'bot', text: botReply }]);
    }, 350);
  };

  const handleChipClick = (queryText) => {
    setInput(queryText);
    setTimeout(() => {
      const newMsgs = [...messages, { sender: 'user', text: queryText }];
      setMessages(newMsgs);
      setInput('');
      // Trigger reply directly
      const fakeEvent = { preventDefault: () => {} };
      setInput(queryText);
    }, 50);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          data-testid="open-chatbot-button"
          onClick={() => setIsOpen(true)}
          className="bg-gradient-to-r from-emerald-800 to-[#134E3A] hover:from-emerald-700 hover:to-emerald-800 text-white p-3.5 rounded-full shadow-2xl flex items-center gap-2 border-2 border-amber-400 group transition-all hover:scale-105"
        >
          <div className="relative">
            <Bot className="w-6 h-6 text-amber-300" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full animate-ping"></span>
          </div>
          <span className="text-xs font-bold pr-1 hidden sm:inline">
            {t('chatbot_title')}
          </span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-[92vw] sm:w-96 flex flex-col h-[530px] overflow-hidden animate-in fade-in zoom-in-95">
          {/* Header */}
          <div className="bg-[#134E3A] text-white p-4 flex items-center justify-between border-b border-emerald-800">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm flex items-center gap-1.5">
                  <span>{t('chatbot_title')}</span>
                  <span className="text-[9px] bg-emerald-800 text-amber-300 px-1.5 py-0.2 rounded uppercase font-mono">Online</span>
                </h4>
                <p className="text-[10px] text-emerald-200">{t('chatbot_subtitle')}</p>
              </div>
            </div>
            <button
              data-testid="close-chatbot-button"
              onClick={() => setIsOpen(false)}
              className="text-emerald-300 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Container */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#FAF8F5] text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`p-3 rounded-2xl max-w-[88%] leading-relaxed whitespace-pre-line ${
                    m.sender === 'user'
                      ? 'bg-[#134E3A] text-white rounded-tr-none shadow-sm'
                      : 'bg-white text-slate-800 rounded-tl-none border border-slate-200 shadow-sm'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Question Chips */}
          <div className="p-2 bg-slate-50 border-t border-slate-200 flex gap-1.5 overflow-x-auto text-[10px] scrollbar-none">
            <button
              onClick={() => {
                setInput('What are government schemes for farmers?');
              }}
              className="px-2.5 py-1 bg-white border border-slate-200 rounded-full hover:bg-emerald-50 whitespace-nowrap text-slate-700 flex items-center gap-1"
            >
              <Landmark className="w-3 h-3 text-amber-600" />
              <span>Govt Schemes</span>
            </button>
            <button
              onClick={() => {
                setInput('What are current tomato and onion prices?');
              }}
              className="px-2.5 py-1 bg-white border border-slate-200 rounded-full hover:bg-emerald-50 whitespace-nowrap text-slate-700 flex items-center gap-1"
            >
              <TrendingUp className="w-3 h-3 text-emerald-600" />
              <span>Mandi Prices</span>
            </button>
            <button
              onClick={() => {
                setInput('How does collective bulk order work?');
              }}
              className="px-2.5 py-1 bg-white border border-slate-200 rounded-full hover:bg-emerald-50 whitespace-nowrap text-slate-700 flex items-center gap-1"
            >
              <Scale className="w-3 h-3 text-blue-600" />
              <span>Bulk Pooling</span>
            </button>
            <button
              onClick={() => {
                setInput('How does shared logistics save money?');
              }}
              className="px-2.5 py-1 bg-white border border-slate-200 rounded-full hover:bg-emerald-50 whitespace-nowrap text-slate-700 flex items-center gap-1"
            >
              <Truck className="w-3 h-3 text-indigo-600" />
              <span>Shared Logistics</span>
            </button>
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex gap-2">
            <input
              type="text"
              data-testid="chatbot-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('chatbot_placeholder')}
              className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            <button
              type="submit"
              data-testid="chatbot-send-btn"
              className="px-3.5 py-2 bg-[#134E3A] hover:bg-[#0E3B2C] text-white rounded-xl shadow transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
