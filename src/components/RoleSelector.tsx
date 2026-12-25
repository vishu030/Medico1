import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, Stethoscope, Briefcase, CheckCircle2 } from 'lucide-react';

export const RoleSelector: React.FC = () => {
  const { currentUser } = useAuth();

  if (!currentUser) return null;

  const getRoleDetails = () => {
    switch (currentUser.role) {
      case 'doctor':
        return {
          title: 'Doctor Account',
          icon: <Stethoscope size={16} color="var(--accent)" />,
          color: 'var(--accent)',
          badgeBg: 'rgba(235, 94, 40, 0.1)',
        };
      case 'dealer':
        return {
          title: 'Dealer Account',
          icon: <Briefcase size={16} color="#10b981" />,
          color: '#10b981',
          badgeBg: 'rgba(16, 185, 129, 0.1)',
        };
      case 'admin':
        return {
          title: 'Administrator',
          icon: <Shield size={16} color="#6366f1" />,
          color: '#6366f1',
          badgeBg: 'rgba(99, 102, 241, 0.1)',
        };
      default:
        return {
          title: currentUser.role,
          icon: <Shield size={16} color="var(--text-dim)" />,
          color: 'var(--text-dim)',
          badgeBg: 'rgba(0, 0, 0, 0.05)',
        };
    }
  };

  const details = getRoleDetails();

  return (
    <div 
      className="glass" 
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: 9999,
        padding: '10px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        borderRadius: '14px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
        backgroundColor: 'rgba(255, 255, 255, 0.88)',
        backdropFilter: 'blur(12px)',
        border: `1px solid ${details.color}33`,
      }}
    >
      <div 
        style={{
          width: '34px',
          height: '34px',
          borderRadius: '10px',
          backgroundColor: details.badgeBg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {details.icon}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-main)', lineHeight: 1.2 }}>
            {currentUser.name}
          </span>
          {currentUser.isVerified && (
            <span title="Verified Account" style={{ display: 'inline-flex' }}>
              <CheckCircle2 size={13} color="#10b981" />
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span 
            className="mono-text" 
            style={{ 
              fontSize: '10px', 
              textTransform: 'uppercase', 
              fontWeight: 700, 
              letterSpacing: '0.04em',
              color: details.color 
            }}
          >
            ● {details.title}
          </span>
        </div>
      </div>
    </div>
  );
};

