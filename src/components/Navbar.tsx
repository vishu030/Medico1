import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { mockDb } from '../utils/mockDb';
import { ShieldCheck, ShieldAlert, LogOut, Activity, LayoutDashboard, ReceiptText } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { currentUser, logout, activeNav, setActiveNav } = useAuth();
  const [pendingCount, setPendingCount] = useState<number>(0);

  useEffect(() => {
    if (!currentUser) return;
    const updateCount = () => {
      const bills = mockDb.getBills();
      if (currentUser.role === 'doctor') {
        const count = bills.filter(
          (b) => b.doctorUsername === currentUser.username && (b.status === 'pending' || b.status === 'overdue')
        ).length;
        setPendingCount(count);
      } else if (currentUser.role === 'dealer') {
        const count = bills.filter(
          (b) => b.dealerUsername === currentUser.username && (b.status === 'pending' || b.status === 'overdue')
        ).length;
        setPendingCount(count);
      } else {
        const count = bills.filter((b) => b.status === 'pending' || b.status === 'overdue').length;
        setPendingCount(count);
      }
    };

    updateCount();
    const interval = setInterval(updateCount, 2500);
    return () => clearInterval(interval);
  }, [currentUser]);

  if (!currentUser) return null;

  return (
    <header className="header-nav container">
      <div className="nav-bar glass">
        {/* Brand Logo & Main Nav Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <div 
            style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
            onClick={() => setActiveNav('dashboard')}
            title="Medico Home"
          >
            <Activity size={24} color="var(--accent)" />
            <span className="logo-text" style={{ fontSize: '20px', letterSpacing: '-0.03em' }}>
              medico<em>.</em>
            </span>
          </div>

          {/* Navigation Item Group */}
          <nav className="nav-tab-group" aria-label="Main Navigation">
            <button
              id="nav-dashboard-btn"
              className={`nav-tab-btn ${activeNav === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveNav('dashboard')}
              title="Operational Dashboard"
            >
              <LayoutDashboard size={15} />
              <span>Dashboard</span>
            </button>

            <button
              id="nav-accounts-btn"
              className={`nav-tab-btn ${activeNav === 'accounts' ? 'active' : ''}`}
              onClick={() => setActiveNav('accounts')}
              title="Accounts, Bills & Payments"
            >
              <ReceiptText size={15} />
              <span>Accounts</span>
              {pendingCount > 0 && (
                <span className="nav-pending-badge" title={`${pendingCount} pending bills`}>
                  {currentUser.role === 'doctor' ? `${pendingCount} Due` : `${pendingCount} Bills`}
                </span>
              )}
            </button>
          </nav>
        </div>

        {/* User Info & Logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '14px', fontWeight: 600 }}>{currentUser.name}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
              <span className="mono-text" style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-dim)' }}>
                {currentUser.role}
              </span>
              {currentUser.role !== 'admin' && (
                currentUser.isVerified ? (
                  <span className="badge badge-success" style={{ fontSize: '8px', padding: '2px 6px' }}>
                    <ShieldCheck size={10} style={{ marginRight: '2px' }} /> Verified
                  </span>
                ) : (
                  <span className="badge badge-warning" style={{ fontSize: '8px', padding: '2px 6px' }}>
                    <ShieldAlert size={10} style={{ marginRight: '2px' }} /> Pending Approval
                  </span>
                )
              )}
            </div>
          </div>

          <button className="btn btn-small" onClick={logout} title="Log Out">
            <LogOut size={14} />
            <span style={{ marginLeft: '4px' }}>Log Out</span>
          </button>
        </div>
      </div>
    </header>
  );
};

