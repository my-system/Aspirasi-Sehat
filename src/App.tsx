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
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Universal Navbar */}
      <TopNavigation />

      {/* Main Mode Body */}
      {mode === 'public' ? (
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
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
      <footer className="no-print border-t border-slate-200 bg-white py-4 px-6 text-center text-xs text-slate-400">
        <p>
          Sistem Pengaduan &amp; Masukan Pengunjung via QR Code &bull; Siap Pasang di Meja Pendaftaran
        </p>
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
