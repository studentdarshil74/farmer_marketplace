import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../components/common/LanguageProvider';
import { 
  Layers, 
  MapPin, 
  Calendar, 
  Star, 
  Sparkles, 
  CheckCircle2, 
  Truck, 
  MessageSquare, 
  TrendingUp, 
  ArrowLeft, 
  ShieldCheck, 
  Send,
  AlertCircle,
  ThumbsUp,
  ThumbsDown,
  Phone,
  Mail,
  UserCheck,
  Check,
  FileText,
  Download
} from 'lucide-react';
import VernacularVoiceBid from '../components/common/VernacularVoiceBid';
import { toast } from 'sonner';

export default function BulkOrderDetailPage() {
  const { id } = useParams();
  const { API, user, userLocation } = useAuth();
  const { t } = useLanguage();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('bids'); // 'bids', 'profitability', 'logistics', 'chat'

  // Farmer contribution state
  const [contribQty, setContribQty] = useState(1500);
  const [bidPrice, setBidPrice] = useState(28);
  const [qualityGrade, setQualityGrade] = useState('Grade A');
  const [harvestDate, setHarvestDate] = useState('2026-02-23');
  const [submittingBid, setSubmittingBid] = useState(false);
  const [lastWhatsAppDispatch, setLastWhatsAppDispatch] = useState(null);

  // Collaboration Chat state
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);

  const handleDownloadFpoInvoice = async () => {
    if (!order) return;
    setDownloadingInvoice(true);
    try {
      const res = await axios.get(`${API}/bulk-orders/${order.id}/fpo-invoice`, {
        responseType: 'blob'
      });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `FPO-Consolidated-Invoice-${order.order_number || 'B1024'}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success(`FPO Consolidated Tax Invoice downloaded for Bulk #${order.order_number}!`);
    } catch (err) {
      toast.error('Failed to download FPO Batch Invoice');
    } finally {
      setDownloadingInvoice(false);
    }
  };

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/bulk-orders/${id}`, {
        params: { farmer_location: user?.location || userLocation || 'Manipal' }
      });
      setOrder(res.data);
      if (res.data.target_price_per_kg) {
        setBidPrice(res.data.target_price_per_kg);
      }
    } catch (e) {
      console.error('fetchDetail error:', e);
      toast.error('Failed to load bulk order detail');
    } finally {
      setLoading(false);
    }
  };

  const fetchChat = async () => {
    if (!order) return;
    try {
      const res = await axios.get(`${API}/collaboration/${order.id}`);
      setMessages(res.data.messages || []);
    } catch (e) {
      // ignore
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id, userLocation]);

  useEffect(() => {
    if (order && activeTab === 'chat') {
      fetchChat();
      const interval = setInterval(fetchChat, 5000);
      return () => clearInterval(interval);
    }
  }, [order, activeTab]);

  const handleSubmitContribution = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.info('Please log in with quick demo login as a Farmer to submit contributions');
      return;
    }
    setSubmittingBid(true);
    try {
      const res = await axios.post(`${API}/bulk-orders/${order.id}/bid`, {
        quantity: parseFloat(contribQty),
        bid_price: parseFloat(bidPrice),
        quality_grade: qualityGrade,
        expected_harvest_date: harvestDate,
        pickup_address: `${user.location || 'Udupi'} Central Agricultural Yard`
      });
      toast.success(`Contribution of ${contribQty} kg submitted! AI Match Score: ${res.data.best_match_score}/100.`);
      fetchDetail();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to submit bid');
    } finally {
      setSubmittingBid(false);
    }
  };

  const handleBidDecision = async (bidId, action) => {
    try {
      const res = await axios.patch(`${API}/bulk-orders/${order.id}/bids/${bidId}?action=${action}`);
      if (action === 'accept' && res.data.whatsapp_details) {
        setLastWhatsAppDispatch(res.data.whatsapp_details);
        toast.success(`Farmer contribution ACCEPTED! Automated WhatsApp alert dispatched to ${res.data.whatsapp_details.recipient_phone}!`);
      } else {
        toast.success(`Farmer contribution has been ${action === 'accept' ? 'ACCEPTED' : 'REJECTED'}`);
      }
      fetchDetail();
    } catch (err) {
      toast.error('Failed to update bid status');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMsg.trim() || !order) return;
    setSendingMsg(true);
    try {
      await axios.post(`${API}/collaboration/${order.id}/messages`, {
        bulk_order_id: order.id,
        text: newMsg
      });
      setNewMsg('');
      fetchChat();
    } catch (e) {
      toast.error('Failed to send message');
    } finally {
      setSendingMsg(false);
    }
  };

  if (loading) {
    return <div className="py-16 text-center text-slate-500 animate-pulse">Loading bulk collective auction details...</div>;
  }

  if (!order) {
    return <div className="py-16 text-center text-slate-500">Bulk order not found.</div>;
  }

  const aiProf = order.ai_profitability || {};
  const logistics = order.logistics_route || {};
  const isBuyerOfOrder = user?.id === order.buyer_id || user?.role === 'consumer';
  const isFarmer = user?.role === 'farmer';

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-8 px-4 sm:px-6 lg:px-8 text-[#1A2E26]">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Navigation & Status */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/bulk-orders" className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Bulk Marketplace
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="download-fpo-invoice-btn"
              onClick={handleDownloadFpoInvoice}
              disabled={downloadingInvoice}
              className="px-3.5 py-1.5 bg-[#134E3A] hover:bg-[#0E3B2C] text-white rounded-xl font-bold text-xs shadow flex items-center gap-1.5 transition"
              title="Download consolidated FPO Tax Invoice & Consignment Receipt"
            >
              <FileText className="w-3.5 h-3.5 text-amber-400" />
              <span>{downloadingInvoice ? 'Generating PDF...' : 'Download FPO Consolidated Invoice (PDF)'}</span>
              <Download className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-xs font-bold bg-emerald-100 text-emerald-900 px-2.5 py-1 rounded-lg">
              Order #{order.order_number}
            </span>
            <span className={`px-2.5 py-1 rounded-lg font-bold text-xs ${order.status === 'FULLY_FULFILLED' ? 'bg-emerald-600 text-white' : 'bg-amber-100 text-amber-900'}`}>
              {order.status === 'FULLY_FULFILLED' ? '✓ 100% FULLY FULFILLED' : '• OPEN FOR FARMER POOLING'}
            </span>
          </div>
        </div>

        {/* Hero Card */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 lg:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Details */}
          <div className="lg:col-span-7 space-y-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                Bulk Requirement ({order.category})
              </span>
              <h1 data-testid="bulk-order-title" className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
                {order.required_qty?.toLocaleString()} kg {order.crop_name}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Buyer: <b>{order.buyer_name}</b> • Destination: <b>{order.delivery_location}</b>
              </p>
            </div>

            {/* Specifications Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Target Price</span>
                <span className="font-extrabold text-base text-[#134E3A]">₹{order.target_price_per_kg}/kg</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Required By</span>
                <span className="font-bold text-slate-800">{order.delivery_date}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Quality Grade</span>
                <span className="font-bold text-emerald-700">{order.quality_grade}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Distance to Buyer</span>
                <span className="font-bold text-slate-800">{order.distance_km || 12} km</span>
              </div>
            </div>

            {/* Packaging requirement */}
            {order.additional_requirements && (
              <div className="p-3 bg-amber-50/70 border border-amber-200/60 rounded-xl text-xs text-amber-900">
                <b>Buyer Specifications:</b> {order.additional_requirements}
              </div>
            )}

            {/* Aggregated Progress */}
            <div className="space-y-1.5 pt-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-700">Collective Supply Progress:</span>
                <span className="text-[#134E3A] font-mono">
                  {order.fulfilled_qty?.toLocaleString()} / {order.required_qty?.toLocaleString()} kg ({order.fulfillment_pct}%)
                </span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                <div
                  className={`h-full ${order.fulfillment_pct >= 100 ? 'bg-emerald-600' : 'bg-amber-500'}`}
                  style={{ width: `${Math.min(order.fulfillment_pct, 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right Panel: Farmer Contribution (for Farmers) vs Buyer Order Overview (for Consumers) */}
          <div className="lg:col-span-5">
            {user?.role === 'farmer' ? (
              <div className="bg-[#FAF8F5] p-5 sm:p-6 rounded-2xl border border-emerald-900/10 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Submit Farmer Contribution</span>
                  </h3>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">
                    AI Match Scoring
                  </span>
                </div>

                {/* Vernacular Voice Bid Assistant */}
                <VernacularVoiceBid
                  defaultTargetPrice={order.target_price_per_kg || 30}
                  onParsedBid={(parsed) => {
                    if (parsed.quantity) setContribQty(parsed.quantity);
                    if (parsed.bid_price) setBidPrice(parsed.bid_price);
                    if (parsed.quality_grade) setQualityGrade(parsed.quality_grade);
                  }}
                />

                <form onSubmit={handleSubmitContribution} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Qty You Can Supply (kg)
                      </label>
                      <input
                        type="number"
                        data-testid="bid-qty-input"
                        required
                        min={50}
                        value={contribQty}
                        onChange={(e) => setContribQty(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs font-bold bg-white border border-slate-300 rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Your Offer Price (₹/kg)
                      </label>
                      <input
                        type="number"
                        data-testid="bid-price-input"
                        required
                        step="0.5"
                        value={bidPrice}
                        onChange={(e) => setBidPrice(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs font-bold bg-white border border-slate-300 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Quality Grade</label>
                      <select
                        value={qualityGrade}
                        onChange={(e) => setQualityGrade(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-xl"
                      >
                        <option value="Grade A+">Grade A+ (Premium)</option>
                        <option value="Grade A">Grade A (Standard Market)</option>
                        <option value="Grade B">Grade B (Culinary Bulk)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Harvest Date</label>
                      <input
                        type="date"
                        value={harvestDate}
                        onChange={(e) => setHarvestDate(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-xl"
                      />
                    </div>
                  </div>

                  {/* AI Instant Recommendation Preview */}
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-[11px] space-y-1 text-emerald-950">
                    <div className="font-bold flex items-center justify-between text-emerald-800">
                      <span>AI Profitability Estimate:</span>
                      <span className="text-emerald-700 font-mono">HIGH PROFIT</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Est. Gross Revenue:</span>
                      <b>₹{Math.round(contribQty * bidPrice)}</b>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Est. Shared Transport:</span>
                      <b>₹{Math.round(contribQty * 0.45 + 350)}</b>
                    </div>
                  </div>

                  <button
                    type="submit"
                    data-testid="submit-contribution-btn"
                    disabled={submittingBid}
                    className="w-full bg-[#134E3A] hover:bg-[#0E3B2C] text-white py-2.5 rounded-xl font-bold text-xs shadow transition flex items-center justify-center gap-2"
                  >
                    <span>{submittingBid ? 'Submitting...' : 'Submit Contribution to Pool'}</span>
                  </button>
                </form>
              </div>
            ) : (
              <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-amber-500" />
                    <span>Buyer Procurement Management</span>
                  </h3>
                  <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded">
                    Institutional Order
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                  <div className="flex justify-between text-slate-700">
                    <span>Target Price:</span>
                    <b className="text-emerald-700">₹{order.target_price_per_kg}/kg</b>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>Total Required:</span>
                    <b>{order.required_qty?.toLocaleString()} kg</b>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>Fulfilled Volume:</span>
                    <b className="text-[#134E3A]">{order.fulfilled_qty?.toLocaleString()} kg ({order.fulfillment_pct}%)</b>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>Farmer Contributions:</span>
                    <b>{order.bids?.length || 0} active pitches</b>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  As the Institutional Buyer, review incoming farmer contributions below. You can accept or reject individual farm pitches to meet your target tonnage.
                </p>

                <button
                  type="button"
                  onClick={() => setActiveTab('bids')}
                  className="w-full bg-[#134E3A] hover:bg-[#0E3B2C] text-white py-2.5 rounded-xl font-bold text-xs shadow transition flex items-center justify-center gap-2"
                >
                  <span>Review Incoming Farmer Bids ({order.bids?.length || 0})</span>
                </button>
              </div>
            )}
          </div>

        </div>

        {/* Tab Navigation: Bids, AI Profitability, Shared Logistics, Mutual Details */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-1 overflow-x-auto">
          <button
            data-testid="tab-bids"
            onClick={() => setActiveTab('bids')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition ${activeTab === 'bids' ? 'bg-[#134E3A] text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            {t('farmer_contributions')} ({order.bids?.length || 0})
          </button>
          <button
            data-testid="tab-profitability"
            onClick={() => setActiveTab('profitability')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition flex items-center gap-1.5 ${activeTab === 'profitability' ? 'bg-[#134E3A] text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
            <span>{t('ai_profitability')}</span>
          </button>
          <button
            data-testid="tab-logistics"
            onClick={() => setActiveTab('logistics')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition flex items-center gap-1.5 ${activeTab === 'logistics' ? 'bg-[#134E3A] text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <Truck className="w-3.5 h-3.5 text-amber-400" />
            <span>{t('shared_route_logistics')}</span>
          </button>
          <button
            data-testid="tab-chat"
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition flex items-center gap-1.5 ${activeTab === 'chat' ? 'bg-[#134E3A] text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <UserCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>{t('farmer_collaboration')}</span>
          </button>
        </div>

        {/* TAB 1: BIDS TABLE WITH BUYER ACCEPT/REJECT & AI BEST MATCH SCORE */}
        {activeTab === 'bids' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  Participating Farmer Contributions
                </h3>
                <p className="text-xs text-slate-500">
                  Ranked by AI Best Match Score. Buyers have the power to accept or reject each farmer's requested contribution.
                </p>
              </div>
              <span className="text-xs bg-amber-50 text-amber-900 border border-amber-200 font-bold px-3 py-1 rounded-full w-fit">
                Buyer Approval Handshake
              </span>
            </div>

            {/* Direct WhatsApp Alert Notice when an accepted bid is confirmed */}
            {lastWhatsAppDispatch && (
              <div 
                data-testid="whatsapp-alert-banner"
                className="p-4 bg-emerald-950 text-emerald-100 rounded-2xl border-2 border-emerald-500 shadow-lg space-y-2 animate-in fade-in zoom-in-95"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-bold">
                      📲
                    </span>
                    <div>
                      <h4 className="font-extrabold text-sm text-white">
                        Automated WhatsApp Alert Dispatched!
                      </h4>
                      <p className="text-[11px] text-emerald-300">
                        Recipient: <b>{lastWhatsAppDispatch.recipient_name}</b> ({lastWhatsAppDispatch.recipient_phone})
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] bg-emerald-800 text-emerald-200 font-mono px-2 py-0.5 rounded uppercase font-bold">
                    Status: {lastWhatsAppDispatch.status}
                  </span>
                </div>
                <div className="p-2.5 bg-emerald-900/60 rounded-xl text-xs font-mono text-emerald-200 border border-emerald-700/60 whitespace-pre-wrap">
                  {lastWhatsAppDispatch.body}
                </div>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase font-bold text-[10px]">
                    <th className="py-3 px-3">Farmer</th>
                    <th className="py-3 px-3">Origin Hub</th>
                    <th className="py-3 px-3">Quantity</th>
                    <th className="py-3 px-3">Offer Price</th>
                    <th className="py-3 px-3">Rating</th>
                    <th className="py-3 px-3">Distance</th>
                    <th className="py-3 px-3">AI Best Match Score</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Buyer Decision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {order.bids?.map((b) => (
                    <tr key={b.id} data-testid={`bid-row-${b.id}`} className="hover:bg-slate-50 transition">
                      <td className="py-3.5 px-3 font-bold text-slate-900">
                        {b.farmer_name}
                      </td>
                      <td className="py-3.5 px-3 text-slate-600">{b.farmer_location}</td>
                      <td className="py-3.5 px-3 font-extrabold text-slate-900 font-mono">
                        {b.quantity?.toLocaleString()} kg
                      </td>
                      <td className="py-3.5 px-3 font-bold text-emerald-800 font-mono">
                        ₹{b.bid_price}/kg
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-1 font-bold text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          <span>{b.farmer_rating || 4.8}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-slate-600">{b.distance_km || 15} km</td>
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full font-black text-xs ${b.best_match_score >= 90 ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'}`}>
                            Score {b.best_match_score || 88}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className={`font-bold px-2 py-0.5 rounded text-[10px] border ${b.status === 'ACCEPTED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : b.status === 'REJECTED' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                          {b.status || 'ACCEPTED'}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        {/* Option in the consumer's hand to accept or reject */}
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            data-testid={`accept-bid-btn-${b.id}`}
                            onClick={() => handleBidDecision(b.id, 'accept')}
                            className={`px-2 py-1 rounded-lg font-bold text-[11px] transition flex items-center gap-1 ${b.status === 'ACCEPTED' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700'}`}
                            title="Accept this farmer's contribution"
                          >
                            <ThumbsUp className="w-3 h-3" />
                            <span>Accept</span>
                          </button>
                          <button
                            type="button"
                            data-testid={`reject-bid-btn-${b.id}`}
                            onClick={() => handleBidDecision(b.id, 'reject')}
                            className={`px-2 py-1 rounded-lg font-bold text-[11px] transition flex items-center gap-1 ${b.status === 'REJECTED' ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-red-50 hover:text-red-700'}`}
                            title="Reject this farmer's contribution"
                          >
                            <ThumbsDown className="w-3 h-3" />
                            <span>Reject</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: AI ASSISTANT DIRECT PROS & CONS */}
        {activeTab === 'profitability' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 lg:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <span>AI Assistant: Direct Pros & Cons for Contributing</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Comprehensive algorithmic evaluation for farmer supplying {order.crop_name} to {order.delivery_location}
                </p>
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-300 w-fit">
                <span>🟢 {aiProf.recommendation || 'HIGHLY RECOMMENDED'}</span>
              </div>
            </div>

            {/* Direct PROS & CONS Box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* PROS */}
              <div className="p-5 bg-emerald-50/80 rounded-2xl border border-emerald-200 space-y-3">
                <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs">✓</span>
                  <span>AI Pros (Reasons to Participate)</span>
                </div>
                <ul className="space-y-2 text-xs text-emerald-950">
                  {(aiProf.pros || [
                    "Offered target rate ₹30/kg is higher than APMC spot mandi benchmark (₹29/kg).",
                    "Favorable short haul distance limits freight depletion to under 12%.",
                    "Guaranteed bulk volume clearance avoids multiple local retail trips.",
                    "Eligible for combined NH66 truckload pickup with neighbor farmers."
                  ]).map((pro, i) => (
                    <li key={i} className="flex items-start gap-2 bg-white/80 p-2.5 rounded-xl border border-emerald-100">
                      <span className="text-emerald-700 font-bold">•</span>
                      <span>{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CONS */}
              <div className="p-5 bg-amber-50/80 rounded-2xl border border-amber-200 space-y-3">
                <div className="flex items-center gap-2 text-amber-950 font-bold text-sm">
                  <span className="w-6 h-6 rounded-full bg-amber-600 text-white flex items-center justify-center text-xs">!</span>
                  <span>AI Cons & Watchpoints</span>
                </div>
                <ul className="space-y-2 text-xs text-amber-950">
                  {(aiProf.cons && aiProf.cons.length > 0 ? aiProf.cons : [
                    "Delivery date is fixed; delayed harvest will incur late penalties.",
                    "Aerated 50kg mesh sack packaging cost (~₹0.35/kg) must be borne by farmer.",
                    "Requires strict Grade A quality sorting at the pickup yard."
                  ]).map((con, i) => (
                    <li key={i} className="flex items-start gap-2 bg-white/80 p-2.5 rounded-xl border border-amber-100">
                      <span className="text-amber-700 font-bold">•</span>
                      <span>{con}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Financial Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Gross Revenue</span>
                <span className="font-extrabold text-xl text-slate-900">₹{aiProf.gross_revenue?.toLocaleString() || '45,000'}</span>
                <span className="text-[10px] text-slate-500 block mt-1">1,500 kg × ₹30/kg</span>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Estimated Transport</span>
                <span className="font-extrabold text-xl text-amber-700">₹{aiProf.transport_cost?.toLocaleString() || '1,120'}</span>
                <span className="text-[10px] text-slate-500 block mt-1">Shared route reduction</span>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Packaging & Handling</span>
                <span className="font-extrabold text-xl text-slate-700">₹{aiProf.other_costs?.toLocaleString() || '525'}</span>
                <span className="text-[10px] text-slate-500 block mt-1">Standard mesh sacks</span>
              </div>
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200">
                <span className="text-[10px] uppercase font-bold text-emerald-800 block">Estimated Net Earning</span>
                <span className="font-extrabold text-2xl text-[#134E3A]">₹{aiProf.net_earning?.toLocaleString() || '43,355'}</span>
                <span className="text-[10px] text-emerald-700 font-bold block mt-1">{aiProf.profit_margin_pct || 96.3}% Net Margin</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SHARED LOGISTICS ROUTE & NEAREST TRAVEL OPTIONS TO CUT COST */}
        {activeTab === 'logistics' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 lg:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-emerald-700" />
                  <span>AI Shared Route & Nearest Travel Optimization</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Consolidating participating farmers into the shortest multi-stop pickup loop to cut freight overheads
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-3 py-1 rounded-full">
                  Cost Savings: ₹{logistics.savings_amount || 1800} Saved by Sharing!
                </span>
              </div>
            </div>

            {/* Vehicle & Payload Bar */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-slate-900">{logistics.vehicle_type || '10-Ton Multi-Axle Eicher Truck'}</span>
                  <span className="text-slate-500 block text-[11px]">Consolidated Agricultural Freight</span>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-slate-900">
                    {order.fulfilled_qty || 3500} / 10,000 kg
                  </span>
                  <span className="text-[10px] text-slate-500 block">Payload Capacity</span>
                </div>
              </div>

              <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-600 h-full transition-all duration-500"
                  style={{ width: `${Math.min(((order.fulfilled_qty || 3500) / 10000) * 100, 100)}%` }}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Unoptimized Separate Trips</span>
                  <span className="font-bold text-slate-700 line-through">{logistics.total_unoptimized_distance_km || 68} km</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">AI Nearest Travel Loop</span>
                  <span className="font-extrabold text-emerald-700">{logistics.total_optimized_distance_km || 42} km</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Pooled Freight Cost</span>
                  <span className="font-bold text-slate-900">₹{logistics.estimated_freight_cost || 3600}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Status</span>
                  <span className="font-bold text-emerald-700">PICKUP SCHEDULED</span>
                </div>
              </div>
            </div>

            {/* Sequential Pickup Stops */}
            <div className="space-y-4">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">
                Nearest Travel Options & Combined Route Sequence
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative">
                {/* Node 1: Kundapura */}
                <div className="p-4 bg-white rounded-2xl border-2 border-emerald-600 shadow-sm space-y-2 relative">
                  <div className="flex justify-between items-center text-xs">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">
                      1
                    </span>
                    <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded">
                      Nearest Stop 1
                    </span>
                  </div>
                  <h5 className="font-bold text-sm text-slate-900">Kundapura (Koteshwara Yard)</h5>
                  <div className="text-xs text-slate-600">Farmer: Suresh Gowda</div>
                  <div className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 p-1.5 rounded">
                    Collect: 2,000 kg Onion
                  </div>
                  <div className="text-[10px] text-slate-400">Transit to next stop: 30 km</div>
                </div>

                {/* Node 2: Udupi */}
                <div className="p-4 bg-white rounded-2xl border-2 border-emerald-600 shadow-sm space-y-2 relative">
                  <div className="flex justify-between items-center text-xs">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">
                      2
                    </span>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                      Nearest Stop 2
                    </span>
                  </div>
                  <h5 className="font-bold text-sm text-slate-900">Udupi (Brahmavar Yard)</h5>
                  <div className="text-xs text-slate-600">Farmer: Ramesh Poojary</div>
                  <div className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 p-1.5 rounded">
                    Collect: 1,500 kg Onion
                  </div>
                  <div className="text-[10px] text-slate-400">Transit to final delivery: 8 km</div>
                </div>

                {/* Node 3: Manipal Destination */}
                <div className="p-4 bg-white rounded-2xl border-2 border-amber-500 shadow-sm space-y-2 relative">
                  <div className="flex justify-between items-center text-xs">
                    <span className="w-6 h-6 rounded-full bg-amber-500 text-slate-950 font-bold flex items-center justify-center text-xs">
                      3
                    </span>
                    <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded">
                      Delivery Destination
                    </span>
                  </div>
                  <h5 className="font-bold text-sm text-slate-900">Manipal Wholesale Receiving Hub</h5>
                  <div className="text-xs text-slate-600">Buyer: Priya Kamath (Manipal Fresh)</div>
                  <div className="text-xs font-mono font-bold text-amber-900 bg-amber-50 p-1.5 rounded">
                    Unload Complete 3,500+ kg
                  </div>
                  <div className="text-[10px] text-slate-400">Consolidated receiving gate</div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 4: FINALIZED FARMERS DETAILS & MUTUAL BUYER CONTACT */}
        {activeTab === 'chat' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  Finalized Farmer & Buyer Contact Details
                </h3>
                <p className="text-xs text-slate-500">
                  Shared directly among participating farmers and the buyer once contributions are approved
                </p>
              </div>
              <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-3 py-1 rounded-full w-fit">
                Mutual Collaboration Portal
              </span>
            </div>

            {/* Buyer Contact Card */}
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-amber-950 uppercase tracking-wider text-[10px] block">
                  Wholesale Buyer Contact & Consolidated Billing
                </span>
                <button
                  type="button"
                  data-testid="fpo-invoice-tab-btn"
                  onClick={handleDownloadFpoInvoice}
                  disabled={downloadingInvoice}
                  className="px-3 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded-lg font-bold text-[11px] shadow-sm flex items-center gap-1 transition"
                >
                  <FileText className="w-3 h-3" />
                  <span>Download FPO Tax Invoice</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <span className="text-slate-500 block text-[10px]">Buyer Name:</span>
                  <b className="text-slate-900">{order.buyer_name}</b>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Destination Hub:</span>
                  <b className="text-slate-900">{order.delivery_location}</b>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Direct Helpline:</span>
                  <b className="text-emerald-800 flex items-center gap-1">
                    <Phone className="w-3 h-3" /> +91 99001 23456
                  </b>
                </div>
              </div>
            </div>

            {/* Finalized Farmers Contact Cards */}
            <div className="space-y-3">
              <span className="font-extrabold text-slate-800 text-xs uppercase tracking-wider block">
                Approved Contributing Farmers (Shared Details)
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {order.bids?.filter(b => b.status === 'ACCEPTED').map((b, i) => (
                  <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-900">{b.farmer_name}</span>
                      <span className="font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                        {b.quantity} kg
                      </span>
                    </div>
                    <div className="text-slate-600 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-500" />
                      <span>{b.pickup_address || `${b.farmer_location} Agricultural Yard`}</span>
                    </div>
                    <div className="text-slate-600 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Direct Farmer Mobile: +91 94812 34567</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Group Message Thread */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <h4 className="font-bold text-xs text-slate-900">
                Shared Group Discussion & Pickup Coordination
              </h4>
              <div className="space-y-2.5 max-h-64 overflow-y-auto p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                {messages.length === 0 ? (
                  <div className="text-center py-6 text-slate-400">
                    No coordination messages yet. Say hello to participating farmers!
                  </div>
                ) : (
                  messages.map((m, i) => (
                    <div key={i} className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{m.sender_name}</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-slate-700">{m.text}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Input */}
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input
                  type="text"
                  data-testid="collaboration-chat-input"
                  required
                  value={newMsg}
                  onChange={(e) => setNewMsg(e.target.value)}
                  placeholder="Message participating farmers & buyer regarding pickup timing, bagging, etc..."
                  className="flex-1 px-4 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
                <button
                  type="submit"
                  data-testid="send-chat-msg-btn"
                  disabled={sendingMsg}
                  className="px-4 py-2.5 bg-[#134E3A] hover:bg-[#0E3B2C] text-white rounded-xl text-xs font-bold shadow flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
