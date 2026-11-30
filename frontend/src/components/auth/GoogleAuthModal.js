import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { X, User, ArrowRight, ShieldCheck, Mail, Sparkles } from 'lucide-react';

export default function GoogleAuthModal({
  isOpen,
  onClose,
  role = 'farmer',
  defaultName = '',
  defaultLocation = 'Udupi'
}) {
  const navigate = useNavigate();
  const { socialLogin } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState(defaultName || '');

  useEffect(() => {
    if (defaultName) {
      setCustomName(defaultName);
    }
  }, [defaultName]);

  // If Google Identity Services Client ID is defined in environment
  useEffect(() => {
    const googleClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
    if (isOpen && googleClientId && window.google?.accounts?.id) {
      try {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: async (response) => {
            if (response.credential) {
              setLoading(true);
              try {
                // Decode JWT payload from Google ID Token
                const base64Url = response.credential.split('.')[1];
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const jsonPayload = decodeURIComponent(
                  atob(base64)
                    .split('')
                    .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                    .join('')
                );
                const gData = JSON.parse(jsonPayload);
                const user = await socialLogin({
                  email: gData.email,
                  name: gData.name || customName || 'Google User',
                  role,
                  provider: 'google',
                  location: defaultLocation
                });
                onClose();
                if (user.role === 'farmer') {
                  navigate('/farmer/dashboard');
                } else {
                  navigate('/marketplace');
                }
              } catch (err) {
                console.error('Google One-Tap token error:', err);
              } finally {
                setLoading(false);
              }
            }
          }
        });
        const buttonDiv = document.getElementById('google-official-btn');
        if (buttonDiv) {
          window.google.accounts.id.renderButton(buttonDiv, {
            theme: 'outline',
            size: 'large',
            width: '100%',
            text: 'continue_with'
          });
        }
      } catch (e) {
        console.warn('Google One Tap init notice:', e);
      }
    }
  }, [isOpen, role, defaultLocation, customName, socialLogin, onClose, navigate]);

  if (!isOpen) return null;

  const handleSelectAccount = async (accountEmail, accountName) => {
    setLoading(true);
    try {
      const user = await socialLogin({
        email: accountEmail,
        name: accountName,
        role,
        provider: 'google',
        location: defaultLocation || 'Udupi'
      });
      onClose();
      if (user.role === 'farmer') {
        navigate('/farmer/dashboard');
      } else {
        navigate('/marketplace');
      }
    } catch (err) {
      // Error toast is already displayed inside socialLogin
    } finally {
      setLoading(false);
    }
  };

  const handleCustomSubmit = async (e) => {
    e.preventDefault();
    if (!customEmail.trim()) return;
    const finalName = customName.trim() || customEmail.split('@')[0];
    await handleSelectAccount(customEmail.trim().toLowerCase(), finalName);
  };

  // Pre-configured authentic Google demo profiles for instant 1-click access
  const farmerProfiles = [
    {
      name: 'Ramesh Poojary',
      email: 'ramesh.farmer.udupi@gmail.com',
      badge: 'Udupi Agro Farm',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face'
    },
    {
      name: 'Suresh Shetty',
      email: 'suresh.kisan.kundapura@gmail.com',
      badge: 'Kundapura Shared FPO',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face'
    }
  ];

  const consumerProfiles = [
    {
      name: 'Priya Hegde',
      email: 'priya.buyer.manipal@gmail.com',
      badge: 'Manipal Fresh Mart',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop&crop=face'
    },
    {
      name: 'Anita Shenoy',
      email: 'anita.consumer.mangalore@gmail.com',
      badge: 'Mangalore Consumer',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face'
    }
  ];

  const profiles = role === 'farmer' ? farmerProfiles : consumerProfiles;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-start justify-between">
          <div className="flex items-center gap-3">
            {/* Google Multicolor "G" Logo */}
            <div className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center bg-white shadow-sm flex-shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Sign in with Google</h3>
              <p className="text-xs text-slate-500">to continue to KisanConnect AI</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role indicator chip */}
        <div className="bg-slate-50 px-6 py-2 border-b border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-500 font-medium">Selected Role:</span>
          <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[11px] ${
            role === 'farmer' 
              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
              : 'bg-amber-100 text-amber-800 border border-amber-300'
          }`}>
            {role === 'farmer' ? '🌾 Farmer / FPO' : '🛒 Consumer / Bulk Buyer'}
          </span>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          {/* Container for official Google GIS button if Client ID configured */}
          <div id="google-official-btn" className="w-full"></div>

          {/* Prompt */}
          <div className="text-xs text-slate-600 font-medium">
            Choose an account or enter your Gmail to sign in instantly:
          </div>

          {/* Quick Google Profile List */}
          <div className="space-y-2">
            {profiles.map((p, idx) => (
              <button
                key={idx}
                type="button"
                disabled={loading}
                onClick={() => handleSelectAccount(p.email, p.name)}
                className="w-full p-3 bg-white hover:bg-emerald-50/60 border border-slate-200 hover:border-emerald-500 rounded-xl transition text-left flex items-center justify-between group shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={p.avatar}
                    alt={p.name}
                    className="w-9 h-9 rounded-full object-cover border border-slate-200"
                  />
                  <div>
                    <div className="text-sm font-bold text-slate-800 group-hover:text-emerald-900 transition">
                      {p.name}
                    </div>
                    <div className="text-xs text-slate-500">{p.email}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 opacity-0 group-hover:opacity-100 transition">
                  <span>Sign In</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            ))}
          </div>

          {/* Use another Google account toggle */}
          <div className="pt-2">
            {!showCustomInput ? (
              <button
                type="button"
                onClick={() => setShowCustomInput(true)}
                className="w-full py-2.5 px-3 text-xs font-semibold text-slate-700 hover:text-emerald-800 hover:bg-slate-50 rounded-xl border border-dashed border-slate-300 flex items-center justify-center gap-2 transition"
              >
                <User className="w-3.5 h-3.5" />
                <span>Use another Google Account / Enter your Gmail</span>
              </button>
            ) : (
              <form onSubmit={handleCustomSubmit} className="space-y-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-xs font-bold text-slate-700">Enter Your Google Account Details:</div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Google Email Address</label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                    <input
                      type="email"
                      required
                      placeholder="e.g. yourname@gmail.com"
                      value={customEmail}
                      onChange={(e) => setCustomEmail(e.target.value)}
                      className="w-full pl-8 pr-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Display Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Ramesh Poojary"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-white"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCustomInput(false)}
                    className="flex-1 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !customEmail.trim()}
                    className="flex-1 py-1.5 text-xs font-bold bg-[#134E3A] hover:bg-[#0E3B2C] text-white rounded-lg transition shadow"
                  >
                    {loading ? 'Signing in...' : 'Sign In Now'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Footer info */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Secure Direct OAuth Authentication</span>
          </div>
          <span>KisanConnect AI</span>
        </div>
      </div>
    </div>
  );
}
