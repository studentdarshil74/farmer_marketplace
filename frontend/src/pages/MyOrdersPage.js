import OrderTransport from '../components/common/OrderTransport';
import LiveGpsTracker from '../components/common/LiveGpsTracker';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Package, 
  Clock, 
  CheckCircle2, 
  Truck, 
  Star, 
  FileText, 
  Download, 
  XCircle, 
  AlertTriangle,
  MapPin
} from 'lucide-react';

import { toast } from 'sonner';

export default function MyOrdersPage() {
  const { API, user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trackedId, setTrackedId] = useState(null);
  const [bulkShipments, setBulkShipments] = useState([]);
  const [bulkId, setBulkId] = useState('');
  useEffect(() => {
    let active = true;
    setBulkShipments([]);
    setBulkId('');
    const refresh = async () => {
      if (!user?.id) return;
      try {
        const { data } = await axios.get(`${API}/logistics/my-bulk-shipments`);
        if (active) setBulkShipments(data);
      } catch { /* Retry on the next refresh. */ }
    };
    refresh();
    const timer = setInterval(refresh, 10000);
    return () => { active = false; clearInterval(timer); };
  }, [API, user?.id]);
  const shipment = bulkShipments.find(row => row.id === bulkId) || bulkShipments[0];
  const [reviewModal, setReviewModal] = useState(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API}/orders/my-orders`);
      setOrders(res.data);
    } catch (e) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, [user?.id, API]);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await axios.patch(`${API}/orders/${orderId}/status?new_status=${newStatus}`);
      toast.success(`Order status advanced to ${newStatus}`);
      fetchOrders();
    } catch (e) {
      toast.error('Failed to update status');
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order? (Available within 10 minutes of ordering)')) return;
    setCancellingId(orderId);
    try {
      await axios.patch(`${API}/orders/${orderId}/cancel`);
      toast.success('Order cancelled successfully.');
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to cancel order');
    } finally {
      setCancellingId(null);
    }
  };

  const handleDownloadReceipt = async (order) => {
    setDownloadingId(order.id);
    try {
      const res = await axios.get(`${API}/orders/${order.id}/receipt`, {
        responseType: 'blob'
      });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Invoice-${order.order_number || 'KC'}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success(`Tax Invoice & Receipt downloaded for #${order.order_number}!`);
    } catch (err) {
      toast.error('Failed to download invoice PDF');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleOpenReview = (order, item) => {
    setReviewModal({ ...order, item, farmer_name: item.farmer_name || order.farmer_name });
    setRating(5);
    setReviewText('');
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewModal) return;
    setSubmittingReview(true);
    try {
      await axios.post(`${API}/reviews`, {
        order_id: reviewModal.id,
        farmer_id: reviewModal.item.farmer_id || reviewModal.farmer_id,
        product_id: reviewModal.item.product_id,
        rating: parseInt(rating),
        review_text: reviewText
      });
      toast.success('Thank you! Your verified farmer review has been recorded.');
      setReviewModal(null);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ORDER_PLACED':
        return <span className="bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full text-xs font-bold">1. Order Placed</span>;
      case 'FARMER_CONFIRMED':
        return <span className="bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full text-xs font-bold">2. Farmer Confirmed</span>;
      case 'PICKUP_SCHEDULED':
        return <span className="bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full text-xs font-bold">3. Pickup Scheduled</span>;
      case 'IN_TRANSIT':
        return <span className="bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1"><Truck className="w-3 h-3" /> 4. In Transit</span>;
      case 'DELIVERED':
        return <span className="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> 5. Delivered</span>;
      case 'CANCELLED':
        return <span className="bg-red-100 text-red-800 px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1"><XCircle className="w-3 h-3" /> Cancelled</span>;
      default:
        return <span className="bg-slate-100 text-slate-800 px-2.5 py-0.5 rounded-full text-xs font-bold">{status}</span>;
    }
  };

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-8 px-4 sm:px-6 lg:px-8 text-[#1A2E26]">
      <div className="max-w-5xl mx-auto space-y-6">
        
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div>
            <h1 data-testid="orders-page-title" className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {user?.role === 'farmer' ? 'Farmer Received Orders' : 'My Harvest Orders'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Complete lifecycle tracking, 10-minute order cancellation, tax invoices, and shipment status
            </p>
          </div>
          <Link to="/marketplace" className="text-xs font-bold text-emerald-800 hover:underline">
            + New Order
          </Link>
        </div>


        {shipment && <section className="space-y-2">
          <label className="font-semibold">My bulk shipments
            <select value={shipment.id} className="ml-2 rounded border p-1" onChange={e => setBulkId(e.target.value)}>
              {bulkShipments.map(row => <option key={row.id} value={row.id}>#{row.order_number} · {row.crop_name}</option>)}
            </select>
          </label>
          <LiveGpsTracker key={shipment.id} targetId={shipment.order_number} orderTitle={`Bulk order #${shipment.order_number} · ${shipment.crop_name}`} />
        </section>}
        {loading ? (
          <div className="py-12 text-center text-slate-400 animate-pulse">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
            <Package className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="font-bold text-slate-800">No orders placed yet</h3>
            <p className="text-xs text-slate-500">Browse fresh farm produce and place your first order directly with local farmers.</p>
            <Link to="/marketplace" className="inline-block px-4 py-2 bg-emerald-800 text-white rounded-xl text-xs font-bold">
              Explore Marketplace
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((ord) => (
              <div
                key={ord.id}
                data-testid={`order-card-${ord.id}`}
                className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4"
              >
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-slate-900 text-sm">
                      Order #{ord.order_number}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(ord.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* Cancellation Window Indicator (Within 10 Minutes) */}
                    {ord.can_cancel && (
                      <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-600" />
                        <span>Cancel within {Math.ceil(ord.seconds_remaining_to_cancel / 60)} min</span>
                      </span>
                    )}
                    {getStatusBadge(ord.status)}
                    <button type="button" className="ml-2 text-xs underline" onClick={() => setTrackedId(trackedId === ord.id ? null : ord.id)}>Track shipment</button>
                    {trackedId === ord.id && <OrderTransport order={ord} />}
                  </div>
                </div>

                {/* Items */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Harvest Items</span>
                    <div className="space-y-1">
                      {ord.items?.map((it, i) => (
                        <div key={i} className="flex justify-between text-slate-700">
                          <span>{it.name} ({it.quantity} kg)</span>
                          <span className="font-bold">₹{it.subtotal}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      {user?.role === 'farmer' ? 'Buyer & Destination' : 'Farmer & Dispatch'}
                    </span>
                    <div className="text-slate-700 space-y-0.5">
                      <div className="font-semibold text-slate-900">
                        {user?.role === 'farmer' ? ord.consumer_name : ord.farmer_name}
                      </div>
                      <div className="text-[11px] text-slate-500">{ord.delivery_address}</div>
                      <div className="font-bold text-emerald-800 pt-1">
                        Total Amount: ₹{ord.total_amount} (Includes GST & Freight)
                      </div>
                    </div>
                  </div>
                </div>

                {/* Progress Bar / Lifecycle */}
                <div className="pt-2">
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                    <div className={`h-full ${ord.status !== 'CANCELLED' ? 'bg-emerald-600' : 'bg-red-400'}`} style={{
                      width: ord.status === 'ORDER_PLACED' ? '20%' :
                             ord.status === 'FARMER_CONFIRMED' ? '40%' :
                             ord.status === 'PICKUP_SCHEDULED' ? '60%' :
                             ord.status === 'IN_TRANSIT' ? '80%' :
                             ord.status === 'DELIVERED' ? '100%' : '10%'
                    }}></div>
                  </div>
                </div>

                {/* Action Buttons: Download Tax Receipt, 10-Min Cancel, and Status Simulator */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                  
                  {/* Status advance buttons for demo convenience */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] text-slate-400">Advance status:</span>
                    {ord.status === 'ORDER_PLACED' && (
                      <button
                        data-testid={`advance-status-confirmed-${ord.id}`}
                        onClick={() => handleUpdateStatus(ord.id, 'FARMER_CONFIRMED')}
                        className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg font-bold border border-blue-200"
                      >
                        Farmer Confirm
                      </button>
                    )}
                    {ord.status === 'FARMER_CONFIRMED' && (
                      <button
                        data-testid={`advance-status-pickup-${ord.id}`}
                        onClick={() => handleUpdateStatus(ord.id, 'PICKUP_SCHEDULED')}
                        className="px-2.5 py-1 bg-purple-50 text-purple-700 rounded-lg font-bold border border-purple-200"
                      >
                        Schedule Pickup
                      </button>
                    )}
                    {ord.status === 'PICKUP_SCHEDULED' && (
                      <button
                        data-testid={`advance-status-transit-${ord.id}`}
                        onClick={() => handleUpdateStatus(ord.id, 'IN_TRANSIT')}
                        className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg font-bold border border-indigo-200"
                      >
                        Dispatch / In Transit
                      </button>
                    )}
                    {ord.status === 'IN_TRANSIT' && (
                      <button
                        data-testid={`advance-status-delivered-${ord.id}`}
                        onClick={() => handleUpdateStatus(ord.id, 'DELIVERED')}
                        className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg font-bold shadow"
                      >
                        Mark Delivered
                      </button>
                    )}
                  </div>

                  {/* Right Actions: Cancel Button, Download Receipt, and Review */}
                  <div className="flex items-center gap-2">
                    
                    {/* 10-Minute Order Cancellation Button */}
                    {ord.can_cancel && (
                      <button
                        type="button"
                        data-testid={`cancel-order-btn-${ord.id}`}
                        disabled={cancellingId === ord.id}
                        onClick={() => handleCancelOrder(ord.id)}
                        className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl font-bold flex items-center gap-1 transition"
                      >
                        <XCircle className="w-3.5 h-3.5 text-red-600" />
                        <span>{cancellingId === ord.id ? 'Cancelling...' : 'Cancel Order (10 min)'}</span>
                      </button>
                    )}

                    {/* Download Tax Receipt PDF Button */}
                    <button
                      type="button"
                      data-testid={`download-receipt-btn-${ord.id}`}
                      disabled={downloadingId === ord.id}
                      onClick={() => handleDownloadReceipt(ord)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-xl font-bold flex items-center gap-1 transition"
                      title="Download GST Tax Invoice & Commercial Receipt"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-700" />
                      <span>{downloadingId === ord.id ? 'Generating...' : 'Download Receipt (GST)'}</span>
                    </button>

                    {/* Review Button for Delivered Orders */}
                    {user?.role !== 'farmer' && ord.status === 'DELIVERED' && ord.items?.map(item => (
                      <button
                        key={item.product_id}
                        data-testid={`rate-farmer-button-${ord.id}`}
                        onClick={() => handleOpenReview(ord, item)}
                        className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-bold flex items-center gap-1 transition"
                      >
                        <Star className="w-3.5 h-3.5 fill-slate-950" />
                        <span>Review {item.name}</span>
                      </button>
                    ))}
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}

        {/* Review Modal */}
        {reviewModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <h3 className="font-bold text-slate-900 text-base">Rate Farmer {reviewModal.farmer_name}</h3>
                <button onClick={() => setReviewModal(null)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
              </div>

              <form onSubmit={handleSubmitReview} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Rating (1 to 5 Stars)</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRating(s)}
                        className={`p-2 rounded-xl border flex items-center justify-center ${rating >= s ? 'bg-amber-50 border-amber-300 text-amber-500' : 'bg-slate-50 border-slate-200 text-slate-300'}`}
                      >
                        <Star className={`w-5 h-5 ${rating >= s ? 'fill-amber-400' : ''}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Your Review & Feedback</label>
                  <textarea
                    rows={3}
                    required
                    data-testid="review-text-input"
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="Tell us about the freshness, packaging, and farmer communication..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setReviewModal(null)}
                    className="flex-1 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    data-testid="submit-review-btn"
                    disabled={submittingReview}
                    className="flex-1 py-2 rounded-xl bg-emerald-800 text-white text-xs font-bold shadow"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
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
