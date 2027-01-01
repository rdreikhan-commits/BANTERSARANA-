import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { BottomNavDock, TopNavbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { VehicleDetailModal } from './components/VehicleDetailModal';
import { HomePage } from './pages/HomePage';
import { FleetPage } from './pages/FleetPage';
import { CalculatorBookingPage } from './pages/CalculatorBookingPage';
import { BookingsPage } from './pages/BookingsPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { AboutPage } from './pages/AboutPage';
import { DriverPortalPage } from './pages/DriverPortalPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function AppShell() {
  const { page, toast } = useApp();

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <TopNavbar />

      <main className="flex-1">
        {page === 'home' && <HomePage />}
        {page === 'fleet' && <FleetPage />}
        {page === 'calculator' && <CalculatorBookingPage />}
        {page === 'bookings' && <BookingsPage />}
        {page === 'articles' && <ArticlesPage />}
        {page === 'about' && <AboutPage />}
        {page === 'driver' && <DriverPortalPage />}
        {page === 'admin' && <AdminDashboardPage />}
      </main>

      <Footer />
      <BottomNavDock />
      <AuthModal />
      <VehicleDetailModal />

      {toast && (
        <div className="no-print fixed right-4 bottom-24 z-[80] max-w-sm animate-fade-up rounded-2xl bg-slate-900 px-4 py-3 text-xs font-bold text-white shadow-xl lg:right-6 lg:bottom-6">
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
