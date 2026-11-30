import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../components/common/LanguageProvider';
import GoogleAuthModal from '../components/auth/GoogleAuthModal';
import { 
  Sprout, 
  Lock, 
  Mail, 
  Phone, 
  ArrowRight, 
  UserCheck,
  Globe,
  CheckCircle2
} from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

export default function LoginPage() {
  const { login, demoLogin, API, loading } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  // Tab: 'email', 'phone', or 'social'
  const [authMode, setAuthMode] = useState('email');
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleModalRole, setGoogleModalRole] = useState('farmer');

  // Email form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Phone form
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phonePassword, setPhonePassword] = useState('farmer123');

  const [submitting, setSubmitting] = useState(false);

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email, password);
      if (user.role === 'farmer') {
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

  const handlePhoneSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await axios.post(`${API}/auth/login-phone`, {
        phone: phoneNumber,
        password: phonePassword
      });
      localStorage.setItem('kisan_token', res.data.token);
      localStorage.setItem('kisan_location', res.data.user.location || 'Udupi');
      window.location.href = res.data.user.role === 'farmer' ? '/farmer/dashboard' : '/marketplace';
    } catch (err) {
      toast.error('Phone login failed. Please verify phone number.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSocialLogin = (roleChoice) => {
    setGoogleModalRole(roleChoice);
    setShowGoogleModal(true);
  };

  const handleQuickDemo = async (role) => {
    const user = await demoLogin(role);
    if (user.role === 'farmer') {
      navigate('/farmer/dashboard');
    } else {
      navigate('/marketplace');
    }
  };

  return (
    <div className="min-h-[85vh] bg-[#FAF8F5] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-800 text-white shadow-md">
            <Sprout className="w-7 h-7" />
          </div>
          <h2 data-testid="login-heading" className="text-2xl sm:text-3xl font-extrabold text-[#1A2E26] tracking-tight">
            Log in to KisanConnect AI
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Choose your preferred sign-in method (Email, Phone, or Google SSO)
          </p>
        </div>

        {/* 1-Click Quick Demo Access Card */}
        <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
            <UserCheck className="w-4 h-4 text-amber-700" />
            <span>Instant Demo Accounts (Farmer & Consumer Only):</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              data-testid="quick-login-farmer"
              onClick={() => handleQuickDemo('farmer')}
              className="p-2.5 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-xl font-semibold text-left transition flex flex-col"
            >
              <span className="font-bold text-emerald-800">🌾 Farmer Ramesh</span>
              <span className="text-[10px] text-slate-500">Udupi (Listings & GPS)</span>
            </button>
            <button
              type="button"
              data-testid="quick-login-buyer"
              onClick={() => handleQuickDemo('consumer_bulk')}
              className="p-2.5 bg-white hover:bg-amber-50 text-amber-900 border border-amber-200 rounded-xl font-semibold text-left transition flex flex-col"
            >
              <span className="font-bold text-amber-800">🏢 Bulk Buyer Priya</span>
              <span className="text-[10px] text-slate-500">Manipal Fresh (5,000kg)</span>
            </button>
            <button
              type="button"
              data-testid="quick-login-farmer2"
              onClick={() => handleQuickDemo('farmer2')}
              className="p-2.5 bg-white hover:bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-xl font-semibold text-left transition flex flex-col"
            >
              <span className="font-bold text-emerald-800">🌾 Farmer 2 Suresh</span>
              <span className="text-[10px] text-slate-500">Kundapura (Shared Route)</span>
            </button>
            <button
              type="button"
              data-testid="quick-login-consumer"
              onClick={() => handleQuickDemo('consumer')}
              className="p-2.5 bg-white hover:bg-emerald-50 text-slate-900 border border-slate-200 rounded-xl font-semibold text-left transition flex flex-col"
            >
              <span className="font-bold text-slate-800">🛒 Consumer Anita</span>
              <span className="text-[10px] text-slate-500">Mangalore (Retail Cart)</span>
            </button>
          </div>
        </div>

        {/* Auth Mode Toggle Tabs (Email, Phone, Google) */}
        <div className="bg-slate-200/80 p-1 rounded-xl flex gap-1 text-xs font-bold">
          <button
            type="button"
            data-testid="tab-login-email"
            onClick={() => setAuthMode('email')}
            className={`flex-1 py-2 rounded-lg transition ${authMode === 'email' ? 'bg-white text-slate-900 shadow' : 'text-slate-600'}`}
          >
            Email ID
          </button>
          <button
            type="button"
            data-testid="tab-login-phone"
            onClick={() => setAuthMode('phone')}
            className={`flex-1 py-2 rounded-lg transition ${authMode === 'phone' ? 'bg-white text-slate-900 shadow' : 'text-slate-600'}`}
          >
            Phone Number
          </button>
          <button
            type="button"
            data-testid="tab-login-social"
            onClick={() => setAuthMode('social')}
            className={`flex-1 py-2 rounded-lg transition ${authMode === 'social' ? 'bg-white text-slate-900 shadow' : 'text-slate-600'}`}
          >
            Google SSO
          </button>
        </div>

        {/* Regular Login Form Container */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-emerald-900/10 space-y-5">
          
          {/* 1. EMAIL LOGIN FORM */}
          {authMode === 'email' && (
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Login ID / Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    data-testid="login-email-input"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. ramesh.farmer@kisan.com"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    data-testid="login-password-input"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                data-testid="login-submit-button"
                disabled={submitting || loading}
                className="w-full bg-[#134E3A] hover:bg-[#0E3B2C] text-white font-bold py-2.5 rounded-xl text-sm transition flex items-center justify-center gap-2 shadow"
              >
                <span>{submitting ? 'Authenticating...' : 'Sign In with Email'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* 2. PHONE NUMBER LOGIN FORM */}
          {authMode === 'phone' && (
            <form onSubmit={handlePhoneSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Mobile Number (SMS / OTP)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="tel"
                    data-testid="login-phone-input"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="e.g. 9481234567"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
                <span className="text-[10px] text-slate-400 block mt-1">10-digit Indian Mobile Number</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Password / PIN
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    data-testid="login-phone-password-input"
                    required
                    value={phonePassword}
                    onChange={(e) => setPhonePassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                data-testid="login-phone-submit-button"
                disabled={submitting}
                className="w-full bg-[#134E3A] hover:bg-[#0E3B2C] text-white font-bold py-2.5 rounded-xl text-sm transition flex items-center justify-center gap-2 shadow"
              >
                <span>{submitting ? 'Authenticating...' : 'Sign In with Mobile'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* 3. GOOGLE SSO LOGIN WITH FARMER / CONSUMER ROLE CHOICE */}
          {authMode === 'social' && (
            <div className="space-y-4">
              <div className="text-xs text-slate-600 leading-relaxed text-center">
                Select your account role to continue with Google single sign-on:
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  data-testid="login-google-farmer"
                  onClick={() => handleGoogleSocialLogin('farmer')}
                  className="w-full py-2.5 px-4 bg-white hover:bg-emerald-50 text-slate-800 border-2 border-emerald-600 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition"
                >
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold">G</span>
                  <span>Continue as Farmer with Google</span>
                </button>

                <button
                  type="button"
                  data-testid="login-google-consumer"
                  onClick={() => handleGoogleSocialLogin('consumer')}
                  className="w-full py-2.5 px-4 bg-white hover:bg-amber-50 text-slate-800 border-2 border-amber-500 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition"
                >
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center text-[10px] font-bold">G</span>
                  <span>Continue as Consumer / Bulk Buyer with Google</span>
                </button>
              </div>

              <p className="text-[11px] text-slate-400 text-center">
                Secure OAuth token authentication for instant dashboard redirect.
              </p>
            </div>
          )}

          <div className="pt-2 text-center text-xs text-slate-500">
            Don't have an account yet?{' '}
            <Link to="/register" className="text-emerald-700 font-bold hover:underline">
              Create an account
            </Link>
          </div>
        </div>

      </div>

      <GoogleAuthModal
        isOpen={showGoogleModal}
        onClose={() => setShowGoogleModal(false)}
        role={googleModalRole}
        defaultName=""
        defaultLocation="Udupi"
      />
    </div>
  );
}
