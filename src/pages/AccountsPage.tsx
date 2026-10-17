import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { mockDb, SurgeryBill, User, PaymentMethod, BillLineItem } from '../utils/mockDb';
import { audioAlert } from '../utils/audioAlert';
import { ThemedDatePicker } from '../components/ThemedDatePicker';
import { 
  CreditCard, 
  Receipt, 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  AlertCircle, 
  Search, 
  Plus, 
  Send, 
  Download, 
  Printer, 
  X, 
  Building2, 
  Stethoscope, 
  ShieldCheck, 
  QrCode, 
  ChevronDown,
  ChevronUp,
  Landmark,
  FileCheck,
  Check
} from 'lucide-react';

export const AccountsPage: React.FC = () => {
  const { currentUser } = useAuth();


  // Primary Data State
  const [bills, setBills] = useState<SurgeryBill[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  // Filtering & Search
  const [activeTab, setActiveTab] = useState<'pending' | 'paid' | 'all'>('pending');
  const [dealerSubTab, setDealerSubTab] = useState<'doctors' | 'bills'>('doctors');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDoctorFilter, setSelectedDoctorFilter] = useState<string>('all');
  const [selectedDealerFilter, setSelectedDealerFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');

  // Modals & Drawers
  const [selectedInvoiceForModal, setSelectedInvoiceForModal] = useState<SurgeryBill | null>(null);
  const [selectedBillForPayment, setSelectedBillForPayment] = useState<SurgeryBill | null>(null);
  const [selectedDoctorForStatement, setSelectedDoctorForStatement] = useState<User | null>(null);
  const [selectedDoctorForPaymentRecord, setSelectedDoctorForPaymentRecord] = useState<User | null>(null);
  const [selectedBillForOfflinePayment, setSelectedBillForOfflinePayment] = useState<SurgeryBill | null>(null);
  const [showCreateBillModal, setShowCreateBillModal] = useState(false);
  const [expandedBillId, setExpandedBillId] = useState<string | null>(null);

  // Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadData = () => {
    const allBills = mockDb.getBills();
    const allUsers = mockDb.getUsers();
    setBills(allBills);
    setUsers(allUsers);
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 3000);
    return () => clearInterval(interval);
  }, []);

  // Format INR currency
  const formatINR = (val: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  // DOCTOR'S METRICS & FILTERED DATA
  const doctorBills = useMemo(() => {
    if (!currentUser) return [];
    return bills.filter(b => b.doctorUsername === currentUser.username);
  }, [bills, currentUser]);

  const doctorPendingBills = useMemo(() => {
    return doctorBills.filter(b => b.status === 'pending' || b.status === 'overdue' || b.status === 'partial');
  }, [doctorBills]);

  const doctorPaidBills = useMemo(() => {
    return doctorBills.filter(b => b.status === 'paid');
  }, [doctorBills]);

  const doctorPendingTotal = useMemo(() => {
    return doctorPendingBills.reduce((acc, curr) => acc + curr.balanceDue, 0);
  }, [doctorPendingBills]);

  const doctorPaidTotal = useMemo(() => {
    return doctorPaidBills.reduce((acc, curr) => acc + curr.amountPaid, 0);
  }, [doctorPaidBills]);

  const doctorOverdueCount = useMemo(() => {
    return doctorPendingBills.filter(b => b.status === 'overdue').length;
  }, [doctorPendingBills]);

  const filteredDoctorBills = useMemo(() => {
    let list = doctorBills;
    if (activeTab === 'pending') {
      list = doctorPendingBills;
    } else if (activeTab === 'paid') {
      list = doctorPaidBills;
    }

    if (selectedDealerFilter !== 'all') {
      list = list.filter(b => b.dealerUsername === selectedDealerFilter);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(b => 
        b.caseReferenceId.toLowerCase().includes(q) ||
        b.surgeryProcedure.toLowerCase().includes(q) ||
        b.dealerName.toLowerCase().includes(q) ||
        b.invoiceNumber.toLowerCase().includes(q) ||
        b.patientHospital.toLowerCase().includes(q)
      );
    }

    return list;
  }, [doctorBills, doctorPendingBills, doctorPaidBills, activeTab, selectedDealerFilter, searchTerm]);

  // DEALER'S METRICS & FILTERED DATA
  const dealerBills = useMemo(() => {
    if (!currentUser) return [];
    return bills.filter(b => b.dealerUsername === currentUser.username);
  }, [bills, currentUser]);

  const dealerDoctors = useMemo(() => {
    return users.filter(u => u.role === 'doctor');
  }, [users]);

  // Calculate doctor-specific ledger for this dealer
  const dealerDoctorLedgers = useMemo(() => {
    return dealerDoctors.map(doc => {
      const docBills = dealerBills.filter(b => b.doctorUsername === doc.username);
      const totalInvoiced = docBills.reduce((acc, b) => acc + b.totalAmount, 0);
      const totalPaid = docBills.reduce((acc, b) => acc + b.amountPaid, 0);
      const pendingBalance = docBills.reduce((acc, b) => acc + b.balanceDue, 0);
      const overdueBills = docBills.filter(b => b.status === 'overdue');
      const pendingBills = docBills.filter(b => b.status === 'pending' || b.status === 'overdue' || b.status === 'partial');
      const paidBills = docBills.filter(b => b.status === 'paid');

      // Latest surgery or payment date
      const latestBill = docBills.sort((a, b) => new Date(b.surgeryDate).getTime() - new Date(a.surgeryDate).getTime())[0];
      const latestPayment = docBills.filter(b => b.paymentDate).sort((a, b) => new Date(b.paymentDate!).getTime() - new Date(a.paymentDate!).getTime())[0];

      return {
        doctor: doc,
        bills: docBills,
        totalInvoiced,
        totalPaid,
        pendingBalance,
        overdueCount: overdueBills.length,
        pendingCount: pendingBills.length,
        paidCount: paidBills.length,
        latestBill,
        latestPayment,
      };
    });
  }, [dealerDoctors, dealerBills]);

  const dealerTotalReceivables = useMemo(() => {
    return dealerBills.reduce((acc, b) => acc + b.balanceDue, 0);
  }, [dealerBills]);

  const dealerTotalCollected = useMemo(() => {
    return dealerBills.reduce((acc, b) => acc + b.amountPaid, 0);
  }, [dealerBills]);

  const dealerDoctorsWithDues = useMemo(() => {
    return dealerDoctorLedgers.filter(l => l.pendingBalance > 0).length;
  }, [dealerDoctorLedgers]);

  const dealerOverdueCount = useMemo(() => {
    return dealerBills.filter(b => b.status === 'overdue').length;
  }, [dealerBills]);

  const filteredDealerBills = useMemo(() => {
    let list = dealerBills;

    if (selectedDoctorFilter !== 'all') {
      list = list.filter(b => b.doctorUsername === selectedDoctorFilter);
    }

    if (selectedStatusFilter !== 'all') {
      list = list.filter(b => b.status === selectedStatusFilter);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(b => 
        b.caseReferenceId.toLowerCase().includes(q) ||
        b.doctorName.toLowerCase().includes(q) ||
        b.surgeryProcedure.toLowerCase().includes(q) ||
        b.invoiceNumber.toLowerCase().includes(q) ||
        b.patientHospital.toLowerCase().includes(q)
      );
    }

    return list;
  }, [dealerBills, selectedDoctorFilter, selectedStatusFilter, searchTerm]);

  const filteredDoctorLedgers = useMemo(() => {
    let list = dealerDoctorLedgers;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(l => 
        l.doctor.name.toLowerCase().includes(q) ||
        (l.doctor.address && l.doctor.address.toLowerCase().includes(q)) ||
        (l.doctor.licenseNumber && l.doctor.licenseNumber.toLowerCase().includes(q))
      );
    }
    return list;
  }, [dealerDoctorLedgers, searchTerm]);

  // Handler: Send Payment Reminder
  const handleSendReminder = (bill: SurgeryBill) => {
    try {
      mockDb.sendPaymentReminder(bill.id);
      audioAlert.playReminderPing();
      loadData();
      showToast(`Payment reminder dispatched to ${bill.doctorName} for ${formatINR(bill.balanceDue)}.`);
    } catch (err: any) {
      showToast(err.message || 'Error sending reminder');
    }
  };

  if (!currentUser) return null;

  return (
    <div className="container" style={{ paddingTop: '10px', paddingBottom: '60px' }}>
      {/* Toast Notice */}
      {toastMessage && (
        <div className="toast-notice">
          <CheckCircle size={18} color="#2D6A4F" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span className="mono-text" style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--accent)', letterSpacing: '0.08em', fontWeight: 600 }}>
            {currentUser.role === 'doctor' ? 'SURGICAL BILLING & EXPENSES' : currentUser.role === 'dealer' ? 'ACCOUNTS RECEIVABLES & SURGEON LEDGERS' : 'PLATFORM RECONCILIATION'}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '36px', letterSpacing: '-0.02em', marginBottom: '6px' }}>
              Accounts & <em>Payments.</em>
            </h1>
            <p style={{ color: 'var(--text-dim)', fontSize: '15px', maxWidth: '720px' }}>
              {currentUser.role === 'doctor'
                ? 'Review itemized pending surgery bills, surgical implant costs, and settle institutional payments directly with verified distributors.'
                : currentUser.role === 'dealer'
                ? 'Manage all verified doctors, monitor pending surgery payments, issue official tax invoices, and reconcile hospital settlements.'
                : 'Platform-wide settlement oversight, escrow transaction logs, and financial reconciliation for medical device distribution.'}
            </p>
          </div>

          {currentUser.role === 'dealer' && (
            <button 
              className="btn btn-solid" 
              onClick={() => setShowCreateBillModal(true)}
              id="dealer-create-bill-btn"
              style={{ padding: '12px 22px' }}
            >
              <Plus size={16} />
              <span>Generate Surgery Bill</span>
            </button>
          )}
        </div>
      </div>

      {/* =========================================================================
          DOCTOR ACCOUNTS VIEW (Focus: Pending Bills of Surgery)
          ========================================================================= */}
      {currentUser.role === 'doctor' && (
        <>
          {/* Executive KPI Stats */}
          <div className="accounts-stat-grid">
            <div className={`glass stat-metric-card ${doctorPendingTotal > 0 ? 'warning-card' : 'success-card'}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span className="mono-text" style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-dim)', letterSpacing: '0.05em' }}>
                  Pending Surgery Dues
                </span>
                <Clock size={18} color={doctorPendingTotal > 0 ? 'var(--status-warning)' : 'var(--status-success)'} />
              </div>
              <div>
                <div className="mono-data" style={{ fontSize: '28px', fontWeight: 700, color: doctorPendingTotal > 0 ? 'var(--accent)' : 'var(--status-success)' }}>
                  {formatINR(doctorPendingTotal)}
                </div>
                <span style={{ fontSize: '12px', color: 'var(--text-dim)', marginTop: '4px', display: 'block' }}>
                  {doctorPendingBills.length} pending surgery {doctorPendingBills.length === 1 ? 'bill' : 'bills'}
                </span>
              </div>
            </div>

            <div className={`glass stat-metric-card ${doctorOverdueCount > 0 ? 'danger-card' : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span className="mono-text" style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-dim)', letterSpacing: '0.05em' }}>
                  Overdue Invoices
                </span>
                <AlertTriangle size={18} color={doctorOverdueCount > 0 ? 'var(--status-error)' : 'var(--text-dim)'} />
              </div>
              <div>
                <div className="mono-data" style={{ fontSize: '28px', fontWeight: 700, color: doctorOverdueCount > 0 ? 'var(--status-error)' : 'var(--text)' }}>
                  {doctorOverdueCount}
                </div>
                <span style={{ fontSize: '12px', color: doctorOverdueCount > 0 ? 'var(--status-error)' : 'var(--text-dim)', marginTop: '4px', display: 'block' }}>
                  {doctorOverdueCount > 0 ? 'Immediate action required' : 'No overdue accounts'}
                </span>
              </div>
            </div>

            <div className="glass stat-metric-card success-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span className="mono-text" style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-dim)', letterSpacing: '0.05em' }}>
                  Total Settled to Date
                </span>
                <CheckCircle size={18} color="var(--status-success)" />
              </div>
              <div>
                <div className="mono-data" style={{ fontSize: '28px', fontWeight: 700, color: 'var(--status-success)' }}>
                  {formatINR(doctorPaidTotal)}
                </div>
                <span style={{ fontSize: '12px', color: 'var(--text-dim)', marginTop: '4px', display: 'block' }}>
                  {doctorPaidBills.length} completed settlements
                </span>
              </div>
            </div>

            <div className="glass stat-metric-card accent-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span className="mono-text" style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-dim)', letterSpacing: '0.05em' }}>
                  Total Surgery Cases
                </span>
                <Receipt size={18} color="var(--accent)" />
              </div>
              <div>
                <div className="mono-data" style={{ fontSize: '28px', fontWeight: 700, color: 'var(--text)' }}>
                  {doctorBills.length}
                </div>
                <span style={{ fontSize: '12px', color: 'var(--text-dim)', marginTop: '4px', display: 'block' }}>
                  Orthopedic procedures billed
                </span>
              </div>
            </div>
          </div>

          {/* Sub-Tabs: Pending Surgery Bills vs Paid Bills vs All */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
            <div className="tabs" style={{ marginBottom: 0, borderBottom: 'none' }}>
              <button 
                id="doc-tab-pending"
                className={`tab-btn ${activeTab === 'pending' ? 'active' : ''}`}
                onClick={() => setActiveTab('pending')}
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <span>Pending Surgery Bills</span>
                <span className="badge badge-warning" style={{ fontSize: '10px', padding: '2px 8px' }}>
                  {doctorPendingBills.length}
                </span>
              </button>

              <button 
                id="doc-tab-paid"
                className={`tab-btn ${activeTab === 'paid' ? 'active' : ''}`}
                onClick={() => setActiveTab('paid')}
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <span>Settled & Paid</span>
                <span className="badge badge-success" style={{ fontSize: '10px', padding: '2px 8px' }}>
                  {doctorPaidBills.length}
                </span>
              </button>

              <button 
                id="doc-tab-all"
                className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
                onClick={() => setActiveTab('all')}
              >
                <span>All Invoices ({doctorBills.length})</span>
              </button>
            </div>

            {/* Search and Dealer Filter */}
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{ position: 'relative', width: '260px' }}>
                <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                <input 
                  type="text"
                  className="form-input"
                  placeholder="Search Case ID or surgery..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ paddingLeft: '36px', paddingRight: '12px', paddingTop: '8px', paddingBottom: '8px', fontSize: '13px' }}
                />
              </div>

              <select
                className="form-select"
                value={selectedDealerFilter}
                onChange={(e) => setSelectedDealerFilter(e.target.value)}
                style={{ width: '180px', paddingTop: '8px', paddingBottom: '8px', fontSize: '13px' }}
              >
                <option value="all">All Dealers</option>
                {Array.from(new Set(doctorBills.map(b => b.dealerName))).map(dName => (
                  <option key={dName} value={doctorBills.find(b => b.dealerName === dName)?.dealerUsername}>
                    {dName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Pending Bills List View */}
          {filteredDoctorBills.length === 0 ? (
            <div className="glass" style={{ padding: '60px 30px', textAlign: 'center', borderRadius: '18px' }}>
              <FileCheck size={48} color="var(--status-success)" style={{ margin: '0 auto 16px' }} />
              <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>
                {activeTab === 'pending' ? 'No Pending Surgery Bills!' : 'No Invoices Found'}
              </h3>
              <p style={{ color: 'var(--text-dim)', fontSize: '14px', maxWidth: '460px', margin: '0 auto' }}>
                {activeTab === 'pending'
                  ? 'All surgical implant and instrumentation bills are completely settled. New surgery bookings will appear here once invoiced by distributors.'
                  : 'No records matched your search criteria.'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {filteredDoctorBills.map((bill) => {
                const isOverdue = bill.status === 'overdue';
                const isPaid = bill.status === 'paid';
                const isExpanded = expandedBillId === bill.id;

                return (
                  <div 
                    key={bill.id} 
                    className={`glass surgery-bill-card ${isOverdue ? 'overdue-border' : isPaid ? 'paid-border' : 'pending-border'}`}
                  >
                    {/* Bill Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '4px' }}>
                          <span className="mono-text" style={{ fontSize: '11px', background: 'rgba(46, 46, 46, 0.08)', padding: '3px 8px', borderRadius: '6px', fontWeight: 600 }}>
                            {bill.caseReferenceId}
                          </span>
                          <span className="mono-text" style={{ fontSize: '11px', color: 'var(--text-dim)' }}>
                            Inv #{bill.invoiceNumber}
                          </span>
                          {isOverdue ? (
                            <span className="badge badge-error" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <span className="pulsing-dot" style={{ width: '6px', height: '6px' }}></span>
                              Overdue Payment
                            </span>
                          ) : isPaid ? (
                            <span className="badge badge-success">
                              <CheckCircle size={11} /> Paid & Settled
                            </span>
                          ) : (
                            <span className="badge badge-warning">
                              <Clock size={11} /> Pending Payment
                            </span>
                          )}
                        </div>
                        <h2 style={{ fontSize: '20px', letterSpacing: '-0.02em', marginTop: '4px' }}>
                          {bill.surgeryProcedure}
                        </h2>
                      </div>

                      {/* Financial Amount */}
                      <div style={{ textAlign: 'right' }}>
                        <span className="mono-text" style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-dim)' }}>
                          {isPaid ? 'Amount Settled' : 'Total Outstanding'}
                        </span>
                        <div className="mono-data" style={{ fontSize: '24px', fontWeight: 700, color: isPaid ? 'var(--status-success)' : 'var(--accent)' }}>
                          {formatINR(isPaid ? bill.amountPaid : bill.balanceDue)}
                        </div>
                        <span style={{ fontSize: '11.5px', color: 'var(--text-dim)' }}>
                          Total Bill: {formatINR(bill.totalAmount)}
                        </span>
                      </div>
                    </div>

                    {/* Middle Info Details */}
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
                      gap: '16px', 
                      padding: '16px 20px', 
                      background: 'rgba(255, 255, 255, 0.45)', 
                      borderRadius: '12px',
                      marginBottom: '16px',
                      fontSize: '13.5px'
                    }}>
                      <div>
                        <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-dim)', fontWeight: 600, display: 'block', marginBottom: '3px' }}>
                          Hospital & OT Unit
                        </span>
                        <span style={{ fontWeight: 600 }}>{bill.patientHospital}</span>
                        <div style={{ fontSize: '12px', color: 'var(--text-dim)', marginTop: '2px' }}>
                          Surgery Date: <span className="mono-text">{bill.surgeryDate}</span>
                        </div>
                      </div>

                      <div>
                        <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-dim)', fontWeight: 600, display: 'block', marginBottom: '3px' }}>
                          Orthopedic Distributor
                        </span>
                        <span style={{ fontWeight: 600 }}>{bill.dealerName}</span>
                        <div style={{ fontSize: '12px', color: 'var(--text-dim)', marginTop: '2px' }}>
                          Due Date: <span className={`mono-text ${isOverdue ? 'color-error' : ''}`} style={{ fontWeight: isOverdue ? 700 : 500, color: isOverdue ? 'var(--status-error)' : 'inherit' }}>
                            {bill.dueDate}
                          </span>
                        </div>
                      </div>

                      <div>
                        <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-dim)', fontWeight: 600, display: 'block', marginBottom: '3px' }}>
                          Payment Status & Terms
                        </span>
                        {isPaid ? (
                          <span style={{ color: 'var(--status-success)', fontWeight: 600 }}>
                            Settled on {bill.paymentDate} via {bill.paymentMethod}
                          </span>
                        ) : (
                          <span style={{ color: isOverdue ? 'var(--status-error)' : 'var(--status-warning)', fontWeight: 600 }}>
                            {isOverdue ? '⚠️ Overdue - Grace Period Expired' : 'Net 30 Days Institutional Credit'}
                          </span>
                        )}
                        {bill.transactionRef && (
                          <div className="mono-text" style={{ fontSize: '10.5px', color: 'var(--text-dim)', marginTop: '2px' }}>
                            Ref: {bill.transactionRef}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Expandable Line Items Preview */}
                    <div style={{ marginBottom: '16px' }}>
                      <button 
                        onClick={() => setExpandedBillId(isExpanded ? null : bill.id)}
                        className="btn btn-small"
                        style={{ background: 'none', border: 'none', padding: '4px 0', color: 'var(--accent)', fontSize: '12px', fontWeight: 600 }}
                      >
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        <span>{isExpanded ? 'Hide' : 'View'} Itemized Implant Breakdown ({bill.items.length} items)</span>
                      </button>

                      {isExpanded && (
                        <div style={{ marginTop: '12px', borderTop: '1px solid var(--glass-border)', paddingTop: '12px' }}>
                          <table style={{ width: '100%', fontSize: '12.5px', borderCollapse: 'collapse' }}>
                            <thead>
                              <tr style={{ color: 'var(--text-dim)', borderBottom: '1px solid var(--glass-border)', textAlign: 'left' }}>
                                <th style={{ padding: '6px 0' }}>Item Description</th>
                                <th style={{ padding: '6px 8px', textAlign: 'center' }}>Category</th>
                                <th style={{ padding: '6px 8px', textAlign: 'center' }}>Qty</th>
                                <th style={{ padding: '6px 8px', textAlign: 'right' }}>Unit Rate</th>
                                <th style={{ padding: '6px 0', textAlign: 'right' }}>Total</th>
                              </tr>
                            </thead>
                            <tbody>
                              {bill.items.map((item, i) => (
                                <tr key={i} style={{ borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
                                  <td style={{ padding: '8px 0', fontWeight: 500 }}>{item.name}</td>
                                  <td style={{ padding: '8px', textAlign: 'center' }}>
                                    <span className="badge badge-neutral" style={{ fontSize: '9px', padding: '1px 6px' }}>
                                      {item.category}
                                    </span>
                                  </td>
                                  <td style={{ padding: '8px', textAlign: 'center' }} className="mono-text">{item.quantity}</td>
                                  <td style={{ padding: '8px', textAlign: 'right' }} className="mono-text">{formatINR(item.unitPrice)}</td>
                                  <td style={{ padding: '8px 0', textAlign: 'right', fontWeight: 600 }} className="mono-text">{formatINR(item.total)}</td>
                                </tr>
                              ))}
                              <tr>
                                <td colSpan={3} style={{ padding: '8px 0', color: 'var(--text-dim)' }}>
                                  OT Sterile Kit & Hand Delivery Fee: {formatINR(bill.otHandlingCharges)} | GST (12%): {formatINR(bill.taxAmount)}
                                </td>
                                <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600 }}>Grand Total:</td>
                                <td style={{ padding: '8px 0', textAlign: 'right', fontWeight: 700, color: 'var(--accent)' }} className="mono-text">
                                  {formatINR(bill.totalAmount)}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    {/* Footer Actions */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderTop: '1px solid var(--glass-border)', paddingTop: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button 
                          className="btn btn-small"
                          onClick={() => setSelectedInvoiceForModal(bill)}
                          title="View Official Tax Invoice"
                        >
                          <FileText size={13} />
                          <span>View Official Invoice</span>
                        </button>

                        <button 
                          className="btn btn-small"
                          onClick={() => showToast(`Query dispatched to ${bill.dealerName} for Case ${bill.caseReferenceId}`)}
                          title="Dispute or query bill charges"
                        >
                          <AlertCircle size={13} />
                          <span>Query Bill</span>
                        </button>
                      </div>

                      <div>
                        {!isPaid && (
                          <button 
                            className="btn btn-solid" 
                            onClick={() => setSelectedBillForPayment(bill)}
                            id={`pay-btn-${bill.id}`}
                            style={{ padding: '10px 22px' }}
                          >
                            <CreditCard size={15} />
                            <span>Pay Bill Now ({formatINR(bill.balanceDue)})</span>
                          </button>
                        )}
                        {isPaid && (
                          <button 
                            className="btn btn-small"
                            onClick={() => setSelectedInvoiceForModal(bill)}
                          >
                            <Printer size={13} />
                            <span>Print Receipt</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* =========================================================================
          DEALER ACCOUNTS VIEW (Focus: All Doctors Lists with Payments & Pending Bills)
          ========================================================================= */}
      {currentUser.role === 'dealer' && (
        <>
          {/* Executive KPI Stats for Dealer */}
          <div className="accounts-stat-grid">
            <div className={`glass stat-metric-card ${dealerTotalReceivables > 0 ? 'warning-card' : 'success-card'}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span className="mono-text" style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-dim)', letterSpacing: '0.05em' }}>
                  Total Receivables Pending
                </span>
                <Clock size={18} color={dealerTotalReceivables > 0 ? 'var(--status-warning)' : 'var(--status-success)'} />
              </div>
              <div>
                <div className="mono-data" style={{ fontSize: '28px', fontWeight: 700, color: dealerTotalReceivables > 0 ? 'var(--accent)' : 'var(--status-success)' }}>
                  {formatINR(dealerTotalReceivables)}
                </div>
                <span style={{ fontSize: '12px', color: 'var(--text-dim)', marginTop: '4px', display: 'block' }}>
                  Across {dealerDoctorsWithDues} surgeons with active dues
                </span>
              </div>
            </div>

            <div className="glass stat-metric-card success-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span className="mono-text" style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-dim)', letterSpacing: '0.05em' }}>
                  Total Revenue Collected
                </span>
                <CheckCircle size={18} color="var(--status-success)" />
              </div>
              <div>
                <div className="mono-data" style={{ fontSize: '28px', fontWeight: 700, color: 'var(--status-success)' }}>
                  {formatINR(dealerTotalCollected)}
                </div>
                <span style={{ fontSize: '12px', color: 'var(--text-dim)', marginTop: '4px', display: 'block' }}>
                  Settled into dealer accounts
                </span>
              </div>
            </div>

            <div className="glass stat-metric-card accent-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span className="mono-text" style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-dim)', letterSpacing: '0.05em' }}>
                  Surgeons in Directory
                </span>
                <Stethoscope size={18} color="var(--accent)" />
              </div>
              <div>
                <div className="mono-data" style={{ fontSize: '28px', fontWeight: 700, color: 'var(--text)' }}>
                  {dealerDoctors.length} Doctors
                </div>
                <span style={{ fontSize: '12px', color: 'var(--text-dim)', marginTop: '4px', display: 'block' }}>
                  Verified hospital orthopedic surgeons
                </span>
              </div>
            </div>

            <div className={`glass stat-metric-card ${dealerOverdueCount > 0 ? 'danger-card' : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span className="mono-text" style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-dim)', letterSpacing: '0.05em' }}>
                  Overdue Bills
                </span>
                <AlertTriangle size={18} color={dealerOverdueCount > 0 ? 'var(--status-error)' : 'var(--text-dim)'} />
              </div>
              <div>
                <div className="mono-data" style={{ fontSize: '28px', fontWeight: 700, color: dealerOverdueCount > 0 ? 'var(--status-error)' : 'var(--text)' }}>
                  {dealerOverdueCount} Invoices
                </div>
                <span style={{ fontSize: '12px', color: dealerOverdueCount > 0 ? 'var(--status-error)' : 'var(--text-dim)', marginTop: '4px', display: 'block' }}>
                  {dealerOverdueCount > 0 ? 'Reminders can be sent below' : 'All accounts within credit terms'}
                </span>
              </div>
            </div>
          </div>

          {/* Dealer Sub-Navigation: Doctors Directory & Payment Ledgers vs All Invoices */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
            <div className="tabs" style={{ marginBottom: 0, borderBottom: 'none' }}>
              <button 
                id="dealer-tab-doctors"
                className={`tab-btn ${dealerSubTab === 'doctors' ? 'active' : ''}`}
                onClick={() => setDealerSubTab('doctors')}
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Stethoscope size={15} />
                <span>All Doctors & Payments ({dealerDoctors.length})</span>
              </button>

              <button 
                id="dealer-tab-bills"
                className={`tab-btn ${dealerSubTab === 'bills' ? 'active' : ''}`}
                onClick={() => setDealerSubTab('bills')}
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <FileText size={15} />
                <span>All Surgery Invoices & Bills ({dealerBills.length})</span>
              </button>
            </div>

            {/* Search Box */}
            <div style={{ position: 'relative', width: '280px' }}>
              <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
              <input 
                type="text"
                className="form-input"
                placeholder={dealerSubTab === 'doctors' ? 'Search surgeon or hospital...' : 'Search Case ID or invoice...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ paddingLeft: '36px', paddingRight: '12px', paddingTop: '8px', paddingBottom: '8px', fontSize: '13px' }}
              />
            </div>
          </div>

          {/* VIEW A: ALL DOCTORS LIST WITH THEIR PAYMENTS & PENDING BILLS */}
          {dealerSubTab === 'doctors' && (
            <div className="doctors-ledger-grid">
              {filteredDoctorLedgers.map((ledger) => {
                const doc = ledger.doctor;
                const hasPending = ledger.pendingBalance > 0;
                const hasOverdue = ledger.overdueCount > 0;

                return (
                  <div 
                    key={doc.username} 
                    className="glass doctor-ledger-card"
                    style={{
                      borderTop: hasOverdue 
                        ? '4px solid var(--status-error)' 
                        : hasPending 
                        ? '4px solid var(--status-warning)' 
                        : '4px solid var(--status-success)'
                    }}
                  >
                    <div>
                      {/* Doctor Profile Header */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                            <h3 style={{ fontSize: '18px', letterSpacing: '-0.02em' }}>{doc.name}</h3>
                            {doc.isVerified && (
                              <span title="Verified Registration">
                                <ShieldCheck size={14} color="var(--status-success)" />
                              </span>
                            )}
                          </div>
                          <span className="mono-text" style={{ fontSize: '11px', color: 'var(--text-dim)' }}>
                            Reg: {doc.licenseNumber || 'MCI-REG-VALID'}
                          </span>
                        </div>

                        {/* Status Badge */}
                        {hasOverdue ? (
                          <span className="badge badge-error" style={{ fontSize: '10px' }}>
                            {ledger.overdueCount} Overdue
                          </span>
                        ) : hasPending ? (
                          <span className="badge badge-warning" style={{ fontSize: '10px' }}>
                            Dues Pending
                          </span>
                        ) : (
                          <span className="badge badge-success" style={{ fontSize: '10px' }}>
                            Settled
                          </span>
                        )}
                      </div>

                      {/* Hospital & Affiliation */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text)', marginBottom: '16px' }}>
                        <Building2 size={14} color="var(--accent)" />
                        <span>{doc.address || 'Hospital Center, Mumbai'}</span>
                      </div>

                      {/* Financial Ledger Summary Cards */}
                      <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(3, 1fr)', 
                        gap: '8px', 
                        background: 'rgba(255, 255, 255, 0.45)', 
                        padding: '12px', 
                        borderRadius: '12px',
                        marginBottom: '16px',
                        textAlign: 'center'
                      }}>
                        <div>
                          <span style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-dim)', display: 'block', marginBottom: '2px' }}>
                            Total Billed
                          </span>
                          <span className="mono-data" style={{ fontSize: '13px', fontWeight: 600 }}>
                            {formatINR(ledger.totalInvoiced)}
                          </span>
                        </div>

                        <div>
                          <span style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-dim)', display: 'block', marginBottom: '2px' }}>
                            Received
                          </span>
                          <span className="mono-data" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--status-success)' }}>
                            {formatINR(ledger.totalPaid)}
                          </span>
                        </div>

                        <div>
                          <span style={{ fontSize: '10px', textTransform: 'uppercase', color: 'var(--text-dim)', display: 'block', marginBottom: '2px' }}>
                            Pending
                          </span>
                          <span className="mono-data" style={{ fontSize: '13px', fontWeight: 700, color: hasPending ? 'var(--accent)' : 'var(--text-dim)' }}>
                            {formatINR(ledger.pendingBalance)}
                          </span>
                        </div>
                      </div>

                      {/* Surgery Bills Count & History */}
                      <div style={{ fontSize: '12px', color: 'var(--text-dim)', marginBottom: '16px', lineHeight: 1.5 }}>
                        <div>
                          Surgeries Billed: <span style={{ fontWeight: 600, color: 'var(--text)' }}>{ledger.bills.length} procedures</span>
                          {' '}({ledger.pendingCount} pending, {ledger.paidCount} settled)
                        </div>
                        {ledger.latestPayment ? (
                          <div>
                            Last Payment: <span className="mono-text">{ledger.latestPayment.paymentDate}</span> ({ledger.latestPayment.paymentMethod})
                          </div>
                        ) : (
                          <div>Last Payment: No settlements recorded yet</div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons for this Doctor */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid var(--glass-border)', paddingTop: '14px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          className="btn btn-small"
                          onClick={() => setSelectedDoctorForStatement(doc)}
                          style={{ flex: 1 }}
                          title="View statement of account and surgery bills"
                        >
                          <FileText size={13} />
                          <span>View Statement</span>
                        </button>

                        <button 
                          className="btn btn-small"
                          onClick={() => setSelectedDoctorForPaymentRecord(doc)}
                          style={{ flex: 1 }}
                          title="Record offline cheque, NEFT or hospital cash"
                        >
                          <Receipt size={13} />
                          <span>Record Payment</span>
                        </button>
                      </div>

                      {hasPending && (
                        <button 
                          className="btn btn-small btn-solid"
                          onClick={() => {
                            const pendingBill = ledger.bills.find(b => b.balanceDue > 0);
                            if (pendingBill) handleSendReminder(pendingBill);
                          }}
                          style={{ width: '100%' }}
                        >
                          <Send size={12} />
                          <span>Send Payment Reminder ({formatINR(ledger.pendingBalance)})</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* VIEW B: ALL SURGERY INVOICES & BILLS (MASTER TABLE) */}
          {dealerSubTab === 'bills' && (
            <div className="glass" style={{ padding: '24px', borderRadius: '18px' }}>
              {/* Table Filters */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <select
                    className="form-select"
                    value={selectedDoctorFilter}
                    onChange={(e) => setSelectedDoctorFilter(e.target.value)}
                    style={{ width: '220px', paddingTop: '8px', paddingBottom: '8px', fontSize: '13px' }}
                  >
                    <option value="all">All Surgeons</option>
                    {dealerDoctors.map(d => (
                      <option key={d.username} value={d.username}>{d.name}</option>
                    ))}
                  </select>

                  <select
                    className="form-select"
                    value={selectedStatusFilter}
                    onChange={(e) => setSelectedStatusFilter(e.target.value)}
                    style={{ width: '160px', paddingTop: '8px', paddingBottom: '8px', fontSize: '13px' }}
                  >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="overdue">Overdue</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>

                <span style={{ fontSize: '12.5px', color: 'var(--text-dim)' }}>
                  Showing {filteredDealerBills.length} surgery {filteredDealerBills.length === 1 ? 'bill' : 'bills'}
                </span>
              </div>

              {/* Table */}
              <div className="table-container" style={{ margin: 0 }}>
                <table className="medico-table" style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th>Invoice & Date</th>
                      <th>Surgeon & Hospital</th>
                      <th>Surgery Case ID</th>
                      <th>Total Invoiced</th>
                      <th>Received</th>
                      <th>Pending Due</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDealerBills.map((bill) => {
                      const isOverdue = bill.status === 'overdue';
                      const isPaid = bill.status === 'paid';

                      return (
                        <tr key={bill.id} className={isOverdue ? 'warning-row' : ''}>
                          <td>
                            <div className="mono-text" style={{ fontWeight: 600, fontSize: '13px' }}>
                              {bill.invoiceNumber}
                            </div>
                            <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>
                              {bill.surgeryDate}
                            </span>
                          </td>

                          <td>
                            <div style={{ fontWeight: 600 }}>{bill.doctorName}</div>
                            <div style={{ fontSize: '11.5px', color: 'var(--text-dim)' }}>
                              {bill.patientHospital.split('(')[0]}
                            </div>
                          </td>

                          <td>
                            <span className="mono-text" style={{ fontSize: '11px', background: 'rgba(46, 46, 46, 0.08)', padding: '2px 6px', borderRadius: '4px' }}>
                              {bill.caseReferenceId}
                            </span>
                            <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginTop: '2px', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {bill.surgeryProcedure}
                            </div>
                          </td>

                          <td className="mono-text" style={{ fontWeight: 600 }}>
                            {formatINR(bill.totalAmount)}
                          </td>

                          <td className="mono-text" style={{ color: 'var(--status-success)' }}>
                            {formatINR(bill.amountPaid)}
                          </td>

                          <td className="mono-text" style={{ fontWeight: 700, color: bill.balanceDue > 0 ? 'var(--accent)' : 'var(--text-dim)' }}>
                            {formatINR(bill.balanceDue)}
                          </td>

                          <td>
                            {isOverdue ? (
                              <span className="badge badge-error" style={{ fontSize: '10px' }}>
                                Overdue
                              </span>
                            ) : isPaid ? (
                              <span className="badge badge-success" style={{ fontSize: '10px' }}>
                                Paid
                              </span>
                            ) : (
                              <span className="badge badge-warning" style={{ fontSize: '10px' }}>
                                Pending
                              </span>
                            )}
                          </td>

                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                              <button 
                                className="btn btn-small"
                                onClick={() => setSelectedInvoiceForModal(bill)}
                                title="View Tax Invoice"
                              >
                                <FileText size={12} />
                              </button>

                              {!isPaid && (
                                <>
                                  <button 
                                    className="btn btn-small"
                                    onClick={() => setSelectedBillForOfflinePayment(bill)}
                                    title="Record payment received"
                                  >
                                    <Receipt size={12} />
                                  </button>

                                  <button 
                                    className="btn btn-small btn-solid"
                                    onClick={() => handleSendReminder(bill)}
                                    title="Send payment reminder"
                                  >
                                    <Send size={12} />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* =========================================================================
          ADMIN ACCOUNTS VIEW
          ========================================================================= */}
      {currentUser.role === 'admin' && (
        <div className="glass" style={{ padding: '32px', borderRadius: '18px' }}>
          <h2 style={{ fontSize: '24px', marginBottom: '16px' }}>
            Platform Billing & Accounts Overview
          </h2>
          <p style={{ color: 'var(--text-dim)', marginBottom: '24px' }}>
            Audited financial data across all registered medical distributors and affiliated hospital orthopedic departments.
          </p>

          <div className="accounts-stat-grid" style={{ marginBottom: '32px' }}>
            <div className="glass stat-metric-card">
              <span className="mono-text" style={{ fontSize: '11px', color: 'var(--text-dim)' }}>Total Platform Volume</span>
              <div className="mono-data" style={{ fontSize: '24px', fontWeight: 700 }}>
                {formatINR(bills.reduce((a, b) => a + b.totalAmount, 0))}
              </div>
            </div>
            <div className="glass stat-metric-card success-card">
              <span className="mono-text" style={{ fontSize: '11px', color: 'var(--text-dim)' }}>Settled Escrow</span>
              <div className="mono-data" style={{ fontSize: '24px', fontWeight: 700, color: 'var(--status-success)' }}>
                {formatINR(bills.reduce((a, b) => a + b.amountPaid, 0))}
              </div>
            </div>
            <div className="glass stat-metric-card warning-card">
              <span className="mono-text" style={{ fontSize: '11px', color: 'var(--text-dim)' }}>Active Receivables</span>
              <div className="mono-data" style={{ fontSize: '24px', fontWeight: 700, color: 'var(--accent)' }}>
                {formatINR(bills.reduce((a, b) => a + b.balanceDue, 0))}
              </div>
            </div>
            <div className="glass stat-metric-card">
              <span className="mono-text" style={{ fontSize: '11px', color: 'var(--text-dim)' }}>Total Surgery Invoices</span>
              <div className="mono-data" style={{ fontSize: '24px', fontWeight: 700 }}>
                {bills.length}
              </div>
            </div>
          </div>

          <table className="medico-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Doctor</th>
                <th>Dealer</th>
                <th>Procedure</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bills.map(b => (
                <tr key={b.id}>
                  <td className="mono-text">{b.invoiceNumber}</td>
                  <td>{b.doctorName}</td>
                  <td>{b.dealerName}</td>
                  <td>{b.surgeryProcedure}</td>
                  <td className="mono-text" style={{ fontWeight: 600 }}>{formatINR(b.totalAmount)}</td>
                  <td>
                    <span className={`badge ${b.status === 'paid' ? 'badge-success' : b.status === 'overdue' ? 'badge-error' : 'badge-warning'}`}>
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* =========================================================================
          MODAL 1: OFFICIAL TAX INVOICE PREVIEW MODAL
          ========================================================================= */}
      {selectedInvoiceForModal && (
        <div className="modal-overlay" onClick={() => setSelectedInvoiceForModal(null)}>
          <div className="invoice-paper" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '90vh', overflowY: 'auto' }}>
            {/* Stamp Watermark */}
            <div className={`invoice-stamp-watermark ${selectedInvoiceForModal.status}`}>
              {selectedInvoiceForModal.status === 'paid' ? 'SETTLED & PAID' : selectedInvoiceForModal.status === 'overdue' ? 'PAYMENT OVERDUE' : 'PAYMENT PENDING'}
            </div>

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
              <div>
                <span className="mono-text" style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent)', fontWeight: 700 }}>
                  TAX INVOICE · MEDICAL DEVICES & SURGICAL IMPLANTS
                </span>
                <h2 style={{ fontSize: '26px', margin: '4px 0 2px' }}>{selectedInvoiceForModal.dealerName}</h2>
                <div style={{ fontSize: '12px', color: '#666', lineHeight: 1.4 }}>
                  Wholesale Drug License: <strong className="mono-text">WDL-MH-82761B</strong> | GSTIN: <strong className="mono-text">27AABCM8276C1Z8</strong><br />
                  Orthopedic Logistics Center, Mumbai, Maharashtra
                </div>
              </div>

              <button 
                onClick={() => setSelectedInvoiceForModal(null)} 
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>

            <hr />

            {/* Bill Details Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', fontSize: '12.5px', marginBottom: '20px' }}>
              <div>
                <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#888', fontWeight: 600 }}>Billed To:</span>
                <div style={{ fontWeight: 700, fontSize: '14px', marginTop: '2px' }}>{selectedInvoiceForModal.doctorName}</div>
                <div style={{ color: '#555' }}>
                  {selectedInvoiceForModal.patientHospital}<br />
                  Medical Council Reg: <span className="mono-text">MCI-2015-87632</span>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div><strong>Invoice No:</strong> <span className="mono-text">{selectedInvoiceForModal.invoiceNumber}</span></div>
                <div><strong>Invoice Date:</strong> <span className="mono-text">{selectedInvoiceForModal.createdAt.split('T')[0]}</span></div>
                <div><strong>Surgery Date:</strong> <span className="mono-text">{selectedInvoiceForModal.surgeryDate}</span></div>
                <div><strong>Case Reference:</strong> <span className="mono-text" style={{ fontWeight: 700 }}>{selectedInvoiceForModal.caseReferenceId}</span></div>
                <div><strong>Due Date:</strong> <span className="mono-text" style={{ color: selectedInvoiceForModal.status === 'overdue' ? '#9B2226' : 'inherit' }}>{selectedInvoiceForModal.dueDate}</span></div>
              </div>
            </div>

            <div style={{ padding: '8px 12px', background: '#F8F7F5', borderRadius: '8px', marginBottom: '16px', fontSize: '12.5px' }}>
              <strong>Surgical Procedure:</strong> {selectedInvoiceForModal.surgeryProcedure}
            </div>

            {/* Itemized Table */}
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', marginBottom: '16px' }}>
              <thead>
                <tr style={{ background: '#2E2E2E', color: '#F1ECE6', textAlign: 'left' }}>
                  <th style={{ padding: '8px 10px' }}>#</th>
                  <th style={{ padding: '8px 10px' }}>Description of Implant / Instrument</th>
                  <th style={{ padding: '8px 10px', textAlign: 'center' }}>HSN</th>
                  <th style={{ padding: '8px 10px', textAlign: 'center' }}>Qty</th>
                  <th style={{ padding: '8px 10px', textAlign: 'right' }}>Rate (₹)</th>
                  <th style={{ padding: '8px 10px', textAlign: 'right' }}>Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                {selectedInvoiceForModal.items.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #EEE' }}>
                    <td style={{ padding: '8px 10px' }}>{idx + 1}</td>
                    <td style={{ padding: '8px 10px', fontWeight: 500 }}>{item.name}</td>
                    <td style={{ padding: '8px 10px', textAlign: 'center' }} className="mono-text">9021.39</td>
                    <td style={{ padding: '8px 10px', textAlign: 'center' }} className="mono-text">{item.quantity}</td>
                    <td style={{ padding: '8px 10px', textAlign: 'right' }} className="mono-text">{formatINR(item.unitPrice)}</td>
                    <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600 }} className="mono-text">{formatINR(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals Summary */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px' }}>
              <div style={{ width: '280px', fontSize: '12.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span style={{ color: '#666' }}>Subtotal:</span>
                  <span className="mono-text">{formatINR(selectedInvoiceForModal.subtotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span style={{ color: '#666' }}>OT Sterile Kit & Logistics:</span>
                  <span className="mono-text">{formatINR(selectedInvoiceForModal.otHandlingCharges)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                  <span style={{ color: '#666' }}>GST ({selectedInvoiceForModal.taxRate}%):</span>
                  <span className="mono-text">{formatINR(selectedInvoiceForModal.taxAmount)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderTop: '2px solid #2E2E2E', fontWeight: 700, fontSize: '14px' }}>
                  <span>Total Bill Amount:</span>
                  <span className="mono-text">{formatINR(selectedInvoiceForModal.totalAmount)}</span>
                </div>
                {selectedInvoiceForModal.amountPaid > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', color: '#2D6A4F' }}>
                    <span>Amount Paid:</span>
                    <span className="mono-text">-{formatINR(selectedInvoiceForModal.amountPaid)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderTop: '1px solid #CCC', fontWeight: 700, color: 'var(--accent)' }}>
                  <span>Balance Due:</span>
                  <span className="mono-text">{formatINR(selectedInvoiceForModal.balanceDue)}</span>
                </div>
              </div>
            </div>

            {/* Footer Terms & Signatures */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid #EEE', paddingTop: '16px', fontSize: '11px', color: '#777' }}>
              <div>
                <strong>Terms & Conditions:</strong><br />
                1. Sterile implants verified and delivered under sterile batch code protocol.<br />
                2. Payments due strictly per hospital consignment agreement terms.<br />
                3. Subject to Mumbai Jurisdiction only.
              </div>

              <div style={{ textAlign: 'center' }}>
                <div style={{ width: '140px', height: '40px', borderBottom: '1px solid #333', marginBottom: '4px' }}></div>
                <span>Authorized Signatory</span>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
              <button 
                className="btn btn-small"
                onClick={() => {
                  window.print();
                }}
              >
                <Printer size={14} />
                <span>Print Invoice</span>
              </button>

              <button 
                className="btn btn-small btn-solid"
                onClick={() => {
                  showToast(`Invoice ${selectedInvoiceForModal.invoiceNumber} downloaded as PDF.`);
                  setSelectedInvoiceForModal(null);
                }}
              >
                <Download size={14} />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 2: DOCTOR SETTLEMENT & CHECKOUT MODAL
          ========================================================================= */}
      {selectedBillForPayment && (
        <DoctorPaymentModal 
          bill={selectedBillForPayment}
          onClose={() => setSelectedBillForPayment(null)}
          onSuccess={(paidBill) => {
            setSelectedBillForPayment(null);
            loadData();
            showToast(`Payment of ${formatINR(paidBill.totalAmount)} successfully processed! Transaction ID: ${paidBill.transactionRef}`);
          }}
        />
      )}

      {/* =========================================================================
          MODAL 3: DEALER RECORD OFFLINE PAYMENT MODAL
          ========================================================================= */}
      {(selectedBillForOfflinePayment || selectedDoctorForPaymentRecord) && (
        <DealerRecordPaymentModal 
          initialBill={selectedBillForOfflinePayment}
          doctor={selectedDoctorForPaymentRecord}
          dealerBills={dealerBills}
          onClose={() => {
            setSelectedBillForOfflinePayment(null);
            setSelectedDoctorForPaymentRecord(null);
          }}
          onSuccess={(bill) => {
            setSelectedBillForOfflinePayment(null);
            setSelectedDoctorForPaymentRecord(null);
            loadData();
            showToast(`Offline payment recorded successfully for ${bill.doctorName}.`);
          }}
        />
      )}

      {/* =========================================================================
          MODAL 4: DEALER GENERATE NEW SURGERY BILL MODAL
          ========================================================================= */}
      {showCreateBillModal && (
        <DealerCreateBillModal 
          doctors={dealerDoctors}
          currentDealer={currentUser}
          onClose={() => setShowCreateBillModal(false)}
          onSuccess={(newBill) => {
            setShowCreateBillModal(false);
            loadData();
            showToast(`Surgery Bill ${newBill.invoiceNumber} issued to ${newBill.doctorName} for ${formatINR(newBill.totalAmount)}.`);
          }}
        />
      )}

      {/* =========================================================================
          MODAL 5: DOCTOR STATEMENT OF ACCOUNT MODAL
          ========================================================================= */}
      {selectedDoctorForStatement && (
        <DoctorStatementModal 
          doctor={selectedDoctorForStatement}
          bills={dealerBills.filter(b => b.doctorUsername === selectedDoctorForStatement.username)}
          dealerName={currentUser.name}
          onClose={() => setSelectedDoctorForStatement(null)}
          onPayClick={(bill) => {
            setSelectedDoctorForStatement(null);
            setSelectedBillForOfflinePayment(bill);
          }}
        />
      )}
    </div>
  );
};

// =============================================================================
// SUB-COMPONENT: DOCTOR PAYMENT CHECKOUT MODAL
// =============================================================================
interface DoctorPaymentModalProps {
  bill: SurgeryBill;
  onClose: () => void;
  onSuccess: (bill: SurgeryBill) => void;
}

const DoctorPaymentModal: React.FC<DoctorPaymentModalProps> = ({ bill, onClose, onSuccess }) => {
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [poNumber, setPoNumber] = useState(`PO-${bill.patientHospital.split(' ')[0]}-2026-${Math.floor(1000 + Math.random() * 9000)}`);
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [utrNumber, setUtrNumber] = useState('');
  const [confirmedBill, setConfirmedBill] = useState<SurgeryBill | null>(null);

  const formatINR = (val: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  };

  const handlePay = () => {
    setIsProcessing(true);

    setTimeout(() => {
      try {
        const ref = method === 'UPI'
          ? `UPI-ICICI-${Date.now().toString().slice(-8)}`
          : method === 'Net Banking'
          ? `NB-${selectedBank.slice(0, 4).toUpperCase()}-${Date.now().toString().slice(-8)}`
          : method === 'Hospital PO / Credit'
          ? poNumber
          : utrNumber || `UTR-${Date.now().toString().slice(-8)}`;

        const updated = mockDb.payBill(bill.id, method, ref);
        audioAlert.playPaymentSuccess();
        setIsProcessing(false);
        setIsSuccess(true);
        setConfirmedBill(updated);
      } catch (err: any) {
        setIsProcessing(false);
        alert(err.message || 'Payment processing failed');
      }
    }, 1200);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="glass modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '540px', padding: '36px' }}>
        {!isSuccess ? (
          <>
            {/* Modal Title */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
              <div>
                <span className="mono-text" style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 600 }}>
                  INSTITUTIONAL SETTLEMENT CHECKOUT
                </span>
                <h2 style={{ fontSize: '24px', marginTop: '2px' }}>Settle Surgery Invoice</h2>
              </div>
              <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            {/* Bill Info Card */}
            <div style={{ background: 'rgba(255, 255, 255, 0.55)', padding: '16px 20px', borderRadius: '14px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '13px', fontWeight: 600 }}>{bill.surgeryProcedure}</span>
                <span className="mono-text" style={{ fontSize: '12px', background: 'rgba(46, 46, 46, 0.08)', padding: '2px 6px', borderRadius: '4px' }}>
                  {bill.caseReferenceId}
                </span>
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--text-dim)', marginBottom: '8px' }}>
                Distributor: <strong>{bill.dealerName}</strong> · Invoice #{bill.invoiceNumber}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid var(--glass-border)', paddingTop: '8px' }}>
                <span style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-dim)', fontWeight: 600 }}>Outstanding Balance Due</span>
                <span className="mono-data" style={{ fontSize: '22px', fontWeight: 700, color: 'var(--accent)' }}>
                  {formatINR(bill.balanceDue)}
                </span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div style={{ marginBottom: '20px' }}>
              <span className="form-label">Select Payment Method:</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                <button 
                  type="button"
                  className={`pay-method-btn ${method === 'UPI' ? 'active' : ''}`}
                  onClick={() => setMethod('UPI')}
                >
                  <QrCode size={18} color={method === 'UPI' ? 'var(--accent)' : 'var(--text-dim)'} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '13px' }}>Instant UPI / QR</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-dim)' }}>GPay, PhonePe, Paytm</div>
                  </div>
                </button>

                <button 
                  type="button"
                  className={`pay-method-btn ${method === 'Net Banking' ? 'active' : ''}`}
                  onClick={() => setMethod('Net Banking')}
                >
                  <Landmark size={18} color={method === 'Net Banking' ? 'var(--accent)' : 'var(--text-dim)'} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '13px' }}>Net Banking</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-dim)' }}>HDFC, ICICI, SBI</div>
                  </div>
                </button>

                <button 
                  type="button"
                  className={`pay-method-btn ${method === 'Hospital PO / Credit' ? 'active' : ''}`}
                  onClick={() => setMethod('Hospital PO / Credit')}
                >
                  <Building2 size={18} color={method === 'Hospital PO / Credit' ? 'var(--accent)' : 'var(--text-dim)'} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '13px' }}>Hospital Credit PO</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-dim)' }}>30-Day Institutional PO</div>
                  </div>
                </button>

                <button 
                  type="button"
                  className={`pay-method-btn ${method === 'NEFT / RTGS' ? 'active' : ''}`}
                  onClick={() => setMethod('NEFT / RTGS')}
                >
                  <CreditCard size={18} color={method === 'NEFT / RTGS' ? 'var(--accent)' : 'var(--text-dim)'} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '13px' }}>NEFT / RTGS Transfer</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-dim)' }}>Bank UTR entry</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Method Details Input */}
            <div style={{ background: 'rgba(255, 255, 255, 0.45)', padding: '16px', borderRadius: '12px', marginBottom: '24px' }}>
              {method === 'UPI' && (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ 
                    display: 'inline-block', 
                    padding: '12px', 
                    background: 'white', 
                    borderRadius: '12px', 
                    boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                    marginBottom: '10px'
                  }}>
                    {/* Simulated SVG QR Code */}
                    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect width="120" height="120" fill="white"/>
                      <rect x="10" y="10" width="30" height="30" rx="4" stroke="#2E2E2E" strokeWidth="4"/>
                      <rect x="18" y="18" width="14" height="14" fill="#7D4047"/>
                      <rect x="80" y="10" width="30" height="30" rx="4" stroke="#2E2E2E" strokeWidth="4"/>
                      <rect x="88" y="18" width="14" height="14" fill="#7D4047"/>
                      <rect x="10" y="80" width="30" height="30" rx="4" stroke="#2E2E2E" strokeWidth="4"/>
                      <rect x="18" y="88" width="14" height="14" fill="#7D4047"/>
                      <rect x="50" y="16" width="20" height="8" fill="#2E2E2E"/>
                      <rect x="52" y="32" width="16" height="6" fill="#2E2E2E"/>
                      <rect x="16" y="52" width="88" height="6" fill="#2E2E2E"/>
                      <rect x="50" y="66" width="20" height="12" fill="#7D4047"/>
                      <rect x="80" y="82" width="14" height="14" fill="#2E2E2E"/>
                      <rect x="100" y="82" width="10" height="28" fill="#2E2E2E"/>
                    </svg>
                  </div>
                  <div className="mono-text" style={{ fontSize: '12px', fontWeight: 600 }}>
                    medico.{bill.dealerUsername}@icici
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>
                    Scan with any UPI App or click Confirm to simulate instant clearance
                  </span>
                </div>
              )}

              {method === 'Net Banking' && (
                <div>
                  <label className="form-label">Choose Bank Portal:</label>
                  <select 
                    className="form-select" 
                    value={selectedBank} 
                    onChange={(e) => setSelectedBank(e.target.value)}
                    style={{ marginBottom: '8px' }}
                  >
                    <option value="HDFC Bank">HDFC Bank Corporate</option>
                    <option value="ICICI Bank">ICICI Bank Corporate Portal</option>
                    <option value="State Bank of India">State Bank of India (e-Pay)</option>
                    <option value="Axis Bank">Axis Corporate Banking</option>
                    <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                  </select>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-dim)' }}>
                    Beneficiary: <strong>{bill.dealerName}</strong> (Escrow Protected)
                  </div>
                </div>
              )}

              {method === 'Hospital PO / Credit' && (
                <div>
                  <label className="form-label">Hospital Purchase Order (PO) Ref #:</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={poNumber} 
                    onChange={(e) => setPoNumber(e.target.value)}
                    placeholder="Enter Hospital PO Number..."
                    style={{ marginBottom: '8px' }}
                  />
                  <div style={{ fontSize: '11.5px', color: 'var(--text-dim)' }}>
                    Hospital Institutional Credit: 30 days clearance guarantee by {bill.patientHospital.split('(')[0]}.
                  </div>
                </div>
              )}

              {method === 'NEFT / RTGS' && (
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-dim)', marginBottom: '8px' }}>
                    Dealer A/C: <strong>984102948172</strong> · IFSC: <strong>HDFC0001042</strong> · Branch: <strong>Parel</strong>
                  </div>
                  <label className="form-label">Bank UTR Transaction Reference:</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={utrNumber} 
                    onChange={(e) => setUtrNumber(e.target.value)}
                    placeholder="e.g. HDFC2026082399120"
                  />
                </div>
              )}
            </div>

            {/* Submit Action */}
            <button 
              className="btn btn-solid" 
              onClick={handlePay}
              disabled={isProcessing}
              style={{ width: '100%', padding: '14px', fontSize: '15px' }}
            >
              {isProcessing ? (
                <>
                  <div className="pulsing-dot" style={{ width: '10px', height: '10px', background: 'white' }}></div>
                  <span>Verifying Escrow & Banking Clearance...</span>
                </>
              ) : (
                <>
                  <CheckCircle size={16} />
                  <span>Confirm Payment of {formatINR(bill.balanceDue)}</span>
                </>
              )}
            </button>
          </>
        ) : (
          /* Payment Success Confirmation View */
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ 
              width: '64px', 
              height: '64px', 
              borderRadius: '50%', 
              background: 'rgba(45, 106, 79, 0.15)', 
              color: 'var(--status-success)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              margin: '0 auto 16px' 
            }}>
              <Check size={36} strokeWidth={3} />
            </div>

            <h2 style={{ fontSize: '24px', marginBottom: '8px' }}>Payment Successful!</h2>
            <p style={{ color: 'var(--text-dim)', fontSize: '14px', marginBottom: '20px' }}>
              Your payment of <strong style={{ color: 'var(--text)' }}>{formatINR(bill.balanceDue)}</strong> for {bill.surgeryProcedure} has been settled and receipt generated.
            </p>

            <div style={{ background: 'rgba(255, 255, 255, 0.5)', padding: '16px', borderRadius: '12px', textAlign: 'left', fontSize: '13px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: 'var(--text-dim)' }}>Transaction Ref:</span>
                <span className="mono-text" style={{ fontWeight: 600 }}>{confirmedBill?.transactionRef}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: 'var(--text-dim)' }}>Payment Method:</span>
                <span style={{ fontWeight: 600 }}>{method}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-dim)' }}>Status:</span>
                <span className="badge badge-success" style={{ fontSize: '10px' }}>Settled & Clear</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                className="btn btn-small"
                onClick={() => {
                  if (confirmedBill) onSuccess(confirmedBill);
                }}
                style={{ flex: 1, padding: '12px' }}
              >
                <span>Return to Accounts</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// =============================================================================
// SUB-COMPONENT: DEALER RECORD OFFLINE PAYMENT MODAL
// =============================================================================
interface DealerRecordPaymentModalProps {
  initialBill: SurgeryBill | null;
  doctor: User | null;
  dealerBills: SurgeryBill[];
  onClose: () => void;
  onSuccess: (bill: SurgeryBill) => void;
}

const DealerRecordPaymentModal: React.FC<DealerRecordPaymentModalProps> = ({ 
  initialBill, 
  doctor, 
  dealerBills, 
  onClose, 
  onSuccess 
}) => {
  // Find applicable bills
  const applicableBills = useMemo(() => {
    if (initialBill) return [initialBill];
    if (doctor) return dealerBills.filter(b => b.doctorUsername === doctor.username && b.balanceDue > 0);
    return dealerBills.filter(b => b.balanceDue > 0);
  }, [initialBill, doctor, dealerBills]);

  const [selectedBillId, setSelectedBillId] = useState<string>(
    initialBill ? initialBill.id : applicableBills[0]?.id || ''
  );

  const activeBill = applicableBills.find(b => b.id === selectedBillId) || applicableBills[0];

  const [amount, setAmount] = useState<number>(activeBill ? activeBill.balanceDue : 0);
  const [method, setMethod] = useState<PaymentMethod>('Cheque');
  const [refNumber, setRefNumber] = useState(`CHQ-${Math.floor(100000 + Math.random() * 900000)}`);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (activeBill) {
      setAmount(activeBill.balanceDue);
    }
  }, [activeBill]);

  const formatINR = (val: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBill) return;
    try {
      const updated = mockDb.recordOfflinePayment(activeBill.id, Number(amount), method, `${notes} (Ref: ${refNumber})`);
      audioAlert.playPaymentSuccess();
      onSuccess(updated);
    } catch (err: any) {
      alert(err.message || 'Error recording payment');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="glass modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px', padding: '36px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div>
            <span className="mono-text" style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 600 }}>
              RECORD SETTLEMENT / OFFLINE PAYMENT
            </span>
            <h2 style={{ fontSize: '22px', marginTop: '2px' }}>Record Doctor Payment</h2>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {!activeBill ? (
          <div style={{ textAlign: 'center', padding: '30px 0' }}>
            <p style={{ color: 'var(--text-dim)' }}>No outstanding bills found for this surgeon.</p>
            <button className="btn btn-small" onClick={onClose} style={{ marginTop: '16px' }}>Close</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Surgery Bill to Credit:</label>
              <select 
                className="form-select"
                value={selectedBillId}
                onChange={(e) => setSelectedBillId(e.target.value)}
              >
                {applicableBills.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.doctorName} · {b.caseReferenceId} ({formatINR(b.balanceDue)} due)
                  </option>
                ))}
              </select>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.5)', padding: '12px 16px', borderRadius: '10px', marginBottom: '16px', fontSize: '13px' }}>
              <div>Procedure: <strong>{activeBill.surgeryProcedure}</strong></div>
              <div>Current Balance Due: <strong className="mono-text" style={{ color: 'var(--accent)' }}>{formatINR(activeBill.balanceDue)}</strong></div>
            </div>

            <div className="form-group">
              <label className="form-label">Payment Amount (₹):</label>
              <input 
                type="number"
                className="form-input mono-text"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                max={activeBill.balanceDue}
                min={1}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Payment Mode:</label>
              <select 
                className="form-select"
                value={method}
                onChange={(e) => setMethod(e.target.value as PaymentMethod)}
              >
                <option value="Cheque">Bank Cheque / Draft</option>
                <option value="NEFT / RTGS">Direct NEFT / RTGS / IMPS</option>
                <option value="Hospital PO / Credit">Hospital Account PO Release</option>
                <option value="Cash">Cash Receipt at Hospital OT</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Cheque # / UTR / Deposit Reference:</label>
              <input 
                type="text"
                className="form-input mono-text"
                value={refNumber}
                onChange={(e) => setRefNumber(e.target.value)}
                placeholder="e.g. CHQ-882103"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Internal Notes / Settlement Remarks:</label>
              <input 
                type="text"
                className="form-input"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Deposited in HDFC Current A/C"
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
              <button type="button" className="btn btn-small" onClick={onClose} style={{ flex: 1 }}>
                Cancel
              </button>
              <button type="submit" className="btn btn-small btn-solid" style={{ flex: 1 }}>
                Record Payment Entry
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

// =============================================================================
// SUB-COMPONENT: DEALER GENERATE NEW SURGERY BILL MODAL
// =============================================================================
interface DealerCreateBillModalProps {
  doctors: User[];
  currentDealer: User;
  onClose: () => void;
  onSuccess: (bill: SurgeryBill) => void;
}

const DealerCreateBillModal: React.FC<DealerCreateBillModalProps> = ({ doctors, currentDealer, onClose, onSuccess }) => {
  const [selectedDoctorUsername, setSelectedDoctorUsername] = useState(doctors[0]?.username || '');
  const [caseReferenceId, setCaseReferenceId] = useState(`CASE-2026-${Math.floor(1000 + Math.random() * 9000)}B`);
  const [surgeryProcedure, setSurgeryProcedure] = useState('Total Hip Replacement Arthroplasty (THA)');
  const [patientHospital, setPatientHospital] = useState(doctors[0]?.address || 'Lilavati Hospital, Bandra');
  const [surgeryDate, setSurgeryDate] = useState('2026-08-23');
  const [dueDate, setDueDate] = useState('2026-09-22');
  const [handlingCharges, setHandlingCharges] = useState(2500);

  // Dynamic Line Items
  const [items, setItems] = useState<BillLineItem[]>([
    { name: 'Titanium Bipolar Femoral Stem Size 11', category: 'implant', quantity: 1, unitPrice: 28000, total: 28000 },
    { name: 'Modular Femoral Head 36mm', category: 'implant', quantity: 1, unitPrice: 16000, total: 16000 },
    { name: 'High-Torque Reamer & Instrument Tray Rental', category: 'instrumentation', quantity: 1, unitPrice: 3500, total: 3500 },
  ]);

  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');

  // Handle doctor selection change to auto-fill hospital
  const handleDoctorChange = (username: string) => {
    setSelectedDoctorUsername(username);
    const doc = doctors.find(d => d.username === username);
    if (doc?.address) {
      setPatientHospital(doc.address);
    }
  };

  const handleAddItem = () => {
    if (!newItemName || !newItemPrice) return;
    const price = parseFloat(newItemPrice);
    if (isNaN(price)) return;
    setItems([
      ...items,
      {
        name: newItemName,
        category: 'implant',
        quantity: 1,
        unitPrice: price,
        total: price,
      }
    ]);
    setNewItemName('');
    setNewItemPrice('');
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const subtotal = items.reduce((acc, it) => acc + it.total, 0);
  const taxRate = 12;
  const taxAmount = Math.round(subtotal * (taxRate / 100));
  const totalAmount = subtotal + handlingCharges + taxAmount;

  const formatINR = (val: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const doc = doctors.find(d => d.username === selectedDoctorUsername);
    if (!doc) return;

    try {
      const newBill = mockDb.createBill({
        invoiceNumber: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        caseReferenceId,
        doctorUsername: doc.username,
        doctorName: doc.name,
        dealerUsername: currentDealer.username,
        dealerName: currentDealer.name,
        patientHospital,
        surgeryProcedure,
        surgeryDate,
        dueDate,
        items,
        subtotal,
        taxRate,
        taxAmount,
        otHandlingCharges: handlingCharges,
        totalAmount,
        amountPaid: 0,
        balanceDue: totalAmount,
        status: 'pending',
        notes: 'Dispatched via Medico Orthopedic Consignment network. 30 days institutional terms.',
      });

      audioAlert.playPaymentSuccess();
      onSuccess(newBill);
    } catch (err: any) {
      alert(err.message || 'Failed to create bill');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="glass modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px', padding: '36px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div>
            <span className="mono-text" style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 600 }}>
              DISPATCH OFFICIAL SURGERY INVOICE
            </span>
            <h2 style={{ fontSize: '24px', marginTop: '2px' }}>Generate Surgery Bill</h2>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleCreate}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Operating Surgeon:</label>
              <select 
                className="form-select"
                value={selectedDoctorUsername}
                onChange={(e) => handleDoctorChange(e.target.value)}
              >
                {doctors.map(d => (
                  <option key={d.username} value={d.username}>{d.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Case Reference ID:</label>
              <input 
                type="text" 
                className="form-input mono-text" 
                value={caseReferenceId} 
                onChange={(e) => setCaseReferenceId(e.target.value)} 
                required 
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Surgical Procedure Name:</label>
            <input 
              type="text" 
              className="form-input" 
              value={surgeryProcedure} 
              onChange={(e) => setSurgeryProcedure(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Patient Hospital & OT Unit:</label>
            <input 
              type="text" 
              className="form-input" 
              value={patientHospital} 
              onChange={(e) => setPatientHospital(e.target.value)} 
              required 
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Surgery Date:</label>
              <ThemedDatePicker 
                value={surgeryDate} 
                onChange={setSurgeryDate} 
                placeholder="YYYY-MM-DD"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Payment Due Date (Credit):</label>
              <ThemedDatePicker 
                value={dueDate} 
                onChange={setDueDate} 
                placeholder="YYYY-MM-DD"
              />
            </div>
          </div>

          {/* Itemized Lines */}
          <div style={{ marginBottom: '20px' }}>
            <label className="form-label">Itemized Surgical Implants & Instrumentation:</label>
            <div style={{ background: 'rgba(255, 255, 255, 0.45)', padding: '12px', borderRadius: '12px', marginBottom: '10px' }}>
              {items.map((it, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid rgba(0,0,0,0.05)', fontSize: '12.5px' }}>
                  <span>{it.name}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="mono-text" style={{ fontWeight: 600 }}>{formatINR(it.total)}</span>
                    <button type="button" onClick={() => handleRemoveItem(idx)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--status-error)' }}>
                      <X size={14} />
                    </button>
                  </div>
                </div>
              ))}

              {/* Add Line Item */}
              <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                <input 
                  type="text"
                  className="form-input"
                  placeholder="Add item (e.g. Pedicle Screw 6.5mm)"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  style={{ fontSize: '12.5px', padding: '8px 12px' }}
                />
                <input 
                  type="number"
                  className="form-input mono-text"
                  placeholder="Price (₹)"
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(e.target.value)}
                  style={{ width: '110px', fontSize: '12.5px', padding: '8px 12px' }}
                />
                <button type="button" className="btn btn-small" onClick={handleAddItem}>
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Calculations Breakdown */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: '12.5px' }}>
              <div style={{ width: '240px', lineHeight: 1.6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-dim)' }}>Subtotal:</span>
                  <span className="mono-text">{formatINR(subtotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '4px 0' }}>
                  <span style={{ color: 'var(--text-dim)' }}>Sterile OT Delivery (₹):</span>
                  <input 
                    type="number"
                    className="form-input mono-text"
                    value={handlingCharges}
                    onChange={(e) => setHandlingCharges(Number(e.target.value) || 0)}
                    style={{ width: '90px', padding: '2px 6px', textAlign: 'right', fontSize: '12px' }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-dim)' }}>GST (12%):</span>
                  <span className="mono-text">{formatINR(taxAmount)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--glass-border)', paddingTop: '4px', fontWeight: 700, color: 'var(--accent)' }}>
                  <span>Grand Total:</span>
                  <span className="mono-text">{formatINR(totalAmount)}</span>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" className="btn btn-small" onClick={onClose} style={{ flex: 1 }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-small btn-solid" style={{ flex: 1 }}>
              Issue & Dispatch Invoice ({formatINR(totalAmount)})
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// =============================================================================
// SUB-COMPONENT: DOCTOR STATEMENT OF ACCOUNT MODAL
// =============================================================================
interface DoctorStatementModalProps {
  doctor: User;
  bills: SurgeryBill[];
  dealerName: string;
  onClose: () => void;
  onPayClick: (bill: SurgeryBill) => void;
}

const DoctorStatementModal: React.FC<DoctorStatementModalProps> = ({ doctor, bills, dealerName, onClose, onPayClick }) => {
  const formatINR = (val: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  };

  const totalInvoiced = bills.reduce((a, b) => a + b.totalAmount, 0);
  const totalPaid = bills.reduce((a, b) => a + b.amountPaid, 0);
  const balanceDue = bills.reduce((a, b) => a + b.balanceDue, 0);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="glass modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '680px', padding: '36px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div>
            <span className="mono-text" style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 600 }}>
              OFFICIAL STATEMENT OF ACCOUNT · FY 2026-27
            </span>
            <h2 style={{ fontSize: '24px', marginTop: '2px' }}>{doctor.name}</h2>
            <div style={{ fontSize: '12px', color: 'var(--text-dim)' }}>
              Affiliation: {doctor.address} | Registration: {doctor.licenseNumber} | Consignment Partner: {dealerName}
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {/* Ledger Summary Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '24px' }}>
          <div className="glass" style={{ padding: '14px', borderRadius: '12px', textAlign: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Total Debits (Billed)</span>
            <div className="mono-data" style={{ fontSize: '18px', fontWeight: 700 }}>{formatINR(totalInvoiced)}</div>
          </div>
          <div className="glass" style={{ padding: '14px', borderRadius: '12px', textAlign: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Total Credits (Paid)</span>
            <div className="mono-data" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--status-success)' }}>{formatINR(totalPaid)}</div>
          </div>
          <div className="glass" style={{ padding: '14px', borderRadius: '12px', textAlign: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Closing Balance Due</span>
            <div className="mono-data" style={{ fontSize: '18px', fontWeight: 700, color: balanceDue > 0 ? 'var(--accent)' : 'var(--status-success)' }}>
              {formatINR(balanceDue)}
            </div>
          </div>
        </div>

        {/* Running Ledger Table */}
        <h3 style={{ fontSize: '16px', marginBottom: '10px' }}>Surgery Billing History</h3>
        <table className="medico-table" style={{ fontSize: '12px' }}>
          <thead>
            <tr>
              <th>Date</th>
              <th>Case / Inv #</th>
              <th>Procedure</th>
              <th>Billed</th>
              <th>Paid</th>
              <th>Balance</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {bills.map(b => (
              <tr key={b.id}>
                <td className="mono-text">{b.surgeryDate}</td>
                <td>
                  <div className="mono-text" style={{ fontWeight: 600 }}>{b.invoiceNumber}</div>
                  <span style={{ fontSize: '10px', color: 'var(--text-dim)' }}>{b.caseReferenceId}</span>
                </td>
                <td>{b.surgeryProcedure}</td>
                <td className="mono-text">{formatINR(b.totalAmount)}</td>
                <td className="mono-text" style={{ color: 'var(--status-success)' }}>{formatINR(b.amountPaid)}</td>
                <td className="mono-text" style={{ fontWeight: 700, color: b.balanceDue > 0 ? 'var(--accent)' : 'inherit' }}>
                  {formatINR(b.balanceDue)}
                </td>
                <td>
                  {b.balanceDue > 0 ? (
                    <button 
                      className="btn btn-small"
                      onClick={() => onPayClick(b)}
                      style={{ fontSize: '11px', padding: '3px 8px' }}
                    >
                      Record Pay
                    </button>
                  ) : (
                    <span className="badge badge-success" style={{ fontSize: '9px' }}>Paid</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
          <button className="btn btn-small" onClick={() => window.print()}>
            <Printer size={13} />
            <span>Print Statement</span>
          </button>
          <button className="btn btn-small btn-solid" onClick={onClose}>
            <span>Done</span>
          </button>
        </div>
      </div>
    </div>
  );
};
