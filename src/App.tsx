import React from 'react';
import { useApp } from './context/AppContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { LandingPage } from './components/landing/LandingPage';
import { AiAnalysisReport } from './components/analysis/AiAnalysisReport';
import { MarketplaceView } from './components/marketplace/MarketplaceView';
import { QuotationMatrix } from './components/quotations/QuotationMatrix';
import { OrderTracker } from './components/orders/OrderTracker';
import { DashboardView } from './components/dashboard/DashboardView';
import { UploadModal } from './components/upload/UploadModal';
import { AskAiDrawer } from './components/analysis/AskAiDrawer';

export function App() {
  const { activeView } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-charcoal">
      <Navbar />

      <main className="flex-1">
        {activeView === 'landing' && <LandingPage />}
        {activeView === 'analysis' && <AiAnalysisReport />}
        {activeView === 'marketplace' && <MarketplaceView />}
        {activeView === 'quotations' && <QuotationMatrix />}
        {activeView === 'orders' && <OrderTracker />}
        {(activeView === 'dashboard' || activeView === 'admin') && <DashboardView />}
      </main>

      <Footer />

      {/* Global Modals & Drawers */}
      <UploadModal />
      <AskAiDrawer />
    </div>
  );
}

export default App;
