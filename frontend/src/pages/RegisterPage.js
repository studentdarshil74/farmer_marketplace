import CurrentLocation from '../components/common/CurrentLocation';
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sprout, User, ShieldCheck, ArrowRight, MapPin, Phone, Mail, Lock, Globe } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

export default function RegisterPage() {
  const { register, API } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('farmer'); // 'farmer' or 'consumer'
  const [authMethod, setAuthMethod] = useState('standard'); // 'standard' or 'google'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('Udupi');

  // Farmer specific fields
  const [farmLocation, setFarmLocation] = useState('');
  const [farmSize, setFarmSize] = useState('3.5 Acres');
  const [mainCrops, setMainCrops] = useState('Tomato, Onion');
  const [availableQty, setAvailableQty] = useState('1500');
  const [fpoName, setFpoName] = useState('Udupi Krishi Bandhu FPO');

  // Consumer specific fields
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [buyerType, setBuyerType] = useState('Individual Consumer');

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        name,
        email,
        password,
        phone,
        role,
        location,
        farm_location: role === 'farmer' ? (farmLocation || location) : null,
        farm_size: role === 'farmer' ? farmSize : null,
        main_crops: role === 'farmer' ? mainCrops : null,
        available_qty: role === 'farmer' ? parseFloat(availableQty) || 0 : null,
        fpo_name: role === 'farmer' ? fpoName : null,
        delivery_address: role === 'consumer' ? deliveryAddress : null,
        buyer_type: role === 'consumer' ? buyerType : null
      };
      await register(payload);
      if (role === 'farmer') {
        navigate('/farmer/dashboard');
      } else {
        navigate('/marketplace');
      }
    } catch (err) {
      // toast shown in context
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleRegister = (selectedRole) => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    localStorage.setItem('kisan_oauth_pending_role', selectedRole);
    const redirectUrl = window.location.origin + (selectedRole === 'farmer' ? '/farmer/dashboard' : '/marketplace');
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <div className="min-h-[90vh] bg-[#FAF8F5] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-800 text-white shadow-md">
            <Sprout className="w-7 h-7" />
          </div>
          <h2 data-testid="register-heading" className="text-2xl sm:text-3xl font-extrabold text-[#1A2E26] tracking-tight">
            Create Your KisanConnect Account
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Select Farmer or Consumer account type with email, phone, or Google
          </p>
        </div>

        {/* Role Toggle Selector */}
        <div className="bg-slate-200/80 p-1.5 rounded-2xl flex gap-1.5 shadow-inner">
          <button
            type="button"
            data-testid="role-toggle-farmer"
            onClick={() => setRole('farmer')}
            className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2 ${role === 'farmer' ? 'bg-[#134E3A] text-white shadow-md' : 'text-slate-700 hover:text-slate-900'}`}
          >
            <Sprout className="w-4 h-4 text-amber-400" />
            <span>[ FARMER / FPO ]</span>
          </button>
          <button
            type="button"
            data-testid="role-toggle-consumer"
            onClick={() => setRole('consumer')}
            className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm transition flex items-center justify-center gap-2 ${role === 'consumer' ? 'bg-[#134E3A] text-white shadow-md' : 'text-slate-700 hover:text-slate-900'}`}
          >
            <User className="w-4 h-4 text-amber-400" />
            <span>[ CONSUMER / BUYER ]</span>
          </button>
        </div>

        {/* Quick Google Sign-Up Alternative */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
          <div className="text-xs text-slate-600">
            Prefer instant 1-click registration?
          </div>
          <button
            type="button"
            data-testid="google-register-btn"
            onClick={() => handleGoogleRegister(role)}
            className="w-full sm:w-auto px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-xl font-bold text-xs flex items-center justify-center gap-2 text-slate-800 transition shadow-sm"
          >
            <span className="w-4 h-4 rounded-full bg-red-600 text-white flex items-center justify-center text-[9px] font-bold">G</span>
            <span>Sign up as {role === 'farmer' ? 'Farmer' : 'Consumer'} with Google</span>
          </button>
        </div>

        {/* Form Container */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-emerald-900/10 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Common Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Full Name / Entity Name
                </label>
                <input
                  type="text"
                  data-testid="register-name-input"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={role === 'farmer' ? "e.g. Ramesh Poojary" : "e.g. Priya Kamath (Hotel Kitchen)"}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  data-testid="register-phone-input"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 94812 34567"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Email Address / Login ID
                </label>
                <input
                  type="email"
                  data-testid="register-email-input"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Password
                </label>
                <input
                  type="password"
                  data-testid="register-password-input"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Regional Hub / City
              </label>
              <CurrentLocation onSelect={setLocation} />
                  <select
                data-testid="register-location-select"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-white"
              >
                {location.includes(',') && <option value={location}>{location}</option>}
                  <option value="Udupi">Udupi (Coastal Plain)</option>
                <option value="Manipal">Manipal (Commercial & Institutional Hub)</option>
                <option value="Kundapura">Kundapura (Agro Cluster)</option>
                <option value="Mangalore">Mangalore (Mandi & Port Terminal)</option>
                <option value="Bangalore">Bangalore (Urban Wholesale Consumer Hub)</option>
                <option value="Karkala">Karkala</option>
              </select>
            </div>

            {/* Farmer Specific Fields */}
            {role === 'farmer' && (
              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-3">
                <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                  <Sprout className="w-4 h-4 text-emerald-700" />
                  <span>Farm Profile & Agricultural Capacity</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-emerald-900 mb-1">Farm Specific Location</label>
                    <CurrentLocation onSelect={setFarmLocation} />
                  <input
                      type="text"
                      data-testid="register-farm-location"
                      value={farmLocation}
                      onChange={(e) => setFarmLocation(e.target.value)}
                      placeholder="e.g. Brahmavar Yard, Udupi"
                      className="w-full px-3 py-1.5 text-xs bg-white border border-emerald-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-emerald-900 mb-1">Farm Size</label>
                    <input
                      type="text"
                      data-testid="register-farm-size"
                      value={farmSize}
                      onChange={(e) => setFarmSize(e.target.value)}
                      placeholder="e.g. 4.5 Acres"
                      className="w-full px-3 py-1.5 text-xs bg-white border border-emerald-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-emerald-900 mb-1">Main Crops Grown</label>
                    <input
                      type="text"
                      data-testid="register-main-crops"
                      value={mainCrops}
                      onChange={(e) => setMainCrops(e.target.value)}
                      placeholder="Tomato, Onion, Coconut"
                      className="w-full px-3 py-1.5 text-xs bg-white border border-emerald-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-emerald-900 mb-1">Approx. Available Produce (kg)</label>
                    <input
                      type="number"
                      data-testid="register-available-qty"
                      value={availableQty}
                      onChange={(e) => setAvailableQty(e.target.value)}
                      placeholder="2000"
                      className="w-full px-3 py-1.5 text-xs bg-white border border-emerald-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-emerald-900 mb-1">FPO Affiliation (Optional)</label>
                  <input
                    type="text"
                    data-testid="register-fpo-name"
                    value={fpoName}
                    onChange={(e) => setFpoName(e.target.value)}
                    placeholder="e.g. Udupi Krishi Bandhu FPO"
                    className="w-full px-3 py-1.5 text-xs bg-white border border-emerald-300 rounded-lg"
                  />
                </div>
              </div>
            )}

            {/* Consumer Specific Fields */}
            {role === 'consumer' && (
              <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-3">
                <div className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-amber-700" />
                  <span>Buyer Classification & Delivery Address</span>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-amber-900 mb-1">Buyer Type</label>
                  <select
                    data-testid="register-buyer-type-select"
                    value={buyerType}
                    onChange={(e) => setBuyerType(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-amber-300 rounded-lg"
                  >
                    <option value="Individual Consumer">Individual Consumer (Household)</option>
                    <option value="Restaurant">Restaurant / Cafe</option>
                    <option value="Hotel">Hotel / Caterer</option>
                    <option value="Retailer">Retail Grocery Store</option>
                    <option value="Processing Company">Food Processing Company</option>
                    <option value="Other Bulk Buyer">Other Bulk Buyer / Institutional</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-amber-900 mb-1">Primary Delivery Address</label>
                  <CurrentLocation onSelect={setDeliveryAddress} />
                  <textarea
                    data-testid="register-delivery-address"
                    rows={2}
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Street name, landmark, town, pin code"
                    className="w-full px-3 py-1.5 text-xs bg-white border border-amber-300 rounded-lg"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              data-testid="register-submit-button"
              disabled={submitting}
              className="w-full bg-[#134E3A] hover:bg-[#0E3B2C] text-white font-bold py-3 rounded-xl text-sm transition flex items-center justify-center gap-2 shadow"
            >
              <span>{submitting ? 'Registering Account...' : `Register as ${role === 'farmer' ? 'Farmer' : 'Consumer'}`}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-2 text-center text-xs text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="text-emerald-700 font-bold hover:underline">
              Sign in here
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
