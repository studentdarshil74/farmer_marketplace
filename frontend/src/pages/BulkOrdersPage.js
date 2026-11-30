import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Layers, 
  MapPin, 
  Calendar, 
  Scale, 
  Sparkles, 
  Users, 
  ArrowRight, 
  Plus, 
  CheckCircle2, 
  Clock, 
  ShieldCheck,
  Sprout
} from 'lucide-react';
import { toast } from 'sonner';

export default function BulkOrdersPage() {
  const { userLocation, API, user } = useAuth();
  const [bulkOrders, setBulkOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New bulk order form
  const [cropName, setCropName] = useState('Onion');
  const [category, setCategory] = useState('Vegetables');
  const [requiredQty, setRequiredQty] = useState(5000);
  const [targetPrice, setTargetPrice] = useState(30);
  const [deliveryDate, setDeliveryDate] = useState('2026-03-01');
  const [deliveryLocation, setDeliveryLocation] = useState('Manipal');
  const [qualityGrade, setQualityGrade] = useState('Grade A');
  const [additionalRequirements, setAdditionalRequirements] = useState('Double-skinned cured crop in 50kg aerated mesh sacks.');
  const [submitting, setSubmitting] = useState(false);

  const fetchBulkOrders = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/bulk-orders`);
      setBulkOrders(res.data);
    } catch (e) {
      toast.error('Failed to load bulk requirements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBulkOrders();
  }, []);

  const handleCreateBulkOrder = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.info('Please log in with quick demo login to post a requirement');
      return;
    }
    setSubmitting(true);
    try {
      await axios.post(`${API}/bulk-orders`, {
        crop_name: cropName,
        category,
        required_qty: parseFloat(requiredQty),
        target_price_per_kg: parseFloat(targetPrice),
        delivery_date: deliveryDate,
        delivery_location: deliveryLocation,
        quality_grade: qualityGrade,
        additional_requirements: additionalRequirements
      });
      toast.success(`Bulk requirement posted! Nearby farmers notified.`);
      setShowCreateModal(false);
      fetchBulkOrders();
    } catch (err) {
      toast.error('Failed to post bulk requirement');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-8 px-4 sm:px-6 lg:px-8 text-[#1A2E26]">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Banner with Collective Supply Explanation */}
        <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-[#134E3A] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="max-w-3xl space-y-3 relative z-10">
            <div className="inline-flex items-center gap-1.5 bg-amber-400/20 text-amber-300 text-xs px-3 py-1 rounded-full font-bold border border-amber-400/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Collective Farmer Aggregation Engine</span>
            </div>
            <h1 data-testid="bulk-page-heading" className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Institutional Bulk Order Marketplace
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              Wholesale buyers post multi-ton requirements (5,000–20,000 kg). Local farmers pool their partial harvests together. AI evaluates each bid with a comprehensive Best Match Score and integrates accepted consignments into a single shared logistics route.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {user?.role !== 'farmer' ? (
                <button
                  data-testid="post-bulk-requirement-btn"
                  onClick={() => setShowCreateModal(true)}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm shadow transition flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Post Bulk Requirement</span>
                </button>
              ) : (
                <div className="bg-emerald-800/90 border border-emerald-500/60 px-4 py-2.5 rounded-xl text-xs font-semibold text-emerald-100 flex items-center gap-2 shadow">
                  <Sprout className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <span><b>Farmer Contribution Mode:</b> Review bulk purchase requirements below and submit your supply bids.</span>
                </div>
              )}
              <Link
                to="/bulk-orders/B1024"
                className="bg-emerald-800/80 hover:bg-emerald-700 text-white font-semibold px-4 py-2.5 rounded-xl border border-emerald-600 text-xs sm:text-sm transition flex items-center gap-2"
              >
                <Layers className="w-4 h-4 text-amber-400" />
                <span>View Showcase Order #B1024 (5,000 kg Onion)</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Requirements Grid */}
        <div className="flex items-center justify-between pt-2">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            Active Bulk Requirements in South India ({bulkOrders.length})
          </h2>
          <span className="text-xs text-slate-500">Live pooling active</span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400 animate-pulse">
            Fetching active bulk requirements and collective bid pools...
          </div>
        ) : bulkOrders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
            No bulk orders currently open. Post one above!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bulkOrders.map((bo) => (
              <div
                key={bo.id}
                data-testid={`bulk-order-card-${bo.order_number || bo.id}`}
                className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4"
              >
                {/* Header */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      #{bo.order_number}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${bo.status === 'FULLY_FULFILLED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {bo.status === 'FULLY_FULFILLED' ? '✓ FULLY FULFILLED' : '• OPEN FOR BIDS'}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-lg text-slate-900 flex items-center justify-between">
                    <span>{bo.crop_name}</span>
                    <span className="text-emerald-700 text-base font-bold">₹{bo.target_price_per_kg}/kg</span>
                  </h3>
                  <div className="text-xs text-slate-500">Buyer: <b>{bo.buyer_name}</b></div>
                </div>

                {/* Specs */}
                <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Required Qty</span>
                    <span className="font-extrabold text-slate-800">{bo.required_qty?.toLocaleString()} kg</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Destination</span>
                    <span className="font-bold text-slate-800 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-amber-500" />
                      {bo.delivery_location}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Delivery By</span>
                    <span className="font-bold text-slate-800">{bo.delivery_date}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Quality Grade</span>
                    <span className="font-bold text-emerald-700">{bo.quality_grade}</span>
                  </div>
                </div>

                {/* Fulfillment Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Collective Fulfillment:</span>
                    <span className="font-bold text-emerald-800 font-mono">
                      {bo.fulfilled_qty?.toLocaleString()} / {bo.required_qty?.toLocaleString()} kg ({bo.fulfillment_pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${bo.fulfillment_pct >= 100 ? 'bg-emerald-600' : 'bg-amber-500'}`}
                      style={{ width: `${Math.min(bo.fulfillment_pct, 100)}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-500 flex items-center justify-between">
                    <span>{bo.bids_count || 0} farmer bids pooled</span>
                    <span className="text-emerald-700 font-medium">Shared truck dispatch ready</span>
                  </div>
                </div>

                {/* Action button */}
                <Link
                  to={`/bulk-orders/${bo.order_number || bo.id}`}
                  data-testid={`view-bulk-order-${bo.order_number || bo.id}`}
                  className="w-full bg-[#134E3A] hover:bg-[#0E3B2C] text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow transition"
                >
                  <span>{user?.role === 'farmer' ? 'Contribute Produce / Bid' : 'View Collective Bids'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        )}

        {/* Modal to Post Bulk Requirement */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">Post Institutional Bulk Requirement</h3>
                  <p className="text-xs text-slate-500">Farmers in South India will be invited to contribute partial loads</p>
                </div>
                <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
              </div>

              <form onSubmit={handleCreateBulkOrder} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Crop Name</label>
                    <input
                      type="text"
                      data-testid="bulk-form-crop"
                      required
                      value={cropName}
                      onChange={(e) => setCropName(e.target.value)}
                      placeholder="e.g. Onion, Tomato, Potato"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white"
                    >
                      <option value="Vegetables">Vegetables</option>
                      <option value="Fruits">Fruits</option>
                      <option value="Grains">Grains</option>
                      <option value="Pulses">Pulses</option>
                      <option value="Spices">Spices</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Required Quantity (kg)</label>
                    <input
                      type="number"
                      data-testid="bulk-form-qty"
                      required
                      min={100}
                      value={requiredQty}
                      onChange={(e) => setRequiredQty(e.target.value)}
                      placeholder="5000"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Target Price (₹/kg)</label>
                    <input
                      type="number"
                      data-testid="bulk-form-price"
                      required
                      step="0.5"
                      value={targetPrice}
                      onChange={(e) => setTargetPrice(e.target.value)}
                      placeholder="30"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Delivery Location</label>
                    <select
                      data-testid="bulk-form-location"
                      value={deliveryLocation}
                      onChange={(e) => setDeliveryLocation(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white"
                    >
                      <option value="Manipal">Manipal (Commercial Hub)</option>
                      <option value="Udupi">Udupi</option>
                      <option value="Mangalore">Mangalore (Mandi Terminal)</option>
                      <option value="Kundapura">Kundapura</option>
                      <option value="Bangalore">Bangalore (Central Receiving)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Required Delivery Date</label>
                    <input
                      type="date"
                      required
                      data-testid="bulk-form-date"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Quality Grade & Packaging Specs</label>
                  <input
                    type="text"
                    value={qualityGrade}
                    onChange={(e) => setQualityGrade(e.target.value)}
                    placeholder="Grade A, sorted, minimum 50mm diameter"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Additional Requirements</label>
                  <textarea
                    rows={2}
                    value={additionalRequirements}
                    onChange={(e) => setAdditionalRequirements(e.target.value)}
                    placeholder="Aerated packaging, cold transit preference, etc."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    data-testid="submit-bulk-order-btn"
                    disabled={submitting}
                    className="flex-1 py-2.5 rounded-xl bg-[#134E3A] text-white text-xs font-bold shadow"
                  >
                    {submitting ? 'Posting...' : 'Post Bulk Requirement'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
