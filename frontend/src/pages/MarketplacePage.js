import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Search, 
  MapPin, 
  Filter, 
  Star, 
  ShoppingCart, 
  Sparkles, 
  Sprout, 
  Check, 
  ArrowUpDown,
  Tag,
  Clock,
  ChevronRight
} from 'lucide-react';
import { toast } from 'sonner';

export default function MarketplacePage() {
  const { userLocation, updateLocation, API, user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [sortBy, setSortBy] = useState('distance');
  const [addingId, setAddingId] = useState(null);

  const categories = [
    'All',
    'Vegetables',
    'Fruits',
    'Grains',
    'Pulses',
    'Spices',
    'Other agricultural products'
  ];

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {
        location: userLocation,
        sort_by: sortBy
      };
      if (selectedCategory && selectedCategory !== 'All') {
        params.category = selectedCategory;
      }
      if (searchTerm) {
        params.search = searchTerm;
      }
      const res = await axios.get(`${API}/products`, { params });
      setProducts(res.data);
    } catch (err) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const urlQuery = searchParams.get('search') || '';
    if (urlQuery !== searchTerm) {
      setSearchTerm(urlQuery);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
  }, [userLocation, selectedCategory, sortBy, searchTerm]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchParams(searchTerm.trim() ? { search: searchTerm.trim() } : {});
    fetchProducts();
  };

  const handleAddToCart = async (product) => {
    if (!user) {
      toast.info('Please log in or click quick-demo login to add products to cart');
      return;
    }
    setAddingId(product.id);
    try {
      await axios.post(`${API}/cart/add`, {
        product_id: product.id,
        quantity: product.min_order_qty || 5
      });
      toast.success(`Added ${product.min_order_qty || 5}kg of ${product.name} to cart!`);
    } catch (err) {
      toast.error('Could not add to cart');
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-6 px-4 sm:px-6 lg:px-8 text-[#1A2E26]">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Amazon-Style Seasonal & AI Banner */}
        <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-amber-900 rounded-2xl p-5 sm:p-7 text-white shadow-md relative overflow-hidden">
          <div className="max-w-2xl relative z-10 space-y-2">
            <div className="inline-flex items-center gap-1.5 bg-amber-400/20 text-amber-300 text-xs px-2.5 py-0.5 rounded-full font-bold border border-amber-400/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Market Opportunity Alert</span>
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight">
              Fresh Tomato & Onion Harvests in Coastal Karnataka
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              Direct from Brahmavar & Kundapura fields. Prices benchmarked 18% below city retail mandis with harvest-to-door transit under 4 hours.
            </p>
            <div className="flex items-center gap-3 pt-2 text-xs">
              <span className="font-semibold text-amber-300">Active Location: {userLocation}</span>
              <span>•</span>
              <span className="text-emerald-200">Showing {products.length} farm-direct products</span>
            </div>
          </div>
        </div>

        {/* Farmer Mode Info Banner */}
        {user?.role === 'farmer' && (
          <div className="bg-emerald-900/90 border border-emerald-600 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-white text-xs shadow-sm">
            <div className="flex items-center gap-2.5">
              <Sprout className="w-5 h-5 text-amber-400 flex-shrink-0" />
              <span>
                <b>Farmer Mode Active:</b> You are reviewing live marketplace wholesale prices. Farmers list new produce and contribute bids rather than buying via retail cart.
              </span>
            </div>
            <Link
              to="/farmer/dashboard"
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-xl whitespace-nowrap transition shadow"
            >
              List New Crop
            </Link>
          </div>
        )}

        {/* Dedicated Marketplace Search Bar & Filters */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <form 
            onSubmit={handleSearchSubmit}
            data-testid="marketplace-search-form"
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                data-testid="marketplace-search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Type to search crop names, farmers, categories (e.g. Onion, Tomato, Ramesh, Rice)..."
                className="w-full pl-9 pr-4 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              data-testid="marketplace-search-btn"
              className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs sm:text-sm shadow transition"
            >
              Search
            </button>
            {searchTerm && (
              <button
                type="button"
                data-testid="marketplace-clear-search-btn"
                onClick={() => {
                  setSearchTerm('');
                  setSearchParams({});
                }}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-semibold"
              >
                Clear
              </button>
            )}
          </form>

          {/* Categories Horizontal Pills & Sorting */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  data-testid={`category-filter-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap transition ${selectedCategory === cat ? 'bg-[#134E3A] text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 self-end md:self-center">
              <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                <span>Sort by:</span>
              </span>
              <select
                data-testid="marketplace-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-1.5 font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              >
                <option value="distance">Nearest Farm (Distance)</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Farmer Rating</option>
                <option value="freshness">Harvest Freshness</option>
              </select>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-12">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white rounded-2xl h-80 animate-pulse border border-slate-200" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 max-w-md mx-auto space-y-3">
            <Sprout className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="font-bold text-slate-800">No matching produce listed</h3>
            <p className="text-xs text-slate-500">Try changing your location filter or search terms to discover nearby harvests.</p>
            <button
              onClick={() => { setSelectedCategory('All'); setSearchTerm(''); setSearchParams({}); }}
              className="px-4 py-2 bg-emerald-800 text-white rounded-xl text-xs font-bold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {products.map((p) => (
              <div
                key={p.id}
                data-testid={`product-card-${p.id}`}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition flex flex-col overflow-hidden group"
              >
                {/* Product Image */}
                <div className="relative h-44 overflow-hidden bg-slate-100">
                  <img
                    src={p.image || "https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?crop=entropy&cs=srgb&fm=jpg&q=85"}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
                    <span className="bg-emerald-900/90 backdrop-blur-md text-emerald-100 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-amber-400" />
                      {p.distance_km} km away
                    </span>
                    {p.is_organic && (
                      <span className="bg-amber-500/95 text-slate-950 text-[9px] font-black px-2 py-0.2 rounded-full uppercase">
                        Organic
                      </span>
                    )}
                  </div>
                  <span className="absolute bottom-2.5 right-2.5 bg-white/95 backdrop-blur-sm text-slate-800 text-[10px] font-bold px-2 py-0.5 rounded shadow">
                    {p.quality_grade || 'Grade A'}
                  </span>
                </div>

                {/* Content */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                      <span className="font-semibold text-emerald-800">{p.category}</span>
                      <span className="flex items-center gap-1 text-[10px]">
                        <Clock className="w-3 h-3 text-slate-400" />
                        Harvest: {p.harvest_date}
                      </span>
                    </div>

                    <Link
                      to={`/products/${p.id}`}
                      className="font-bold text-sm sm:text-base text-slate-900 hover:text-emerald-700 transition line-clamp-1"
                    >
                      {p.name}
                    </Link>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-xs">
                      <div className="flex items-center gap-1 text-slate-600">
                        <span className="font-medium truncate max-w-[120px]">{p.farmer_name}</span>
                        <span className="text-[10px] text-slate-400">({p.farmer_location || p.farm_location})</span>
                      </div>
                      <div className="flex items-center gap-1 text-amber-500 font-bold text-xs">
                        <Star className="w-3 h-3 fill-amber-400" />
                        <span>{p.farmer_rating || 4.8}</span>
                      </div>
                    </div>
                  </div>

                  {/* Price & Action */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <div className="text-lg font-extrabold text-slate-900 leading-tight">
                        ₹{p.price_per_kg}<span className="text-xs font-normal text-slate-500">/kg</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block">
                        Min. order: {p.min_order_qty} kg
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {user?.role === 'farmer' ? (
                        <Link
                          to={`/products/${p.id}`}
                          data-testid={`view-product-${p.id}`}
                          className="bg-emerald-800/80 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl transition text-xs font-bold flex items-center gap-1"
                        >
                          <span>Market Info</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      ) : (
                        <>
                          <Link
                            to={`/products/${p.id}`}
                            data-testid={`view-product-${p.id}`}
                            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition text-xs font-semibold"
                            title="View Details"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </Link>

                          <button
                            data-testid={`add-to-cart-${p.id}`}
                            onClick={() => handleAddToCart(p)}
                            disabled={addingId === p.id}
                            className="bg-[#134E3A] hover:bg-[#0E3B2C] text-white p-2 sm:px-3 sm:py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow transition"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Add</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
