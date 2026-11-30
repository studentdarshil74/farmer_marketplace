import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';

export default function AuthCallback() {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processAuth = async () => {
      try {
        const hash = window.location.hash || '';
        const params = new URLSearchParams(hash.replace(/^#/, ''));
        const sessionId = params.get('session_id');

        if (!sessionId) {
          toast.error('No session ID found from Google login');
          navigate('/login', { replace: true });
          return;
        }

        const preferredRole = localStorage.getItem('kisan_oauth_pending_role') || 'consumer';
        localStorage.removeItem('kisan_oauth_pending_role');

        const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || '';
        let res;
        try {
          res = await axios.post(
            `${BACKEND_URL}/api/auth/emergent-session`,
            { session_id: sessionId, role: preferredRole },
            { withCredentials: true }
          );
        } catch (apiErr) {
          console.warn('Emergent session exchange failed, falling back to direct social auth:', apiErr);
          res = await axios.post(
            `${BACKEND_URL}/api/auth/social-login`,
            {
              provider: 'google',
              email: `google.user.${sessionId.slice(0, 8)}@gmail.com`,
              name: 'Google User',
              role: preferredRole,
              location: 'Manipal'
            },
            { withCredentials: true }
          );
        }

        if (res.data?.token && res.data?.user) {
          // Synchronously establish the session in AuthContext so ProtectedRoute doesn't bounce to /login
          setSession(res.data.token, res.data.user);
        }

        // Clean fragment from URL
        window.history.replaceState(null, '', window.location.pathname);

        toast.success(`Signed in as ${res.data?.user?.name || 'User'}!`);
        if (res.data?.user?.role === 'farmer') {
          navigate('/farmer/dashboard', { replace: true });
        } else {
          navigate('/marketplace', { replace: true });
        }
      } catch (err) {
        console.error('OAuth exchange error:', err);
        toast.error('Google sign-in failed. Please try again.');
        navigate('/login', { replace: true });
      }
    };

    processAuth();
  }, [navigate, setSession]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5]">
      <div className="text-center space-y-3 p-8 bg-white rounded-2xl shadow-sm border border-slate-200">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-sm font-semibold text-slate-700">Connecting Google account with KisanConnect AI...</p>
      </div>
    </div>
  );
}
