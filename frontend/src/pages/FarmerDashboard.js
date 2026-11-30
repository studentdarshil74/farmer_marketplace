import CurrentLocation from '../components/common/CurrentLocation';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Sprout, 
  TrendingUp, 
  Package, 
  Layers, 
  Plus, 
  Sparkles, 
  Truck, 
  DollarSign, 
  Clock, 
  Edit3, 
  Trash2, 
  Eye, 
  PauseCircle,
  PlayCircle,
  CheckCircle2
} from 'lucide-react';
import { toast } from 'sonner';

export default function FarmerDashboard() {
  const { API, user } = useAuth();
  
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [marketIntel, setMarketIntel] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'products', 'orders', 'sales'

  // Product Create/Edit Modal state
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState('Vegetables');
  const [pImage, setPImage] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pQty, setPQty] = useState(1000);
  const [pPrice, setPPrice] = useState(30);
  const [pMinOrder, setPMinOrder] = useState(5);
  const [pGrade, setPGrade] = useState('Grade A');
  const [pHarvestDate, setPHarvestDate] = useState('2026-02-14');
  const [pFarmLoc, setPFarmLoc] = useState('Brahmavar, Udupi');
  const [pOrganic, setPOrganic] = useState(true);
  const [savingProduct, setSavingProduct] = useState(false);

  const fetchFarmerData = async () => {
    setLoading(true);
    try {
      const [pRes, oRes, mRes] = await Promise.all([
        axios.get(`${API}/farmer/my-products`),
        axios.get(`${API}/orders/my-orders`),
        axios.get(`${API}/ai/market-intelligence`)
      ]);
      setProducts(pRes.data);
      setOrders(oRes.data);
      setMarketIntel(mRes.data);
    } catch (e) {
      toast.error('Failed to load farmer dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFarmerData();
  }, [user]);

  const handleOpenCreateProduct = () => {
    setEditingProduct(null);
    setPName('');
    setPCategory('Vegetables');
    setPImage('https://images.unsplash.com/photo-1592924357228-91a4daadcfea?crop=entropy&cs=srgb&fm=jpg&q=85');
    setPDesc('Harvested fresh from organic coastal soil, pesticide free.');
    setPQty(1000);
    setPPrice(32);
    setPMinOrder(5);
    setPGrade('Grade A');
    setPHarvestDate('2026-02-14');
    setPFarmLoc(user?.farm_location || user?.location || 'Udupi');
    setPOrganic(true);
    setShowProductModal(true);
  };

  const handleOpenEditProduct = (p) => {
    setEditingProduct(p);
    setPName(p.name);
    setPCategory(p.category);
    setPImage(p.image || '');
    setPDesc(p.description);
    setPQty(p.quantity);
    setPPrice(p.price_per_kg);
    setPMinOrder(p.min_order_qty);
    setPGrade(p.quality_grade);
    setPHarvestDate(p.harvest_date);
    setPFarmLoc(p.farm_location);
    setPOrganic(p.is_organic);
    setShowProductModal(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const payload = {
        name: pName,
        category: pCategory,
        image: pImage,
        description: pDesc,
        quantity: parseFloat(pQty),
        price_per_kg: parseFloat(pPrice),
        min_order_qty: parseFloat(pMinOrder),
        quality_grade: pGrade,
        harvest_date: pHarvestDate,
        farm_location: pFarmLoc,
        is_organic: pOrganic
      };

      if (editingProduct) {
        await axios.put(`${API}/farmer/products/${editingProduct.id}`, payload);
        toast.success('Product listing updated successfully!');
      } else {
        await axios.post(`${API}/farmer/products`, payload);
        toast.success('New crop harvest listed on marketplace!');
      }
      setShowProductModal(false);
      fetchFarmerData();
    } catch (err) {
      toast.error('Failed to save product');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleTogglePause = async (productId) => {
    try {
      await axios.patch(`${API}/farmer/products/${productId}/status?action=toggle_pause`);
      toast.info('Listing status changed');
      fetchFarmerData();
    } catch (e) {
      toast.error('Failed to update listing');
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await axios.delete(`${API}/farmer/products/${productId}`);
      toast.info('Listing removed');
      fetchFarmerData();
    } catch (e) {
      toast.error('Failed to delete listing');
    }
  };

  // Calculations
  const activeListings = products.filter(p => !p.is_sold && !p.is_paused);
  const totalProduceKg = products.reduce((sum, p) => sum + (p.quantity || 0), 0);
  const totalSalesRevenue = orders.reduce((sum, o) => sum + (o.total_amount || 0), 0);

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-8 px-4 sm:px-6 lg:px-8 text-[#1A2E26]">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Farmer Header Profile Banner */}
        <div className="bg-gradient-to-r from-emerald-950 via-[#134E3A] to-emerald-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500 text-slate-950 font-extrabold flex items-center justify-center text-xl shadow-lg border-2 border-amber-300">
              <Sprout className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 data-testid="farmer-dashboard-title" className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {user?.name || 'Ramesh Poojary'}
                </h1>
                <span className="text-[10px] bg-emerald-800 text-emerald-300 font-mono px-2 py-0.5 rounded-full uppercase">
                  Verified Farmer
                </span>
              </div>
              <p className="text-xs text-emerald-200/90 mt-1">
                Farm Origin: <b>{user?.farm_location || 'Brahmavar, Udupi'}</b> ({user?.farm_size || '4.5 Acres'}) • FPO: <b>{user?.fpo_name || 'Udupi Krishi Bandhu FPO'}</b>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              data-testid="farmer-add-product-btn"
              onClick={handleOpenCreateProduct}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm shadow flex items-center gap-2 transition"
            >
              <Plus className="w-4 h-4" />
              <span>List New Crop</span>
            </button>
            <Link
              to="/farmer/advisor"
              data-testid="farmer-advisor-btn"
              className="bg-emerald-800 hover:bg-emerald-700 text-white font-semibold px-4 py-2.5 rounded-xl text-xs sm:text-sm border border-emerald-600 transition flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>AI Advisor</span>
            </Link>
          </div>
        </div>

        {/* AI MARKET ALERT BANNER */}
        <div className="bg-amber-50 border border-amber-300/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-800 flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <span className="font-extrabold text-amber-950 uppercase tracking-wider block text-[11px]">
                ⚡ AI Market Intelligence Alert
              </span>
              <p className="text-slate-700 mt-0.5">
                "Tomato demand in Mangalore & Manipal expected to rise by <b>22%</b> over the next 30 days due to regional festival consumption."
              </p>
            </div>
          </div>
          <Link
            to="/bulk-orders"
            className="text-amber-900 font-bold hover:underline whitespace-nowrap self-end sm:self-center"
          >
            Browse Matching Bulk Orders →
          </Link>
        </div>

        {/* METRICS ROW (4 Cards) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Total Produce Volume</span>
            <div data-testid="metric-produce-qty" className="text-2xl font-extrabold text-[#134E3A]">
              {totalProduceKg.toLocaleString()} <span className="text-xs font-normal text-slate-500">kg</span>
            </div>
            <span className="text-[11px] text-slate-500 block">Across active farm plots</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Active Listings</span>
            <div data-testid="metric-active-listings" className="text-2xl font-extrabold text-slate-900">
              {activeListings.length}
            </div>
            <span className="text-[11px] text-emerald-700 block font-medium">Visible to South India buyers</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Pending Orders</span>
            <div data-testid="metric-pending-orders" className="text-2xl font-extrabold text-amber-600">
              {orders.filter(o => o.status !== 'DELIVERED').length}
            </div>
            <span className="text-[11px] text-slate-500 block">Awaiting transit / packing</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Marketplace Revenue</span>
            <div data-testid="metric-total-revenue" className="text-2xl font-extrabold text-[#134E3A]">
              ₹{totalSalesRevenue.toLocaleString()}
            </div>
            <span className="text-[11px] text-emerald-700 block font-medium">100% Direct Payout</span>
          </div>
        </div>

        {/* TAB NAVIGATION */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
          <button
            data-testid="tab-farmer-products"
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition ${activeTab === 'products' || activeTab === 'overview' ? 'bg-[#134E3A] text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            My Products & Listings ({products.length})
          </button>
          <button
            data-testid="tab-farmer-orders"
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition ${activeTab === 'orders' ? 'bg-[#134E3A] text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            Received Orders ({orders.length})
          </button>
          <Link
            to="/bulk-orders"
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
          >
            Available Bulk Orders (5,000kg) →
          </Link>
          <Link
            to="/farmer/logistics"
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
          >
            Shared Logistics Route →
          </Link>
        </div>

        {/* TAB CONTENT: PRODUCTS TABLE */}
        {(activeTab === 'products' || activeTab === 'overview') && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-900">Your Agricultural Harvest Listings</h3>
                <p className="text-xs text-slate-500">Manage pricing, edit stock quantities, or pause seasonal crops</p>
              </div>
              <button
                onClick={handleOpenCreateProduct}
                className="px-3 py-1.5 bg-emerald-800 text-white rounded-xl text-xs font-bold shadow"
              >
                + Add Crop
              </button>
            </div>

            {products.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-400">
                No crops listed yet. Click "List New Crop" above to begin.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 uppercase font-bold text-[10px]">
                      <th className="py-3 px-3">Crop / Produce</th>
                      <th className="py-3 px-3">Category</th>
                      <th className="py-3 px-3">Stock (kg)</th>
                      <th className="py-3 px-3">Price / kg</th>
                      <th className="py-3 px-3">Grade</th>
                      <th className="py-3 px-3">Harvest Date</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {products.map((p) => (
                      <tr key={p.id} data-testid={`farmer-product-row-${p.id}`} className="hover:bg-slate-50 transition">
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={p.image || "https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?crop=entropy&cs=srgb&fm=jpg&q=85"}
                              alt={p.name}
                              className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                            />
                            <div>
                              <div className="font-bold text-slate-900">{p.name}</div>
                              <span className="text-[10px] text-slate-400">{p.farm_location}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-slate-600">{p.category}</td>
                        <td className="py-3.5 px-3 font-extrabold text-slate-900 font-mono">
                          {p.quantity?.toLocaleString()} kg
                        </td>
                        <td className="py-3.5 px-3 font-bold text-[#134E3A] font-mono">
                          ₹{p.price_per_kg}/kg
                        </td>
                        <td className="py-3.5 px-3">
                          <span className="bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px]">
                            {p.quality_grade || 'Grade A'}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-slate-600">{p.harvest_date}</td>
                        <td className="py-3.5 px-3">
                          {p.is_paused ? (
                            <span className="bg-slate-100 text-slate-600 font-bold text-[10px] px-2 py-0.5 rounded">Paused</span>
                          ) : p.is_sold ? (
                            <span className="bg-red-50 text-red-700 font-bold text-[10px] px-2 py-0.5 rounded">Sold Out</span>
                          ) : (
                            <span className="bg-emerald-100 text-emerald-800 font-bold text-[10px] px-2 py-0.5 rounded">Active</span>
                          )}
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleTogglePause(p.id)}
                              title={p.is_paused ? 'Resume Listing' : 'Pause Listing'}
                              className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100"
                            >
                              {p.is_paused ? <PlayCircle className="w-4 h-4 text-emerald-600" /> : <PauseCircle className="w-4 h-4 text-amber-600" />}
                            </button>
                            <button
                              type="button"
                              data-testid={`edit-product-btn-${p.id}`}
                              onClick={() => handleOpenEditProduct(p)}
                              title="Edit"
                              className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100"
                            >
                              <Edit3 className="w-4 h-4 text-blue-600" />
                            </button>
                            <button
                              type="button"
                              data-testid={`delete-product-btn-${p.id}`}
                              onClick={() => handleDeleteProduct(p.id)}
                              title="Delete"
                              className="p-1.5 text-slate-500 hover:text-red-600 rounded-lg hover:bg-slate-100"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB CONTENT: RECEIVED ORDERS */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h3 className="font-bold text-base text-slate-900">Direct Consumer Orders Received</h3>
            {orders.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-400">
                No orders received yet. Once consumers buy your produce, they appear here.
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <div key={ord.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs flex justify-between items-center">
                    <div>
                      <div className="font-bold text-slate-900">Order #{ord.order_number}</div>
                      <div className="text-slate-500">Buyer: {ord.consumer_name} ({ord.consumer_location})</div>
                      <div className="text-slate-600 mt-1">
                        Items: {ord.items?.map(it => `${it.name} (${it.quantity}kg)`).join(', ')}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-extrabold text-base text-[#134E3A]">₹{ord.total_amount}</div>
                      <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded text-[10px]">
                        {ord.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CREATE / EDIT PRODUCT MODAL */}
        {showProductModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <h3 className="font-bold text-slate-900 text-base">
                  {editingProduct ? 'Edit Agricultural Listing' : 'List New Crop for Direct Sale'}
                </h3>
                <button onClick={() => setShowProductModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Product Name</label>
                  <input
                    type="text"
                    data-testid="listing-form-name"
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="e.g. Fresh Coastal Tomato (Grade A)"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                    <select
                      value={pCategory}
                      onChange={(e) => setPCategory(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white"
                    >
                      <option value="Vegetables">Vegetables</option>
                      <option value="Fruits">Fruits</option>
                      <option value="Grains">Grains</option>
                      <option value="Pulses">Pulses</option>
                      <option value="Spices">Spices</option>
                      <option value="Other agricultural products">Other agricultural products</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Quality Grade</label>
                    <input
                      type="text"
                      value={pGrade}
                      onChange={(e) => setPGrade(e.target.value)}
                      placeholder="Grade A+, Grade A, etc."
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Quantity (kg)</label>
                    <input
                      type="number"
                      data-testid="listing-form-qty"
                      required
                      min={1}
                      value={pQty}
                      onChange={(e) => setPQty(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Price (₹/kg)</label>
                    <input
                      type="number"
                      data-testid="listing-form-price"
                      required
                      step="0.5"
                      value={pPrice}
                      onChange={(e) => setPPrice(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Min Order (kg)</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={pMinOrder}
                      onChange={(e) => setPMinOrder(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Harvest Date</label>
                    <input
                      type="date"
                      required
                      value={pHarvestDate}
                      onChange={(e) => setPHarvestDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Farm Specific Location</label>
                    <CurrentLocation onSelect={setPFarmLoc} />
                  <input
                      type="text"
                      value={pFarmLoc}
                      onChange={(e) => setPFarmLoc(e.target.value)}
                      placeholder="Brahmavar, Udupi"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Product Image URL (Optional)</label>
                  <input
                    type="url"
                    value={pImage}
                    onChange={(e) => setPImage(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={pDesc}
                    onChange={(e) => setPDesc(e.target.value)}
                    placeholder="Crispness, skin thickness, soil type, pesticide-free details..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="organicCheck"
                    checked={pOrganic}
                    onChange={(e) => setPOrganic(e.target.checked)}
                    className="rounded text-emerald-800"
                  />
                  <label htmlFor="organicCheck" className="text-xs font-semibold text-slate-700">
                    Certified Organic Harvest (Pesticide Free)
                  </label>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowProductModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    data-testid="listing-form-submit-btn"
                    disabled={savingProduct}
                    className="flex-1 py-2.5 rounded-xl bg-[#134E3A] text-white text-xs font-bold shadow"
                  >
                    {savingProduct ? 'Saving...' : 'Save & Publish Listing'}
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
