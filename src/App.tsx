import React from 'react';
import { useApp } from './context/AppContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { LandingPage } from './components/landing/LandingPage';
import { AuthView } from './components/auth/AuthView';
import { AiAnalysisReport } from './components/analysis/AiAnalysisReport';
import { MarketplaceView } from './components/marketplace/MarketplaceView';
import { QuotationMatrix } from './components/quotations/QuotationMatrix';
import { OrderTracker } from './components/orders/OrderTracker';
import { DashboardView } from './components/dashboard/DashboardView';
import { UploadModal } from './components/upload/UploadModal';
import { AskAiDrawer } from './components/analysis/AskAiDrawer';
import { BotpressBridge } from './components/common/BotpressBridge';

export function App() {
  const { activeView, authLoading, isAuthenticated } = useApp();

  const renderView = () => {
    if (authLoading) {
      return (
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-24 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-burgundy border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-mono text-charcoal-muted">Initializing Masna3ak workspace...</p>
        </div>
      );
    }

    if (activeView === 'auth') return <AuthView />;
    if (activeView === 'analysis') return <AiAnalysisReport />;
    if (activeView === 'marketplace') return <MarketplaceView />;

    if (activeView === 'quotations') {
      return isAuthenticated ? <QuotationMatrix /> : <AuthView />;
    }
    if (activeView === 'orders') {
      return isAuthenticated ? <OrderTracker /> : <AuthView />;
    }
    if (activeView === 'dashboard' || activeView === 'admin') {
      return isAuthenticated ? <DashboardView /> : <AuthView />;
    }

    return <LandingPage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-charcoal">
      <Navbar />

      <main className="flex-1">{renderView()}</main>

      <Footer />

      <UploadModal />
      <AskAiDrawer />
      <BotpressBridge />
    </div>
  );
}

export default App;
