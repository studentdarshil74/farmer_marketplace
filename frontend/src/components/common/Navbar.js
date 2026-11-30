import CurrentLocation from './CurrentLocation';
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from './LanguageProvider';
import { 
  Sprout, 
  MapPin, 
  Search, 
  ShoppingCart, 
  User, 
  Layers, 
  Truck, 
  BarChart3, 
  LogOut, 
  Bell, 
  TrendingUp,
  Package,
  CheckCircle,
  Menu,
  X,
  HelpCircle,
  Globe,
  Plus
} from 'lucide-react';
import axios from 'axios';

export default function Navbar() {
  const { user, userLocation, updateLocation, demoLogin, logout, API } = useAuth();
  const { language, changeLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [customLocationInput, setCustomLocationInput] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);

  const availableLocations = ['Manipal', 'Udupi', 'Kundapura', 'Mangalore', 'Bangalore', 'Karkala'];

  const fetchCart = async () => {
    if (!user) {
      setCartCount(0);
      return;
    }
    try {
      const res = await axios.get(`${API}/cart`);
      const count = res.data.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
      setCartCount(Math.round(count));
    } catch (e) {
      // ignore
    }
  };


  useEffect(() => {
    fetchCart();
    setNotifications([]);
    let active = true;
    const refresh = async () => {
      if (!user) return;
      try {
        const res = await axios.get(`${API}/notifications`);
        if (active) setNotifications(res.data);
      } catch { /* Retry on the next refresh. */ }
    };
    refresh();
    const notificationsTimer = setInterval(refresh, 8000);
    const interval = setInterval(fetchCart, 8000);
    return () => { active = false; clearInterval(notificationsTimer); clearInterval(interval); };
  }, [user]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/marketplace?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/marketplace');
    }
  };

  const handleSetCustomLocation = (e) => {
    e.preventDefault();
    if (customLocationInput.trim()) {
      updateLocation(customLocationInput.trim());
      setCustomLocationInput('');
      setShowLocationDropdown(false);
    }
  };

  const unreadNotifsCount = notifications.filter(n => !n.is_read).length;

  return (
    <>
      {/* 1-Click Role Quick-Demo Bar (FARMER & CONSUMER ONLY) */}
      <div 
        data-testid="demo-role-switcher" 
        className="bg-emerald-950 text-emerald-100 text-xs py-1.5 px-4 border-b border-emerald-900 flex flex-wrap items-center justify-between gap-2"
      >
        <div className="flex items-center gap-2">
          <span className="bg-amber-500/20 text-amber-300 font-semibold px-2 py-0.5 rounded border border-amber-500/30 text-[11px]">
            ⚡ Quick Demo Accounts:
          </span>
          <span className="hidden md:inline text-emerald-300/80">Select account role:</span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            data-testid="demo-login-farmer"
            onClick={() => demoLogin('farmer')}
            className={`px-2.5 py-0.5 rounded transition ${user?.email === 'ramesh.farmer@kisan.com' ? 'bg-emerald-600 text-white font-bold' : 'bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200'}`}
          >
            🌾 Farmer (Ramesh, Udupi)
          </button>
          <button
            data-testid="demo-login-farmer2"
            onClick={() => demoLogin('farmer2')}
            className={`px-2.5 py-0.5 rounded transition ${user?.email === 'suresh.farmer@kisan.com' ? 'bg-emerald-600 text-white font-bold' : 'bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200'}`}
          >
            🌾 Farmer 2 (Suresh, Kundapura)
          </button>
          <button
            data-testid="demo-login-bulk-buyer"
            onClick={() => demoLogin('consumer_bulk')}
            className={`px-2.5 py-0.5 rounded transition ${user?.email === 'priya.buyer@manipalfresh.com' ? 'bg-amber-600 text-white font-bold' : 'bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200'}`}
          >
            🏢 Consumer / Bulk Buyer (Priya, Manipal)
          </button>
          <button
            data-testid="demo-login-consumer"
            onClick={() => demoLogin('consumer')}
            className={`px-2.5 py-0.5 rounded transition ${user?.email === 'anita.consumer@gmail.com' ? 'bg-emerald-600 text-white font-bold' : 'bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200'}`}
          >
            🛒 Consumer (Anita, Mangalore)
          </button>

          {/* Language Switcher */}
          <div className="ml-2 flex items-center gap-1 border-l border-emerald-800 pl-2">
            <Globe className="w-3 h-3 text-amber-400" />
            <select
              data-testid="language-select"
              value={language}
              onChange={(e) => changeLanguage(e.target.value)}
              className="bg-emerald-900 text-emerald-100 text-[11px] font-bold px-1.5 py-0.5 rounded border border-emerald-700 focus:outline-none"
            >
              <option value="en">English (EN)</option>
              <option value="kn">ಕನ್ನಡ (KN)</option>
              <option value="hi">हिंदी (HI)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <header className="sticky top-0 z-50 bg-[#134E3A] text-white shadow-md border-b border-emerald-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            {/* Logo */}
            <Link 
              to="/" 
              data-testid="brand-logo"
              className="flex items-center gap-2.5 font-bold text-xl tracking-tight flex-shrink-0 group"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-amber-500 flex items-center justify-center text-emerald-950 shadow-md group-hover:scale-105 transition-transform">
                <Sprout className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg leading-tight font-extrabold tracking-tight text-white flex items-center gap-1">
                  Kisan<span className="text-amber-400">Connect</span>
                  <span className="text-[10px] bg-emerald-800 text-emerald-300 font-mono px-1.5 py-0.2 rounded uppercase">AI</span>
                </span>
                <span className="text-[10px] text-emerald-200/80 -mt-0.5 tracking-wide">{t('brand_subtitle')}</span>
              </div>
            </Link>

            {/* Dynamic Location Selector with Custom Town Entry */}
            <div className="relative">
              <button
                data-testid="location-selector-button"
                onClick={() => setShowLocationDropdown(!showLocationDropdown)}
                className="flex items-center gap-1.5 text-xs bg-emerald-900/80 hover:bg-emerald-800/80 px-3 py-1.5 rounded-lg border border-emerald-700/60 text-emerald-100 transition"
              >
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-medium text-left">
                  <span className="text-[10px] block text-emerald-300/80">{t('deliver_to')}</span>
                  <span className="font-bold text-white">{userLocation}</span>
                </span>
              </button>

              {showLocationDropdown && (
                <div className="absolute left-0 mt-2 w-56 bg-white text-slate-800 rounded-xl shadow-xl border border-slate-200 p-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('select_region')}</div>
                  <CurrentLocation onSelect={value => { updateLocation(value); setShowLocationDropdown(false); }} />
                  {availableLocations.map((loc) => (
                    <button
                      key={loc}
                      data-testid={`select-location-${loc.toLowerCase()}`}
                      onClick={() => {
                        updateLocation(loc);
                        setShowLocationDropdown(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 text-xs rounded-lg hover:bg-emerald-50 flex items-center justify-between ${userLocation.toLowerCase() === loc.toLowerCase() ? 'text-emerald-700 font-bold bg-emerald-50/50' : 'text-slate-700'}`}
                    >
                      <span>{loc}</span>
                      {userLocation.toLowerCase() === loc.toLowerCase() && <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />}
                    </button>
                  ))}

                  {/* Custom Location Input */}
                  <form onSubmit={handleSetCustomLocation} className="mt-2 pt-2 border-t border-slate-100">
                    <div className="flex gap-1">
                      <input
                        type="text"
                        data-testid="custom-location-input"
                        value={customLocationInput}
                        onChange={(e) => setCustomLocationInput(e.target.value)}
                        placeholder={t('enter_custom_location')}
                        className="w-full px-2 py-1 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-600"
                      />
                      <button
                        type="submit"
                        data-testid="set-custom-location-btn"
                        className="px-2 py-1 bg-emerald-800 text-white rounded-lg text-xs font-bold"
                      >
                        Set
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>

            {/* Amazon-Inspired Working Search Bar */}
            <form 
              onSubmit={handleSearchSubmit} 
              className="flex-1 max-w-xl mx-2 hidden sm:flex items-center"
              data-testid="global-search-form"
            >
              <div className="relative w-full">
                <input
                  type="text"
                  data-testid="global-search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('search_placeholder')}
                  className="w-full pl-4 pr-12 py-2 text-sm bg-white text-slate-900 placeholder:text-slate-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 shadow-inner"
                />
                <button
                  type="submit"
                  data-testid="global-search-submit"
                  className="absolute right-1 top-1 bottom-1 px-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-medium rounded-md flex items-center justify-center transition"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Right Action Icons & Navigation */}
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Marketplace Link */}
              <Link
                to="/marketplace"
                data-testid="nav-link-marketplace"
                className={`text-xs sm:text-sm font-medium px-2.5 py-1.5 rounded-lg transition ${location.pathname === '/marketplace' ? 'bg-emerald-800 text-amber-300' : 'text-emerald-100 hover:text-white hover:bg-emerald-800/50'}`}
              >
                {t('marketplace')}
              </Link>

              {/* Bulk Orders Marketplace */}
              <Link
                to="/bulk-orders"
                data-testid="nav-link-bulk-orders"
                className={`relative text-xs sm:text-sm font-medium px-2.5 py-1.5 rounded-lg transition flex items-center gap-1.5 ${location.pathname.startsWith('/bulk-orders') ? 'bg-emerald-800 text-amber-300' : 'text-emerald-100 hover:text-white hover:bg-emerald-800/50'}`}
              >
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                <span>{t('bulk_orders')}</span>
                <span className="hidden sm:inline-block bg-amber-500 text-slate-950 font-bold text-[9px] px-1.5 rounded-full uppercase">
                  5,000kg
                </span>
              </Link>

              {/* Farmer Hub */}
              {user?.role === 'farmer' && (
                <>
                  <Link
                    to="/farmer/dashboard"
                    data-testid="nav-link-farmer-dashboard"
                    className="text-xs sm:text-sm font-medium bg-emerald-700 hover:bg-emerald-600 text-white px-2.5 py-1.5 rounded-lg transition hidden md:flex items-center gap-1.5"
                  >
                    <BarChart3 className="w-3.5 h-3.5 text-emerald-300" />
                    <span>{t('farmer_hub')}</span>
                  </Link>
                  <Link
                    to="/farmer/advisor"
                    data-testid="nav-link-farmer-advisor"
                    className="text-xs sm:text-sm font-medium text-emerald-100 hover:bg-emerald-800/50 px-2.5 py-1.5 rounded-lg transition hidden lg:flex items-center gap-1.5"
                  >
                    <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                    <span>{t('ai_advisor')}</span>
                  </Link>
                </>
              )}

              {/* Help & Support Page Link */}
              <Link
                to="/help-support"
                data-testid="nav-link-help-support"
                className={`text-xs sm:text-sm font-medium px-2.5 py-1.5 rounded-lg transition flex items-center gap-1 ${location.pathname === '/help-support' ? 'bg-emerald-800 text-amber-300' : 'text-emerald-100 hover:text-white hover:bg-emerald-800/50'}`}
              >
                <HelpCircle className="w-3.5 h-3.5 text-amber-300" />
                <span className="hidden md:inline">{t('help_support')}</span>
              </Link>

              {/* Notifications Dropdown */}
              {user && (
                <div className="relative">
                  <button
                    data-testid="notifications-button"
                    onClick={() => setShowNotifs(!showNotifs)}
                    className="relative p-2 text-emerald-200 hover:text-white hover:bg-emerald-800/60 rounded-full transition"
                  >
                    <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                    {unreadNotifsCount > 0 && (
                      <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-amber-400 rounded-full animate-pulse" />
                    )}
                  </button>

                  {showNotifs && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white text-slate-800 rounded-xl shadow-2xl border border-slate-200 p-3 z-50">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
                        <span className="font-bold text-sm text-slate-900">Notifications & Alerts</span>
                        <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-medium">
                          {notifications.length} updates
                        </span>
                      </div>
                      <div className="max-h-72 overflow-y-auto space-y-2">
                        {notifications.length === 0 ? (
                          <div className="text-center py-6 text-xs text-slate-400">No new alerts</div>
                        ) : (
                          notifications.map((n) => (
                            <div key={n.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                              <div className="font-semibold text-slate-900 flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                {n.title}
                              </div>
                              <p className="text-slate-600 mt-1">{n.message}</p>
                              <span className="text-[10px] text-slate-400 mt-1 block">
                                {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Cart Button */}
              <Link
                to="/cart"
                data-testid="nav-cart-button"
                className="relative flex items-center gap-1.5 bg-emerald-900/90 hover:bg-emerald-800 px-3 py-1.5 rounded-lg border border-emerald-700/60 transition"
              >
                <ShoppingCart className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-white hidden sm:inline">{t('cart')}</span>
                <span 
                  data-testid="cart-badge-count" 
                  className="bg-amber-500 text-slate-950 font-black text-xs px-1.5 py-0.2 rounded-full min-w-5 text-center"
                >
                  {cartCount}
                </span>
              </Link>

              {/* User Account / Login */}
              {user ? (
                <div className="flex items-center gap-1">
                  <Link
                    to={user.role === 'farmer' ? '/farmer/dashboard' : '/my-orders'}
                    data-testid="user-account-nav"
                    className="flex items-center gap-1.5 text-xs bg-emerald-800/80 hover:bg-emerald-700 px-2.5 py-1.5 rounded-lg transition"
                  >
                    <User className="w-3.5 h-3.5 text-amber-300" />
                    <span className="font-semibold max-w-[90px] truncate text-white">{user.name.split(' ')[0]}</span>
                  </Link>
                  <button
                    data-testid="logout-button"
                    onClick={logout}
                    title={t('logout')}
                    className="p-1.5 text-emerald-300 hover:text-white hover:bg-emerald-800/60 rounded-lg transition"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <Link
                    to="/login"
                    data-testid="nav-login-button"
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-emerald-800/60 transition"
                  >
                    {t('login')}
                  </Link>
                  <Link
                    to="/register"
                    data-testid="nav-signup-button"
                    className="text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 px-3 py-1.5 rounded-lg shadow transition"
                  >
                    {t('signup')}
                  </Link>
                </div>
              )}

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1.5 text-emerald-200 hover:text-white md:hidden"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-emerald-950 border-t border-emerald-800 px-4 py-3 space-y-2">
            <form onSubmit={handleSearchSubmit} className="mb-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('search_placeholder')}
                className="w-full px-3 py-2 text-sm bg-white text-slate-900 rounded-lg"
              />
            </form>
            <div className="flex items-center justify-between py-1 text-xs text-emerald-300">
              <span>{t('deliver_to')} <b>{userLocation}</b></span>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-emerald-900 text-xs">
              <Link to="/marketplace" onClick={() => setMobileMenuOpen(false)} className="py-2 text-emerald-100">{t('marketplace')}</Link>
              <Link to="/bulk-orders" onClick={() => setMobileMenuOpen(false)} className="py-2 text-emerald-100">{t('bulk_orders')}</Link>
              {user?.role === 'farmer' && (
                <>
                  <Link to="/farmer/dashboard" onClick={() => setMobileMenuOpen(false)} className="py-2 text-amber-300 font-bold">{t('farmer_hub')}</Link>
                  <Link to="/farmer/advisor" onClick={() => setMobileMenuOpen(false)} className="py-2 text-amber-300">{t('ai_advisor')}</Link>
                </>
              )}
              <Link to="/help-support" onClick={() => setMobileMenuOpen(false)} className="py-2 text-emerald-100">{t('help_support')}</Link>
              <Link to="/my-orders" onClick={() => setMobileMenuOpen(false)} className="py-2 text-emerald-100">My Orders</Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
