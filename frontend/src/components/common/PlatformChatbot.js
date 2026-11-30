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
  Sprout 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from './LanguageProvider';

export default function PlatformChatbot() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: user?.role === 'farmer' 
        ? `Namaskara ${user.name}! I am your KisanConnect AI Assistant. Ask me about posting crops, "Is this bulk order worth it?", collaborating with nearby farmers in Udupi/Kundapura, or how shared logistics saves 35% on freight.`
        : `Welcome to KisanConnect AI! I am here to help you buy fresh vegetables directly from farmers, raise multi-ton bulk orders (e.g. 5,000kg Onion), accept/reject farmer bids, or track your delivery.`
    }
  ]);

  const [typing, setTyping] = useState(false);
  const timer = useRef(null);
  const end = useRef(null);
  const lastTopic = useRef('');
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [messages, typing, isOpen]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || typing) return;

    const userText = input.trim();
    const newMsgs = [...messages, { sender: 'user', text: userText }];
    setMessages(newMsgs);
    setInput('');

    setTyping(true);
    timer.current = setTimeout(() => {
      const text = userText.toLowerCase();
      const topics = [
        ['tracking', /track|delivery|shipment|where.*order/, 'Open My Orders and choose Track shipment on the order you want. Its timeline and transport status update together.', 'If the order is still marked Order placed, the farmer has yet to dispatch it.'],
        ['voice', /voice|mic|record/, 'Open a bulk requirement and tap Record Voice Bid. Allow microphone access, speak, then tap Stop to preview your note.', 'If recording fails, check the microphone permission for this site and use HTTPS or localhost.'],
        ['bids', /bid|bulk|contribut/, 'Are you buying or supplying? Buyers post a requirement in Bulk Pool. Farmers open it and submit a quantity and price.', 'Open the requirement and look under Farmer Contributions to see each decision.'],
        ['transport', /logistic|transport|vehicle|truck|freight/, 'Shared Logistics shows the pickup route for the selected bulk order. Which part do you need help with?', 'Choose the bulk order in Shared Logistics to see its participating farms and destination.'],
        ['location', /location|address|town/, 'Choose Use current location beside the location field and allow your browser to share it.', 'If you denied access, change the site permission in your browser or enter the address manually.'],
        ['prices', /price|mandi|advisor|worth|forecast/, 'Open AI Advisor for mandi benchmarks and forecasts. For a specific bid, the bulk requirement also has a profitability estimate.', 'Compare the target price with your costs for packaging and delivery before bidding.'],
        ['reviews', /review|rating|rate farmer/, 'In My Orders, open a delivered order and choose the product to review. Its farmer receives your rating and comment.', 'The farmer can open the notification bell to read the review.'],
        ['shopping', /buy|shop|cart|product/, 'Open Marketplace, select a product and quantity, then add it to your cart. Do you need help with delivery?', 'Open Cart to confirm the delivery address before placing the order.']
      ];
      const match = topics.find(([,pattern]) => pattern.test(text));
      let reply;
      if (match) {
        reply = lastTopic.current === match[0] ? match[3] : match[2];
        lastTopic.current = match[0];
      } else if (/^(hi|hey|hello|namaste|namaskara|नमस्ते|ನಮಸ್ಕಾರ)[!.\s]*$/i.test(text)) {
        reply = 'Hello' + (user?.name ? ', ' + user.name : '') + '! ' + (user?.role === 'farmer' ? 'Are you listing produce, bidding, or arranging a pickup?' : 'Are you looking to buy produce, track an order, or post a bulk requirement?');
      } else if (lastTopic.current === 'bids' && /farmer|sell|supply/.test(text)) {
        reply = 'Open Bulk Pool, choose a requirement, enter your quantity and price, and submit your contribution for the buyer to review.';
      } else if (lastTopic.current === 'bids' && /buyer|buying/.test(text)) {
        reply = 'Open Bulk Pool and post your requirement. Open Farmer Contributions on that requirement to accept or reject offers.';
      } else if (/^(yes|how|more|then|what next|why|tell me more)\b/.test(text) && lastTopic.current) {
        reply = topics.find(([topic]) => topic === lastTopic.current)[3];
      } else if (/thank/.test(text)) {
        reply = "You're welcome!";
      } else {
        reply = 'Could you tell me which part of the site you are using and what you want to do there? I can help with buying, bids, tracking, locations, prices, or reviews.';
      }
      setMessages(previous => [...previous, { sender: 'bot', text: reply }]);
      setTyping(false);
    }, 1100 + Math.min(userText.length * 8, 700));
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
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-[92vw] sm:w-96 flex flex-col h-[520px] overflow-hidden animate-in fade-in zoom-in-95">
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
                  className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#134E3A] text-white rounded-tr-none shadow-sm'
                      : 'bg-white text-slate-800 rounded-tl-none border border-slate-200 shadow-sm'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {typing && <p role="status" className="text-slate-500">Assistant is typing…</p>}
            <div ref={end} />
          </div>

          {/* Quick Question Chips */}
          <div className="p-2 bg-slate-50 border-t border-slate-200 flex gap-1.5 overflow-x-auto text-[10px] scrollbar-none">
            <button
              onClick={() => setInput('How does collective bulk order work?')}
              className="px-2.5 py-1 bg-white border border-slate-200 rounded-full hover:bg-emerald-50 whitespace-nowrap text-slate-700"
            >
              Bulk Orders?
            </button>
            <button
              onClick={() => setInput('How does shared logistics save money?')}
              className="px-2.5 py-1 bg-white border border-slate-200 rounded-full hover:bg-emerald-50 whitespace-nowrap text-slate-700"
            >
              Shared Logistics?
            </button>
            <button
              onClick={() => setInput('What are current tomato and onion prices?')}
              className="px-2.5 py-1 bg-white border border-slate-200 rounded-full hover:bg-emerald-50 whitespace-nowrap text-slate-700"
            >
              Mandi Prices?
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
              disabled={typing || !input.trim()}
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
