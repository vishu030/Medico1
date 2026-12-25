import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { RoleSelector } from './components/RoleSelector';
import { LoginRegister } from './pages/LoginRegister';
import { VisitPage } from './pages/VisitPage';
import { DoctorDashboard } from './pages/DoctorDashboard';
import { DealerDashboard } from './pages/DealerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AccountsPage } from './pages/AccountsPage';

const AppContent: React.FC = () => {
  const { currentUser, activeNav, unauthView, setUnauthView } = useAuth();
  const [loginPrefill, setLoginPrefill] = useState<string>('');

  const handleGoToPortal = (prefillUsername?: string) => {
    if (prefillUsername) {
      setLoginPrefill(prefillUsername);
    }
    setUnauthView('login');
  };

  const renderDashboard = () => {
    if (!currentUser) { 
      if (unauthView === 'landing') {
        return <VisitPage onGoToPortal={handleGoToPortal} />;
      }
      return (
        <LoginRegister 
          onViewOverview={() => setUnauthView('landing')} 
          initialUsername={loginPrefill}
        />
      );
    }

    if (activeNav === 'accounts') {
      return <AccountsPage />;
    }

    switch (currentUser.role) {
      case 'doctor':
        return <DoctorDashboard />;
      case 'dealer':
        return <DealerDashboard />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return (
          <LoginRegister 
            onViewOverview={() => setUnauthView('landing')} 
            initialUsername={loginPrefill}
          />
        );
    }
  };

  return (
    <>
      {/* Ambient glassmorphism blobs */}
      <div className="bg-blobs">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
      </div>

      {/* Floating navigation header */}
      <Navbar />

      {/* Primary Dashboard viewport */}
      <main style={{ minHeight: '70vh' }}>
        {renderDashboard()}
      </main>

      {/* Interactive Switchboard helper for testing */}
      <RoleSelector />

      {/* Standardized academic footer */}
      <footer className="container" style={{ marginTop: '80px' }}>
        <div className="glass" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 32px', fontSize: '12.5px', color: 'var(--text-dim)' }}>
          <span>Medico Orthopedics Platform © 2026 · BSc IT Evaluation Demo</span>
          <span className="mono-text" style={{ fontSize: '10px' }}>SYS-REF-2026-MEDICO1</span>
        </div>
      </footer>
    </>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
