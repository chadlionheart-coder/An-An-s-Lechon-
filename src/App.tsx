/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { OrderProvider, useOrders } from './context/OrderContext';
import { Navbar } from './components/layout/Navbar';
import { HeroSection } from './components/customer/HeroSection';
import { MenuModal } from './components/customer/MenuModal';
import { CartDrawer } from './components/customer/CartDrawer';
import { OrderWizardModal } from './components/customer/OrderWizardModal';
import { CustomerOrderTracker } from './components/customer/CustomerOrderTracker';
import { CustomerProfileModal } from './components/customer/CustomerProfileModal';
import { AuthModal } from './components/customer/AuthModal';
import { StaffOperationsDashboard } from './components/admin/StaffOperationsDashboard';
import { OfflineIndicator } from './components/common/OfflineIndicator';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Product } from './types';
import confetti from 'canvas-confetti';

const AppContent: React.FC = () => {
  const { activeRole, setActiveRole } = useAuth();
  const { clearCart } = useOrders();

  const [activeSection, setActiveSection] = useState<'home' | 'menu'>('home');

  // Modal states
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuInitialTab, setMenuInitialTab] = useState<'menu' | 'wood_roasted' | 'rush_capable' | 'metro_cebu'>('menu');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'login' | 'register'>('register');
  const [selectedQuickProduct, setSelectedQuickProduct] = useState<Product | null>(null);
  const [highlightOrderId, setHighlightOrderId] = useState<string | null>(null);

  // Google Maps Platform Quota Defense listener
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  React.useEffect(() => {
    const handler = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  const handleOpenAuth = (tab: 'login' | 'register' = 'register') => {
    setAuthInitialTab(tab);
    setIsAuthOpen(true);
  };

  const handleStartOrder = () => {
    setSelectedQuickProduct(null);
    setIsWizardOpen(true);
  };

  const handleQuickOrder = (product: Product) => {
    setSelectedQuickProduct(product);
    setIsWizardOpen(true);
  };

  const handleOrderSuccess = (orderId: string) => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (e) {
      console.warn('Confetti animation suppressed:', e);
    }
    setHighlightOrderId(orderId);
    setIsTrackerOpen(true);
  };

  const handleNavigate = (section: string) => {
    setActiveSection(section as 'home' | 'menu');
    if (section === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (section === 'menu') {
      setMenuInitialTab('menu');
      setIsMenuOpen(true);
    } else if (section === 'wood_roasted') {
      setMenuInitialTab('wood_roasted');
      setIsMenuOpen(true);
    } else if (section === 'metro_cebu') {
      setMenuInitialTab('metro_cebu');
      setIsMenuOpen(true);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col font-sans selection:bg-red-700 selection:text-white overflow-x-hidden max-w-full w-full">
      {/* Header */}
      <Navbar
        onOpenCart={() => setIsCartOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenOrders={() => setIsTrackerOpen(true)}
        onOpenAuth={() => handleOpenAuth('register')}
        onStartOrder={handleStartOrder}
        activeSection={activeSection}
        onNavigate={handleNavigate}
      />

      {mapsQuotaExceeded && (
        <div className="bg-amber-500 text-stone-950 px-4 py-2 text-xs font-semibold flex items-center justify-between border-b border-amber-600">
          <span>Map rate limit reached. Displaying direct Mandaue kitchen routing coordinates.</span>
          <button
            onClick={() => setMapsQuotaExceeded(false)}
            className="text-stone-900 font-bold hover:underline ml-2 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <main className="flex-1">
        {activeRole === 'customer' ? (
          <div>
            {/* 1. HERO VIEW (Crispy Lechon Centerpiece, Headline, Order Now & View Sizes Buttons, Direct Phone) */}
            <HeroSection
              onStartOrder={handleStartOrder}
              onViewMenu={() => {
                setMenuInitialTab('menu');
                setIsMenuOpen(true);
              }}
            />

            {/* 2. MINIMIZED 1, 2, 3 PROCESS STEPS */}
            <section className="py-6 bg-stone-100/90 border-y border-stone-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-stone-200 shadow-2xs">
                    <div className="w-7 h-7 rounded-lg bg-red-100 text-red-700 flex items-center justify-center font-bold text-xs shrink-0">
                      1
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-stone-900">1. Choose Your Size</h4>
                      <p className="text-[11px] text-stone-500">De Leche (10 pax) to XL (60 pax) and crispy belly</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-stone-200 shadow-2xs">
                    <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs shrink-0">
                      2
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-stone-900">2. Lock In Event Date</h4>
                      <p className="text-[11px] text-stone-500">50% downpayment via GCash, Bank, or Cash</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-stone-200 shadow-2xs">
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0">
                      3
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-stone-900">3. Pick-up or Deliver</h4>
                      <p className="text-[11px] text-stone-500">Free Mandaue pick-up or fast Metro Cebu delivery</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        ) : (
          <StaffOperationsDashboard />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-stone-950 text-stone-400 text-xs py-8 border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-center md:text-left">
            <span className="font-bold text-white">An-An’s Lechon</span>
            <span className="text-stone-600">·</span>
            <span>FBS Compound, Admacor, Maguikay, Mandaue City, Cebu</span>
          </div>

          <div className="flex items-center gap-4 text-stone-500 text-[11px]">
            <span>RA 11967 Compliant</span>
            <span>·</span>
            <span>RA 10173 Privacy</span>
            <span>·</span>
            <button
              onClick={() => setActiveRole(activeRole === 'customer' ? 'operations_manager' : 'customer')}
              className="text-amber-400 hover:underline font-bold cursor-pointer"
            >
              {activeRole === 'customer' ? 'Switch to Staff Operations' : 'Switch to Customer View'}
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <MenuModal
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        onQuickOrder={handleQuickOrder}
        onStartOrder={handleStartOrder}
        initialTab={menuInitialTab}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsWizardOpen(true);
        }}
      />

      <OrderWizardModal
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        initialProduct={selectedQuickProduct}
        onOrderSuccess={handleOrderSuccess}
      />

      <CustomerOrderTracker
        isOpen={isTrackerOpen}
        onClose={() => setIsTrackerOpen(false)}
        selectedOrderId={highlightOrderId}
      />

      <CustomerProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        onProceedToCheckout={() => {
          setIsProfileOpen(false);
          setIsWizardOpen(true);
        }}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        defaultTab={authInitialTab}
      />

      <OfflineIndicator />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <OrderProvider>
          <AppContent />
        </OrderProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
