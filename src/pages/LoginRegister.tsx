import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Activity, ShieldCheck, ShieldAlert, LogIn, UserPlus, ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { Role } from '../utils/mockDb';

interface LoginRegisterProps {
  onViewOverview?: () => void;
  initialUsername?: string;
}

export const LoginRegister: React.FC<LoginRegisterProps> = ({ onViewOverview, initialUsername = '' }) => {
  const { login, register } = useAuth();
  const [isLoginTab, setIsLoginTab] = useState(true);
  
  // Login State
  const [loginUsername, setLoginUsername] = useState(initialUsername);
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    if (initialUsername) {
      setLoginUsername(initialUsername);
      setIsLoginTab(true);
    }
  }, [initialUsername]);

  // Signup State
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<Role>('doctor');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [address, setAddress] = useState('');
  const lat = '19.0028'; // Default Mumbai
  const lng = '72.8421';
  const [signupError, setSignupError] = useState('');
  const [signupSuccess, setSignupSuccess] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!loginUsername.trim()) {
      setLoginError('Please enter a username');
      return;
    }
    const success = await login(loginUsername);
    if (!success) {
      setLoginError('Username not found. Try one of the demo credentials below.');
    }
  };

  const handleQuickLogin = async (uname: string) => {
    setLoginError('');
    await login(uname);
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError('');
    setSignupSuccess(false);

    if (!username.trim() || !fullName.trim() || !address.trim() || !lat || !lng) {
      setSignupError('Please fill out all fields');
      return;
    }

    if (role !== 'admin' && !licenseNumber.trim()) {
      setSignupError(`Please enter your ${role === 'doctor' ? 'Medical Registration Number' : 'Wholesale Device License Number'}`);
      return;
    }

    if (role !== 'admin' && !licenseFile) {
      setSignupError(`Please upload your ${role === 'doctor' ? 'Medical Registration Certificate' : 'Wholesale Device License Certificate'}`);
      return;
    }

    try {
      await register({
        username,
        role,
        name: fullName,
        licenseNumber: role === 'admin' ? undefined : licenseNumber,
        licenseDocument: licenseFile ? licenseFile.name : undefined,
        address,
        lat: parseFloat(lat),
        lng: parseFloat(lng),
      });
      setSignupSuccess(true);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setSignupError(err.message);
      } else {
        setSignupError('Registration failed. Username may already exist.');
      }
    }
  };

  return (
    <div className="container" style={{ minHeight: '85vh', display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '20px', marginBottom: '40px' }}>
      <div className="glass" style={{ width: '100%', maxWidth: '520px', padding: '36px', boxShadow: '0 20px 50px rgba(0,0,0,0.08)' }}>
        
        {/* Optional Back to Overview Header */}
        {onViewOverview && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', paddingBottom: '14px', borderBottom: '1px solid var(--glass-border)' }}>
            <button 
              type="button" 
              className="btn btn-small"
              onClick={onViewOverview}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              id="btn-view-overview-top"
            >
              <ArrowLeft size={14} />
              <span>Platform Overview</span>
            </button>
            <span className="mono-text" style={{ fontSize: '10px', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              PORTAL LOGIN
            </span>
          </div>
        )}

        {/* Logo and Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <Activity size={30} color="var(--accent)" />
            <span className="logo-text" style={{ fontSize: '30px', letterSpacing: '-0.04em' }}>
              medico<em>.</em>
            </span>
          </div>
          <p style={{ fontSize: '13.5px', color: 'var(--text-dim)' }}>
            Orthopedic Implant Sourcing & Emergency Marketplace
          </p>
        </div>

        {/* Tab Headers */}
        <div className="tabs" style={{ justifyContent: 'center' }}>
          <button 
            className={`tab-btn ${isLoginTab ? 'active' : ''}`} 
            onClick={() => { setIsLoginTab(true); setLoginError(''); }}
            style={{ fontSize: '16px' }}
          >
            <LogIn size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
            Log In
          </button>
          <button 
            className={`tab-btn ${!isLoginTab ? 'active' : ''}`} 
            onClick={() => { setIsLoginTab(false); setSignupError(''); }}
            style={{ fontSize: '16px' }}
          >
            <UserPlus size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
            Sign Up
          </button>
        </div>

        {/* Login Form */}
        {isLoginTab ? (
          <form onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label className="form-label">Username</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Enter doctor, dealer, or admin username"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
              />
            </div>

            {loginError && (
              <div className="badge badge-error" style={{ display: 'flex', width: '100%', padding: '10px 14px', marginBottom: '20px', borderRadius: '10px' }}>
                <ShieldAlert size={16} style={{ marginRight: '8px' }} />
                <span>{loginError}</span>
              </div>
            )}

            <button type="submit" className="btn btn-solid" style={{ width: '100%', padding: '12px', fontSize: '15px' }}>
              Log In
            </button>

            {/* Quick Demo Login Grid */}
            <div style={{ marginTop: '32px', borderTop: '1px solid var(--glass-border)', paddingTop: '20px' }}>
              <span className="mono-text" style={{ display: 'block', fontSize: '10px', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 700, marginBottom: '12px', textAlign: 'center' }}>
                ⚡ QUICK PORTAL DEMO ACCESS
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button 
                  type="button" 
                  className="btn btn-small"
                  onClick={() => handleQuickLogin('dr_ananya')}
                  style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px' }}
                >
                  <span style={{ fontWeight: 600 }}>👨‍⚕️ Dr. Ananya Sharma (Doctor)</span>
                  <span className="badge badge-success" style={{ fontSize: '9px' }}>Verified</span>
                </button>
                
                <button 
                  type="button" 
                  className="btn btn-small"
                  onClick={() => handleQuickLogin('devesh_implants')}
                  style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px' }}
                >
                  <span style={{ fontWeight: 600 }}>🏢 Devesh Ortho Supplies (Dealer)</span>
                  <span className="badge badge-success" style={{ fontSize: '9px' }}>Verified</span>
                </button>

                <button 
                  type="button" 
                  className="btn btn-small"
                  onClick={() => handleQuickLogin('dr_rahul')}
                  style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px' }}
                >
                  <span style={{ fontWeight: 600 }}>👨‍⚕️ Dr. Rahul Mehta (Doctor)</span>
                  <span className="badge badge-warning" style={{ fontSize: '9px' }}>Unverified</span>
                </button>

                <button 
                  type="button" 
                  className="btn btn-small"
                  onClick={() => handleQuickLogin('admin')}
                  style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px' }}
                >
                  <span style={{ fontWeight: 600 }}>🛡️ Platform Administrator</span>
                  <span className="badge badge-accent" style={{ fontSize: '9px' }}>Admin</span>
                </button>
              </div>
            </div>
          </form>
        ) : (
          /* Signup Form */
          <form onSubmit={handleSignupSubmit}>
            {signupSuccess ? (
              <div className="badge badge-success" style={{ display: 'flex', width: '100%', padding: '14px', borderRadius: '12px', marginBottom: '20px', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={28} />
                <span style={{ fontWeight: 600, fontSize: '14px', textAlign: 'center' }}>Registration Successful!</span>
                <span style={{ fontSize: '12px', textAlign: 'center', opacity: 0.9 }}>
                  Your account requires administrator verification before you can list inventory or book implants.
                </span>
              </div>
            ) : (
              <>
                <div className="form-group">
                  <label className="form-label">Role Selection</label>
                  <select 
                    className="form-select" 
                    value={role} 
                    onChange={(e) => {
                      setRole(e.target.value as Role);
                      setSignupError('');
                    }}
                  >
                    <option value="doctor">Medical Practitioner (Doctor / Surgeon)</option>
                    <option value="dealer">Implant Supplier / Distributor (Dealer)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Username</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. dr_sharma or apex_supplies"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Full Name / Business Name</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Dr. Vijay Joshi or Joshi Ortho Care"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {role === 'doctor' ? 'Medical Council Registration Number' : 'Wholesale Device License Number'}
                  </label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder={role === 'doctor' ? 'MCI-XXXX-XXXX' : 'WDL-MH-XXXXX'}
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {role === 'doctor' ? 'Upload Registration Certificate (PDF/Image)' : 'Upload Wholesale License (PDF/Image)'}
                  </label>
                  <input 
                    type="file" 
                    className="form-input" 
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        setLicenseFile(e.target.files[0]);
                      }
                    }}
                  />
                  {licenseFile && (
                    <span className="mono-text" style={{ fontSize: '11px', color: 'var(--accent)', display: 'block', marginTop: '6px' }}>
                      Selected: {licenseFile.name} ({(licenseFile.size / 1024).toFixed(1)} KB)
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Address (Hospital / Warehouse Warehouse)</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Hinduja Hospital, Mahim, Mumbai"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>

                {signupError && (
                  <div className="badge badge-error" style={{ display: 'flex', width: '100%', padding: '10px 14px', marginBottom: '20px', borderRadius: '10px' }}>
                    <ShieldAlert size={16} style={{ marginRight: '8px' }} />
                    <span>{signupError}</span>
                  </div>
                )}

                <button type="submit" className="btn btn-solid" style={{ width: '100%', padding: '12px', fontSize: '15px' }}>
                  Submit For Admin Approval
                </button>
              </>
            )}
          </form>
        )}

        {/* Bottom Platform Overview link */}
        {onViewOverview && (
          <div style={{ marginTop: '28px', textAlign: 'center', borderTop: '1px solid var(--glass-border)', paddingTop: '18px' }}>
            <p style={{ fontSize: '12.5px', color: 'var(--text-dim)', marginBottom: '8px' }}>
              Want to see how Medico connects surgeons & certified distributors?
            </p>
            <button 
              type="button"
              className="btn btn-small"
              onClick={onViewOverview}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', fontSize: '13px' }}
              id="btn-view-overview-bottom"
            >
              <Sparkles size={14} color="var(--accent)" />
              <span style={{ fontWeight: 600 }}>Explore Platform Showcase & 5-Min SLA Demo</span>
              <ArrowRight size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
