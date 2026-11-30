import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Sprout,
  User,
  Mail,
  MapPin,
  ArrowRight,
  UserCheck,
  ArrowLeft,
  ShieldCheck
} from 'lucide-react';

const MOCK_PRESETS = [
  {
    id: 'farmer',
    label: 'Mock Farmer (Ramesh)',
    name: 'Ramesh Poojary (Mock)',
    email: 'mock.farmer@kisan.com',
    role: 'farmer',
    location: 'Udupi',
    badge: 'Listings & GPS'
  },
  {
    id: 'bulk_buyer',
    label: 'Mock Bulk Buyer (Priya)',
    name: 'Priya Kamath (Mock)',
    email: 'mock.buyer@kisan.com',
    role: 'consumer',
    location: 'Manipal',
    badge: 'Bulk Orders'
  },
  {
    id: 'consumer',
    label: 'Mock Consumer (Anita)',
    name: 'Anita Rao (Mock)',
    email: 'mock.consumer@kisan.com',
    role: 'consumer',
    location: 'Mangalore',
    badge: 'Retail Cart'
  }
];

export default function MockSignInPage() {
  const { mockLogin, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialRole = searchParams.get('role') === 'farmer' ? 'farmer' : 'consumer';

  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState(
    initialRole === 'farmer' ? 'Ramesh Poojary (Mock)' : 'Anita Rao (Mock)'
  );
  const [email, setEmail] = useState(
    initialRole === 'farmer' ? 'mock.farmer@kisan.com' : 'mock.consumer@kisan.com'
  );
  const [location, setLocation] = useState(initialRole === 'farmer' ? 'Udupi' : 'Manipal');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const paramRole = searchParams.get('role');
    if (paramRole === 'farmer' || paramRole === 'consumer') {
      setRole(paramRole);
    }
  }, [searchParams]);

  const applyPreset = (preset) => {
    setRole(preset.role);
    setName(preset.name);
    setEmail(preset.email);
    setLocation(preset.location);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await mockLogin({ name, email, role, location });
      if (user.role === 'farmer') {
        navigate('/farmer/dashboard', { replace: true });
      } else {
        navigate('/marketplace', { replace: true });
      }
    } catch (err) {
      // toast handled in AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-[#FAF8F5] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-800 text-white shadow-md">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h2
            data-testid="mock-signin-heading"
            className="text-2xl sm:text-3xl font-extrabold text-[#1A2E26] tracking-tight"
          >
            Mock Sign-In
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Local development &amp; demo authentication without external OAuth
          </p>
        </div>

        {/* Preset Personas */}
        <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
            <UserCheck className="w-4 h-4 text-amber-700" />
            <span>Quick Fill Mock Profile:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            {MOCK_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                data-testid={`mock-preset-${preset.id}`}
                onClick={() => applyPreset(preset)}
                className="p-2.5 bg-white hover:bg-emerald-50 text-slate-900 border border-amber-200 rounded-xl font-semibold text-left transition flex flex-col"
              >
                <span className="font-bold text-emerald-900 truncate">{preset.label}</span>
                <span className="text-[10px] text-slate-500">{preset.badge}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Mock Sign-In Form */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-emerald-900/10 space-y-5">
          {/* Role Toggle */}
          <div className="bg-slate-200/80 p-1 rounded-xl flex gap-1 text-xs font-bold">
            <button
              type="button"
              data-testid="mock-role-farmer"
              onClick={() => setRole('farmer')}
              className={`flex-1 py-2 rounded-lg transition flex items-center justify-center gap-1.5 ${
                role === 'farmer' ? 'bg-[#134E3A] text-white shadow' : 'text-slate-600'
              }`}
            >
              <Sprout className="w-3.5 h-3.5" />
              <span>Farmer</span>
            </button>
            <button
              type="button"
              data-testid="mock-role-consumer"
              onClick={() => setRole('consumer')}
              className={`flex-1 py-2 rounded-lg transition flex items-center justify-center gap-1.5 ${
                role === 'consumer' ? 'bg-[#134E3A] text-white shadow' : 'text-slate-600'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Consumer / Buyer</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Display Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  data-testid="mock-name-input"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Mock Farmer"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Mock Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  data-testid="mock-email-input"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="mock.user@kisan.com"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Regional Hub
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <select
                  data-testid="mock-location-select"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-white"
                >
                  <option value="Udupi">Udupi</option>
                  <option value="Manipal">Manipal</option>
                  <option value="Kundapura">Kundapura</option>
                  <option value="Mangalore">Mangalore</option>
                  <option value="Bangalore">Bangalore</option>
                  <option value="Karkala">Karkala</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              data-testid="mock-signin-submit"
              disabled={submitting || loading}
              className="w-full bg-[#134E3A] hover:bg-[#0E3B2C] text-white font-bold py-2.5 rounded-xl text-sm transition flex items-center justify-center gap-2 shadow"
            >
              <span>
                {submitting
                  ? 'Signing in...'
                  : `Sign In as ${role === 'farmer' ? 'Farmer' : 'Consumer'} (Mock)`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-2 text-center text-xs text-slate-500">
            <Link
              to="/login"
              data-testid="mock-back-to-login"
              className="inline-flex items-center gap-1 text-emerald-700 font-bold hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to standard Email / Phone Login</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
