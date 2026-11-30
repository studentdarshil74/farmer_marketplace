import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './components/common/LanguageProvider';
import { Toaster } from 'sonner';

import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import PlatformChatbot from './components/common/PlatformChatbot';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MockSignInPage from './pages/MockSignInPage';
import MarketplacePage from './pages/MarketplacePage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import MyOrdersPage from './pages/MyOrdersPage';
import BulkOrdersPage from './pages/BulkOrdersPage';
import BulkOrderDetailPage from './pages/BulkOrderDetailPage';
import FarmerDashboard from './pages/FarmerDashboard';
import AiAdvisorPage from './pages/AiAdvisorPage';
import LogisticsPage from './pages/LogisticsPage';
import HelpSupportPage from './pages/HelpSupportPage';

// Protected Route wrappers (Farmer and Consumer only)
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="py-20 text-center text-slate-500 font-medium">Checking authorization...</div>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'farmer' ? '/farmer/dashboard' : '/marketplace'} replace />;
  }
  return children;
};

function AppRoutes() {
  return (
    <div className="flex flex-col min-h-screen bg-[#FAF8F5]">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/mock-signin" element={<MockSignInPage />} />
          <Route path="/help-support" element={<HelpSupportPage />} />
          
          {/* Consumer & Marketplace (Protected - Requires Sign In) */}
          <Route 
            path="/marketplace" 
            element={
              <ProtectedRoute>
                <MarketplacePage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/products/:id" 
            element={
              <ProtectedRoute>
                <ProductDetailPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/cart" 
            element={
              <ProtectedRoute allowedRoles={['consumer']}>
                <CartPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/my-orders" 
            element={
              <ProtectedRoute allowedRoles={['consumer']}>
                <MyOrdersPage />
              </ProtectedRoute>
            } 
          />
          
          {/* Bulk Orders Marketplace & Bidding (Protected - Requires Sign In) */}
          <Route 
            path="/bulk-orders" 
            element={
              <ProtectedRoute>
                <BulkOrdersPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/bulk-orders/:id" 
            element={
              <ProtectedRoute>
                <BulkOrderDetailPage />
              </ProtectedRoute>
            } 
          />

          {/* Farmer Hub */}
          <Route 
            path="/farmer/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['farmer']}>
                <FarmerDashboard />
              </ProtectedRoute>
            } 
          />
          <Route path="/farmer/advisor" element={<AiAdvisorPage />} />
          <Route path="/farmer/logistics" element={<LogisticsPage />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      {/* 24/7 Kisan AI Chatbot for Farmers & Consumers */}
      <PlatformChatbot />
      <Toaster position="top-right" richColors />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
