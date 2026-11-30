import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Star, 
  MapPin, 
  ShieldCheck, 
  Calendar, 
  Clock, 
  ShoppingCart, 
  ArrowLeft, 
  CheckCircle2, 
  User, 
  PhoneCall, 
  Heart,
  TrendingUp,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { userLocation, API, user } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedQty, setSelectedQty] = useState(5);
  const [submittingOrder, setSubmittingOrder] = useState(false);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/products/${id}`, {
        params: { location: userLocation }
      });
      setProduct(res.data);
      if (res.data.min_order_qty) {
        setSelectedQty(res.data.min_order_qty);
      }
    } catch (err) {
      toast.error('Product not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProduct();
  }, [id, userLocation]);

  const handleAddToCart = async () => {
    if (!user) {
      toast.info('Please log in with quick demo login to add to cart');
      return;
    }
    try {
      await axios.post(`${API}/cart/add`, {
        product_id: product.id,
        quantity: parseFloat(selectedQty)
      });
      toast.success(`Added ${selectedQty} kg of ${product.name} to cart!`);
    } catch (e) {
      toast.error('Failed to add to cart');
    }
  };

  const handleBuyNow = async () => {
    if (!user) {
      toast.info('Please log in with quick demo login to checkout');
      return;
    }
    await handleAddToCart();
    navigate('/cart');
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-12 text-center text-slate-500 animate-pulse">
        Loading agricultural harvest specifications...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 bg-white rounded-2xl text-center space-y-3">
        <h3 className="font-bold text-slate-900">Product Not Found</h3>
        <Link to="/marketplace" className="inline-block px-4 py-2 bg-emerald-800 text-white rounded-xl text-xs font-bold">
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const farmer = product.farmer_profile || {};

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-8 px-4 sm:px-6 lg:px-8 text-[#1A2E26]">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/marketplace" className="hover:text-emerald-700 flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Marketplace
          </Link>
          <span>/</span>
          <span>{product.category}</span>
          <span>/</span>
          <span className="text-slate-900 font-semibold">{product.name}</span>
        </div>

        {/* Main Product Showcase Card */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Large Image */}
          <div className="lg:col-span-5 space-y-3">
            <div className="relative rounded-2xl overflow-hidden h-80 sm:h-96 bg-slate-100 border border-slate-200">
              <img
                src={product.image || "https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?crop=entropy&cs=srgb&fm=jpg&q=85"}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                <span className="bg-emerald-900/90 backdrop-blur-md text-emerald-100 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  {product.distance_km} km away from {userLocation}
                </span>
                {product.is_organic && (
                  <span className="bg-amber-500 text-slate-950 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase shadow">
                    Certified Organic Harvest
                  </span>
                )}
              </div>
            </div>

            {/* Farm Origin Badge */}
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200/60 flex items-center justify-between text-xs text-emerald-900">
              <span className="font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Single Farm Origin Verification
              </span>
              <span className="font-mono font-bold">{product.farm_location}</span>
            </div>
          </div>

          {/* Center Details */}
          <div className="lg:col-span-4 space-y-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                {product.category}
              </span>
              <h1 data-testid="product-details-title" className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
                {product.name}
              </h1>

              {/* Farmer quick rating */}
              <div className="flex items-center gap-2 mt-2 text-xs">
                <div className="flex items-center text-amber-500 font-bold">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span className="ml-1 text-slate-900">{product.farmer_rating || 4.8}</span>
                </div>
                <span className="text-slate-400">•</span>
                <span className="text-slate-600">{product.reviews?.length || 2} customer reviews</span>
                <span className="text-slate-400">•</span>
                <span className="text-emerald-700 font-semibold">{product.quality_grade || 'Grade A'}</span>
              </div>
            </div>

            {/* Pricing Section */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <div className="text-xs text-slate-500">Farm Gate Direct Price</div>
              <div className="flex items-baseline gap-2">
                <span data-testid="product-price-per-kg" className="text-3xl font-extrabold text-[#134E3A]">
                  ₹{product.price_per_kg}
                </span>
                <span className="text-sm text-slate-500">/ kg</span>
                <span className="text-xs bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full ml-auto">
                  18% Below Mandi Middlemen
                </span>
              </div>
              <div className="text-[11px] text-slate-500 pt-1">
                Available volume from plot: <b className="text-slate-800">{product.quantity} kg</b>
              </div>
            </div>

            {/* Description */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Harvest Description</h4>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Harvest & Quality Specs */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Harvest Date</span>
                <span className="font-bold text-slate-800">{product.harvest_date}</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Min Order Qty</span>
                <span className="font-bold text-slate-800">{product.min_order_qty} kg</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Quality Grade</span>
                <span className="font-bold text-emerald-700">{product.quality_grade || 'Grade A'}</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-200">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Availability</span>
                <span className="font-bold text-slate-800">{product.expected_availability_date || 'Immediate'}</span>
              </div>
            </div>
          </div>

          {/* Right Buy Action & Farmer Card */}
          <div className="lg:col-span-3 space-y-4">
            
            {/* Purchase Control Card */}
            {user?.role === 'farmer' ? (
              <div className="p-5 bg-white rounded-2xl border-2 border-emerald-900/10 shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Farmer Market Price View</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  You are viewing this listing at <b>₹{product.price_per_kg}/kg</b> with <b>{product.quantity} kg</b> available in {product.farm_location || 'Udupi'}. Farmers post harvest listings and contribute supply bids; retail cart purchasing is designated for consumers.
                </p>
                <div className="space-y-2 pt-2">
                  <Link
                    to="/farmer/dashboard"
                    className="w-full bg-[#134E3A] hover:bg-[#0E3B2C] text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow transition"
                  >
                    <span>Manage Your Crop Listings</span>
                  </Link>
                  <Link
                    to="/bulk-orders"
                    className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow transition"
                  >
                    <span>Contribute Bids to Bulk Orders</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="p-5 bg-[#FAF8F5] rounded-2xl border border-emerald-900/10 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Select Order Quantity (kg)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      data-testid="product-qty-input"
                      min={product.min_order_qty || 1}
                      max={product.quantity || 1000}
                      value={selectedQty}
                      onChange={(e) => setSelectedQty(Math.max(product.min_order_qty || 1, parseFloat(e.target.value) || 1))}
                      className="w-full px-3 py-2 text-sm font-bold bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    />
                    <span className="text-xs font-bold text-slate-600">kg</span>
                  </div>
                </div>

                {/* Subtotal Preview */}
                <div className="flex justify-between items-center text-xs py-2 border-t border-slate-200">
                  <span className="text-slate-600">Calculated Subtotal:</span>
                  <span className="font-extrabold text-base text-[#134E3A]">
                    ₹{Math.round(selectedQty * product.price_per_kg)}
                  </span>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    data-testid="product-add-to-cart-btn"
                    onClick={handleAddToCart}
                    className="w-full bg-[#134E3A] hover:bg-[#0E3B2C] text-white py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow transition"
                  >
                    <ShoppingCart className="w-4 h-4 text-amber-400" />
                    <span>Add to Cart</span>
                  </button>

                  <button
                    type="button"
                    data-testid="product-buy-now-btn"
                    onClick={handleBuyNow}
                    className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow transition"
                  >
                    <span>Buy Now (Instant Dispatch)</span>
                  </button>
                </div>

                <div className="text-[10px] text-slate-500 text-center flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Direct farmer payment protection escrow</span>
                </div>
              </div>
            )}

            {/* Farmer Profile Mini Card */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-800 text-white font-bold flex items-center justify-center text-sm overflow-hidden">
                  {farmer.avatar ? (
                    <img src={farmer.avatar} alt={farmer.name} className="w-full h-full object-cover" />
                  ) : (
                    <span>{product.farmer_name?.[0]}</span>
                  )}
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900">{product.farmer_name}</h4>
                  <span className="text-[10px] text-slate-500 block">{farmer.location || product.farmer_location}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-slate-100">
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase">Reliability Score</span>
                  <span className="font-bold text-emerald-700">{farmer.reliability_score || 96}%</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase">Completed Orders</span>
                  <span className="font-bold text-slate-800">{farmer.completed_orders_count || 42}</span>
                </div>
              </div>

              {farmer.fpo_name && (
                <div className="text-[10px] text-emerald-800 bg-emerald-50 px-2 py-1 rounded-md font-medium">
                  Affiliated: {farmer.fpo_name}
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Customer Reviews Section */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 lg:p-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-slate-900">
              Verified Farmer Reviews ({product.reviews?.length || 0})
            </h3>
            <span className="text-xs text-slate-500">Only verified buyers can review</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {product.reviews?.map((r, i) => (
              <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900">{r.consumer_name} ({r.consumer_location})</span>
                  <div className="flex items-center text-amber-500 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span className="ml-1">{r.rating}.0</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed italic">
                  "{r.review_text}"
                </p>
                <div className="text-[10px] text-slate-400">
                  Purchased: {r.crop || product.name} • {new Date(r.created_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
