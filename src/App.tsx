import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { TopNavigation } from './components/common/TopNavigation';
import { ToastContainer } from './components/common/ToastContainer';
import { PublicHeader } from './components/public/PublicHeader';
import { LandingView } from './components/public/LandingView';
import { ComplaintForm } from './components/public/ComplaintForm';
import { SuggestionForm } from './components/public/SuggestionForm';
import { RatingForm } from './components/public/RatingForm';
import { ThankYouView } from './components/public/ThankYouView';
import { TicketTrackerModal } from './components/public/TicketTrackerModal';

import { AdminSidebar } from './components/admin/AdminSidebar';
import { AdminOverview } from './components/admin/AdminOverview';
import { ComplaintManager } from './components/admin/ComplaintManager';
import { SuggestionManager } from './components/admin/SuggestionManager';
import { RatingManager } from './components/admin/RatingManager';
import { ServicePointManager } from './components/admin/ServicePointManager';
import { QRCodeManager } from './components/admin/QRCodeManager';
import { ReportExportManager } from './components/admin/ReportExportManager';
import { StaffManager } from './components/admin/StaffManager';
import { SettingsManager } from './components/admin/SettingsManager';
import { AdminLoginPage } from './components/admin/AdminLoginPage';

const AppContent: React.FC = () => {
  const {
    mode,
    setMode,
    publicPage,
    adminTab,
    currentPath,
    setCurrentPath,
    isAdminAuthenticated,
  } = useApp();

  // If path is /admin/login OR user tries to access admin without authentication
  if (currentPath === '/admin/login' || (mode === 'admin' && !isAdminAuthenticated)) {
    return (
      <>
        <AdminLoginPage
          onLoginSuccess={() => {
            setMode('admin');
            setCurrentPath('/admin');
            window.history.replaceState(null, '', '/admin');
          }}
        />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 relative selection:bg-emerald-500 selection:text-white">
      {/* Subtle modern ambient background decorations for widescreen balance */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[520px] bg-gradient-to-b from-emerald-100/40 via-teal-50/20 to-transparent blur-3xl opacity-70" />
        <div className="absolute top-1/4 -left-48 w-96 h-96 bg-emerald-200/25 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-48 w-96 h-96 bg-teal-200/25 rounded-full blur-3xl" />
      </div>

      {/* Top Universal Navbar */}
      <TopNavigation />

      {/* Main Mode Body */}
      {mode === 'public' ? (
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 transition-all">
          {/* Header visible across landing and public pages */}
          {publicPage === 'landing' && <PublicHeader />}

          {/* Route Content */}
          {publicPage === 'landing' && <LandingView />}
          {publicPage === 'komplain' && <ComplaintForm />}
          {publicPage === 'masukan' && <SuggestionForm />}
          {publicPage === 'rating' && <RatingForm />}
          {publicPage === 'terima-kasih' && <ThankYouView />}

          {/* Ticket Tracker Modal (can be opened anytime from navbar or landing) */}
          <TicketTrackerModal />
        </main>
      ) : (
        /* Admin Dashboard Layout (Protected) */
        <div className="flex-1 flex flex-col lg:flex-row max-w-7xl w-full mx-auto">
          <AdminSidebar />

          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
            {adminTab === 'overview' && <AdminOverview />}
            {adminTab === 'komplain' && <ComplaintManager />}
            {adminTab === 'masukan' && <SuggestionManager />}
            {adminTab === 'rating' && <RatingManager />}
            {adminTab === 'poin-layanan' && <ServicePointManager />}
            {adminTab === 'qr-generator' && <QRCodeManager />}
            {adminTab === 'laporan' && <ReportExportManager />}
            {adminTab === 'staff' && <StaffManager />}
            {adminTab === 'pengaturan' && <SettingsManager />}
          </main>
        </div>
      )}

      {/* Footer */}
      <footer className="no-print border-t border-slate-200 bg-white/90 backdrop-blur-xs py-6 px-4 sm:px-8 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <p className="font-semibold text-slate-700">
              Aspirasi Sehat &bull; Klinik Pratama Rumah Sehat BAZNAS Palu
            </p>
          </div>
          <p className="text-[11px] text-slate-400 text-center sm:text-right">
            Sistem Masukan Layanan Masyarakat &bull; Siap Pasang Standee QR Meja Pelayanan
          </p>
        </div>
      </footer>

      {/* Global Toast Notifications */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
