import CurrentLocation from '../components/common/CurrentLocation';
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, Trash2, ArrowRight, ShieldCheck, MapPin, Truck, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export default function CartPage() {
  const { userLocation, API, user } = useAuth();
  const navigate = useNavigate();

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Direct Farmer Escrow / Cash on Delivery');
  const [submitting, setSubmitting] = useState(false);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/cart`);
      setCart(res.data);
      if (user?.delivery_address) {
        setDeliveryAddress(user.delivery_address);
      } else {
        setDeliveryAddress(userLocation || '');
      }
    } catch (e) {
      toast.error('Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  const handleRemove = async (productId) => {
    try {
      await axios.delete(`${API}/cart/item/${productId}`);
      toast.info('Item removed from cart');
      fetchCart();
    } catch (e) {
      toast.error('Failed to remove item');
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!cart?.items || cart.items.length === 0) {
      toast.error('Cart is empty');
      return;
    }
    setSubmitting(true);
    try {
      const res = await axios.post(`${API}/orders/checkout`, {
        delivery_address: deliveryAddress,
        payment_method: paymentMethod,
        notes: `Direct harvest dispatch for ${userLocation} delivery`
      });
      toast.success(`Order #${res.data.order_number} confirmed directly with farmer!`);
      navigate('/my-orders');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to complete checkout');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center text-slate-500">
        Loading cart items...
      </div>
    );
  }

  const items = cart?.items || [];

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-8 px-4 sm:px-6 lg:px-8 text-[#1A2E26]">
      <div className="max-w-6xl mx-auto space-y-6">
        
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div>
            <h1 data-testid="cart-page-title" className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Farm-to-Door Cart
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Purchasing directly from regional farmers in Coastal Karnataka
            </p>
          </div>
          <Link to="/marketplace" className="text-xs font-bold text-emerald-800 hover:underline">
            ← Continue Shopping
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 max-w-md mx-auto space-y-4">
            <ShoppingCart className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="font-bold text-slate-900 text-lg">Your harvest cart is empty</h3>
            <p className="text-xs text-slate-500">
              Explore freshly harvested vegetables, grains, and fruits from local farmers.
            </p>
            <Link
              to="/marketplace"
              className="inline-block px-5 py-2.5 bg-[#134E3A] text-white rounded-xl text-xs font-bold shadow"
            >
              Browse Marketplace
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Cart Items List */}
            <div className="lg:col-span-7 space-y-4">
              {items.map((it) => (
                <div
                  key={it.product_id}
                  data-testid={`cart-item-${it.product_id}`}
                  className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={it.image || "https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?crop=entropy&cs=srgb&fm=jpg&q=85"}
                      alt={it.name}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200"
                    />
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{it.name}</h4>
                      <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                        <span>Farmer: <b>{it.farmer_name}</b></span>
                        <span>•</span>
                        <span className="text-emerald-700">{it.farmer_location}</span>
                      </div>
                      <div className="text-xs text-slate-600 mt-1">
                        Quantity: <b className="text-slate-900">{it.quantity} kg</b> × ₹{it.price_per_kg}/kg
                      </div>
                    </div>
                  </div>

                  <div className="text-right space-y-2">
                    <div className="text-base font-extrabold text-[#134E3A]">
                      ₹{it.item_total}
                    </div>
                    <button
                      type="button"
                      data-testid={`cart-remove-item-${it.product_id}`}
                      onClick={() => handleRemove(it.product_id)}
                      className="text-xs text-red-600 hover:text-red-800 p-1 rounded transition"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                <Truck className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                <span>
                  <b>Direct Farm Dispatch:</b> Consignments are packed directly in farm yards to preserve crispness and prevent bruising.
                </span>
              </div>
            </div>

            {/* Delivery & Checkout Box */}
            <div className="lg:col-span-5">
              <form onSubmit={handleCheckout} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-base text-slate-900 pb-2 border-b border-slate-100">
                  Order Summary & Delivery
                </h3>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Delivery Address ({userLocation})
                  </label>
                  <CurrentLocation onSelect={setDeliveryAddress} />
                  <textarea
                    rows={2}
                    data-testid="checkout-delivery-address-input"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-slate-50 font-medium"
                  >
                    <option value="Direct Farmer Escrow / Cash on Delivery">
                      Direct Escrow on Delivery (Inspection Guaranteed)
                    </option>
                    <option value="UPI / Instant Bank Transfer">
                      UPI / Instant Direct-to-Farmer Bank Transfer
                    </option>
                  </select>
                </div>

                {/* Price Breakdown */}
                <div className="space-y-1.5 pt-3 border-t border-slate-100 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Produce Subtotal:</span>
                    <span>₹{cart.subtotal}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Farm Logistics / Handling:</span>
                    <span>₹{cart.estimated_delivery_fee}</span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-2 border-t border-slate-100">
                    <span>Total Amount:</span>
                    <span data-testid="cart-total-amount" className="text-[#134E3A] text-lg">
                      ₹{cart.total}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  data-testid="cart-place-order-button"
                  disabled={submitting}
                  className="w-full bg-[#134E3A] hover:bg-[#0E3B2C] text-white py-3 rounded-xl font-bold text-sm shadow transition flex items-center justify-center gap-2"
                >
                  <span>{submitting ? 'Placing Order...' : 'Confirm Farm Order'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-[11px] text-slate-500 text-center flex items-center justify-center gap-1 pt-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>100% Guaranteed Payout directly to Farmer</span>
                </div>
              </form>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
