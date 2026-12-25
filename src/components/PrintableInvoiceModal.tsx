import React, { useState, useRef } from 'react';
import { 
  Printer, 
  Download, 
  X, 
  FileText, 
  CheckCircle2, 
  Stethoscope,
  CreditCard
} from 'lucide-react';
import { SurgeryBill } from '../utils/mockDb';

interface PrintableInvoiceModalProps {
  bill: SurgeryBill;
  initialMode?: 'slip' | 'invoice';
  onClose: () => void;
  onPayClick?: (bill: SurgeryBill) => void;
}

// Format INR currency
function formatINR(val: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(val);
}

// Convert number to Indian words
function numberToIndianWords(num: number): string {
  const a = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
  ];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function inWords(n: number): string {
    if (n === 0) return '';
    if (n < 20) return a[n] + ' ';
    if (n < 100) return b[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + a[n % 10] : '') + ' ';
    if (n < 1000) return a[Math.floor(n / 100)] + ' Hundred ' + inWords(n % 100);
    if (n < 100000) return inWords(Math.floor(n / 1000)) + 'Thousand ' + inWords(n % 1000);
    if (n < 10000000) return inWords(Math.floor(n / 100000)) + 'Lakh ' + inWords(n % 100000);
    return inWords(Math.floor(n / 10000000)) + 'Crore ' + inWords(n % 10000000);
  }

  const result = inWords(Math.round(num)).trim();
  return result ? `${result} Rupees Only` : 'Zero Rupees Only';
}

// Format friendly date
function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

// Simulated SVG Barcode Component
const BarcodeSVG: React.FC<{ code: string }> = ({ code }) => {
  // Generate deterministic bar widths based on code
  const barPattern = [];
  let seed = 0;
  for (let i = 0; i < code.length; i++) {
    seed += code.charCodeAt(i);
  }
  
  // Create 45 bars with varied widths
  for (let i = 0; i < 48; i++) {
    const isThick = ((seed * (i + 1)) % 7) > 3;
    barPattern.push(isThick ? 3 : 1.5);
  }

  return (
    <div style={{ textAlign: 'center', display: 'inline-block' }}>
      <svg width="180" height="36" viewBox="0 0 180 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="180" height="36" fill="white" />
        {/* Guard bars left */}
        <rect x="6" y="2" width="2" height="32" fill="#111" />
        <rect x="10" y="2" width="2" height="32" fill="#111" />
        
        {/* Dynamic Bars */}
        {barPattern.map((width, idx) => {
          const x = 16 + idx * 3.1;
          const isHidden = (idx % 4 === 1 && (idx + seed) % 3 === 0);
          if (isHidden) return null;
          return (
            <rect 
              key={idx} 
              x={x} 
              y={2} 
              width={Math.min(width, 2.5)} 
              height={32} 
              fill="#111" 
            />
          );
        })}

        {/* Guard bars right */}
        <rect x="168" y="2" width="2" height="32" fill="#111" />
        <rect x="172" y="2" width="2" height="32" fill="#111" />
      </svg>
      <div style={{ 
        fontFamily: 'monospace', 
        fontSize: '9.5px', 
        letterSpacing: '2px', 
        color: '#333', 
        marginTop: '1px' 
      }}>
        *{code}*
      </div>
    </div>
  );
};

// Simulated SVG QR Code Component
const QRCodeSVG: React.FC<{ value: string }> = ({ value }) => {
  return (
    <div style={{ textAlign: 'center', display: 'inline-block' }} title={`Scan to verify: ${value}`}>
      <div style={{ 
        padding: '6px', 
        background: '#FFFFFF', 
        borderRadius: '6px', 
        border: '1px solid #E0E0E0',
        display: 'inline-block'
      }}>
        <svg width="68" height="68" viewBox="0 0 68 68" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="68" height="68" fill="white"/>
          {/* Corner finder 1 */}
          <rect x="4" y="4" width="20" height="20" rx="3" stroke="#1A1A1A" strokeWidth="3"/>
          <rect x="9" y="9" width="10" height="10" fill="#7D4047"/>
          {/* Corner finder 2 */}
          <rect x="44" y="4" width="20" height="20" rx="3" stroke="#1A1A1A" strokeWidth="3"/>
          <rect x="49" y="9" width="10" height="10" fill="#7D4047"/>
          {/* Corner finder 3 */}
          <rect x="4" y="44" width="20" height="20" rx="3" stroke="#1A1A1A" strokeWidth="3"/>
          <rect x="9" y="49" width="10" height="10" fill="#7D4047"/>
          {/* Data modules */}
          <rect x="28" y="8" width="12" height="4" fill="#1A1A1A"/>
          <rect x="28" y="16" width="8" height="6" fill="#1A1A1A"/>
          <rect x="8" y="28" width="52" height="4" fill="#1A1A1A"/>
          <rect x="28" y="36" width="12" height="12" fill="#7D4047"/>
          <rect x="44" y="32" width="6" height="8" fill="#1A1A1A"/>
          <rect x="54" y="36" width="10" height="16" fill="#1A1A1A"/>
          <rect x="30" y="52" width="8" height="12" fill="#1A1A1A"/>
          <rect x="44" y="48" width="16" height="6" fill="#1A1A1A"/>
          {/* Center Caduceus / Plus Emblem */}
          <rect x="32" y="30" width="4" height="8" fill="#FFFFFF"/>
          <rect x="30" y="32" width="8" height="4" fill="#FFFFFF"/>
        </svg>
      </div>
      <div style={{ fontSize: '8px', color: '#666', marginTop: '2px', fontFamily: 'monospace' }}>
        SCAN TO VERIFY
      </div>
    </div>
  );
};

export const PrintableInvoiceModal: React.FC<PrintableInvoiceModalProps> = ({
  bill,
  initialMode = 'slip',
  onClose,
  onPayClick
}) => {
  const [mode, setMode] = useState<'slip' | 'invoice'>(initialMode);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfToast, setPdfToast] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const isPaid = bill.status === 'paid';
  const isOverdue = bill.status === 'overdue';
  const hospitalName = bill.patientHospital.split('(')[0].trim();
  const otRoom = bill.patientHospital.includes('(') 
    ? bill.patientHospital.substring(bill.patientHospital.indexOf('(') + 1).replace(')', '') 
    : 'OT-Main Suite';

  // Real Print Handler
  const handlePrint = () => {
    window.print();
  };

  // Real Download PDF Handler using jsPDF and html2canvas
  const handleDownloadPdf = async () => {
    if (!contentRef.current) return;
    setIsGeneratingPdf(true);

    try {
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');

      const canvas = await html2canvas(contentRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#FFFFFF'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = 210;
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);

      const fileName = `${mode === 'slip' ? 'Hospital_Slip' : 'Tax_Invoice'}_${bill.invoiceNumber}_${bill.caseReferenceId}.pdf`;
      pdf.save(fileName);

      setPdfToast(`Receipt downloaded: ${fileName}`);
      setTimeout(() => setPdfToast(null), 3500);
    } catch (err) {
      console.error('PDF generation error:', err);
      // Fallback to print
      window.print();
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="modal-overlay printable-modal-overlay" onClick={onClose}>
      <div 
        className="printable-document-sheet" 
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#FFFFFF',
          color: '#1A1A1A',
          borderRadius: '16px',
          maxWidth: '820px',
          width: '100%',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.25)',
          overflow: 'hidden',
          fontFamily: "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, sans-serif"
        }}
      >
        {/* ===================================================================
            MODAL ACTION TOOLBAR (Hidden when printed)
            =================================================================== */}
        <div 
          className="no-print" 
          style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            padding: '16px 24px', 
            background: '#2E2E2E', 
            color: '#F1ECE6',
            borderBottom: '1px solid #444',
            flexWrap: 'wrap',
            gap: '12px'
          }}
        >
          {/* Format Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#B5ABA1', fontWeight: 600 }}>
              Layout:
            </span>
            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.1)', padding: '3px', borderRadius: '8px' }}>
              <button
                type="button"
                onClick={() => setMode('slip')}
                style={{
                  background: mode === 'slip' ? 'var(--accent)' : 'transparent',
                  color: mode === 'slip' ? '#FFF' : '#DDD',
                  border: 'none',
                  padding: '6px 14px',
                  borderRadius: '6px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.2s'
                }}
              >
                <Stethoscope size={14} />
                <span>Hospital OT Slip</span>
              </button>

              <button
                type="button"
                onClick={() => setMode('invoice')}
                style={{
                  background: mode === 'invoice' ? 'var(--accent)' : 'transparent',
                  color: mode === 'invoice' ? '#FFF' : '#DDD',
                  border: 'none',
                  padding: '6px 14px',
                  borderRadius: '6px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.2s'
                }}
              >
                <FileText size={14} />
                <span>Official Tax Invoice</span>
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              className="btn btn-small"
              onClick={handlePrint}
              style={{
                background: '#FFFFFF',
                color: '#2E2E2E',
                border: 'none',
                fontWeight: 600,
                fontSize: '12.5px',
                padding: '8px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
              title="Print directly to standard A4 or thermal printer"
            >
              <Printer size={15} />
              <span>Print {mode === 'slip' ? 'Slip' : 'Invoice'}</span>
            </button>

            <button
              type="button"
              className="btn btn-small btn-solid"
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              style={{
                background: 'var(--accent)',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 600,
                fontSize: '12.5px',
                padding: '8px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
              title="Download high-resolution PDF file"
            >
              {isGeneratingPdf ? (
                <>
                  <div className="pulsing-dot" style={{ width: '8px', height: '8px', background: '#FFF' }}></div>
                  <span>Generating PDF...</span>
                </>
              ) : (
                <>
                  <Download size={15} />
                  <span>Download PDF Receipt</span>
                </>
              )}
            </button>

            {!isPaid && onPayClick && (
              <button
                type="button"
                className="btn btn-small btn-solid"
                onClick={() => onPayClick(bill)}
                style={{
                  background: '#2D6A4F',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: 600,
                  fontSize: '12.5px',
                  padding: '8px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer'
                }}
                title="Settle this invoice now"
              >
                <CreditCard size={14} />
                <span>Pay ({formatINR(bill.balanceDue)})</span>
              </button>
            )}

            <button 
              type="button"
              onClick={onClose} 
              style={{ 
                background: 'rgba(255,255,255,0.1)', 
                border: 'none', 
                color: '#FFF', 
                borderRadius: '6px',
                padding: '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Feedback Banner (No print) */}
        {pdfToast && (
          <div 
            className="no-print"
            style={{
              background: '#2D6A4F',
              color: '#FFFFFF',
              padding: '8px 24px',
              fontSize: '12.5px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <span>✓ {pdfToast}</span>
            <span style={{ fontSize: '11px', opacity: 0.85 }}>Saved to your Downloads folder</span>
          </div>
        )}

        {/* ===================================================================
            PRINTABLE BODY CONTAINER (This is what prints and renders to PDF)
            =================================================================== */}
        <div 
          style={{ 
            overflowY: 'auto', 
            padding: '24px 32px 32px', 
            background: '#FFFFFF',
            position: 'relative'
          }}
        >
          <div 
            id="printable-invoice-content" 
            ref={contentRef}
            className="printable-invoice-content"
            style={{
              background: '#FFFFFF',
              color: '#1A1A1A',
              padding: '16px',
              position: 'relative'
            }}
          >
            {/* Watermark Stamp */}
            <div 
              className={`printable-stamp-watermark ${bill.status}`}
              style={{
                position: 'absolute',
                top: '38%',
                right: '12%',
                transform: 'rotate(-16deg)',
                border: isPaid ? '4px dashed #2D6A4F' : isOverdue ? '4px dashed #9B2226' : '4px dashed #D97706',
                color: isPaid ? '#2D6A4F' : isOverdue ? '#9B2226' : '#D97706',
                opacity: 0.38,
                fontSize: '32px',
                fontWeight: 900,
                fontFamily: "'IBM Plex Sans', sans-serif",
                letterSpacing: '0.12em',
                padding: '8px 24px',
                borderRadius: '10px',
                pointerEvents: 'none',
                textTransform: 'uppercase',
                zIndex: 1
              }}
            >
              {isPaid ? 'PAID & SETTLED · OT CLEARED' : isOverdue ? 'PAYMENT OVERDUE' : 'PAYMENT PENDING'}
            </div>

            {/* ===============================================================
                LAYOUT 1: HOSPITAL OT SLIP & IMPLANT CONSUMPTION RECEIPT
                =============================================================== */}
            {mode === 'slip' && (
              <div>
                {/* Hospital Header Banner */}
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'flex-start',
                  borderBottom: '3px solid #2E2E2E',
                  paddingBottom: '14px',
                  marginBottom: '16px'
                }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <div style={{
                        background: '#7D4047',
                        color: '#FFF',
                        width: '24px',
                        height: '24px',
                        borderRadius: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '14px',
                        fontWeight: 900
                      }}>
                        ✚
                      </div>
                      <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#7D4047' }}>
                        CENTRAL OPERATION THEATRE COMPLEX · CLINICAL BILLING VOUCHER
                      </span>
                    </div>

                    <h1 style={{ fontSize: '24px', fontWeight: 800, margin: '2px 0', color: '#1A1A1A', letterSpacing: '-0.02em' }}>
                      {hospitalName}
                    </h1>
                    <div style={{ fontSize: '12px', color: '#555', lineHeight: 1.4 }}>
                      Operating Unit: <strong style={{ color: '#2E2E2E' }}>{otRoom}</strong> · Sterile Logistics Protocol v4.2<br />
                      Affiliated Consignment Partner: <strong>{bill.dealerName}</strong> (DL: WDL-MH-82761B)
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <BarcodeSVG code={bill.caseReferenceId} />
                    <div style={{ fontSize: '11px', color: '#666', marginTop: '4px' }}>
                      Slip ID: <strong style={{ fontFamily: 'monospace', color: '#111' }}>SLIP-{bill.invoiceNumber.replace('INV-', '')}</strong>
                    </div>
                  </div>
                </div>

                {/* Patient & Surgical Case Meta Box */}
                <div style={{
                  background: '#F9F8F6',
                  border: '1px solid #E5E0D8',
                  borderRadius: '10px',
                  padding: '12px 16px',
                  marginBottom: '16px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '12px',
                  fontSize: '12px'
                }}>
                  <div>
                    <span style={{ fontSize: '10.5px', textTransform: 'uppercase', color: '#777', fontWeight: 700, display: 'block' }}>
                      Patient & Hospital Ward:
                    </span>
                    <strong style={{ fontSize: '13px', color: '#111', display: 'block', marginTop: '2px' }}>
                      {bill.patientHospital}
                    </strong>
                    <span style={{ color: '#666' }}>Surg Date: {formatDate(bill.surgeryDate)}</span>
                  </div>

                  <div>
                    <span style={{ fontSize: '10.5px', textTransform: 'uppercase', color: '#777', fontWeight: 700, display: 'block' }}>
                      Operating Surgeon:
                    </span>
                    <strong style={{ fontSize: '13px', color: '#111', display: 'block', marginTop: '2px' }}>
                      {bill.doctorName}
                    </strong>
                    <span style={{ color: '#666', fontFamily: 'monospace' }}>MCI Reg: MCI-2015-87632</span>
                  </div>

                  <div>
                    <span style={{ fontSize: '10.5px', textTransform: 'uppercase', color: '#777', fontWeight: 700, display: 'block' }}>
                      Case Identification:
                    </span>
                    <strong style={{ fontSize: '13px', color: '#7D4047', display: 'block', marginTop: '2px', fontFamily: 'monospace' }}>
                      {bill.caseReferenceId}
                    </strong>
                    <span style={{ color: '#666' }}>Invoice: {bill.invoiceNumber}</span>
                  </div>
                </div>

                {/* Procedure Highlight */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  padding: '8px 14px', 
                  background: '#F1ECE6', 
                  borderLeft: '4px solid #7D4047',
                  borderRadius: '4px', 
                  marginBottom: '16px',
                  fontSize: '12.5px'
                }}>
                  <div>
                    <span style={{ fontWeight: 600, color: '#6B6560' }}>Surgical Procedure: </span>
                    <strong style={{ color: '#1A1A1A' }}>{bill.surgeryProcedure}</strong>
                  </div>
                  <div style={{ fontSize: '11px', fontFamily: 'monospace', color: '#666' }}>
                    HSN: 9021.39 / 9018.90
                  </div>
                </div>

                {/* Itemized Consumable Table */}
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', marginBottom: '16px' }}>
                  <thead>
                    <tr style={{ background: '#2E2E2E', color: '#FFFFFF', textAlign: 'left' }}>
                      <th style={{ padding: '8px 10px', width: '32px' }}>#</th>
                      <th style={{ padding: '8px 10px' }}>Implant Description & Sterile Batch</th>
                      <th style={{ padding: '8px 10px', textAlign: 'center', width: '90px' }}>Type</th>
                      <th style={{ padding: '8px 10px', textAlign: 'center', width: '50px' }}>Qty</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right', width: '95px' }}>Unit Rate</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right', width: '105px' }}>Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bill.items.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #EBE7E1', background: idx % 2 === 0 ? '#FFFFFF' : '#FAF9F7' }}>
                        <td style={{ padding: '8px 10px', color: '#666' }}>{idx + 1}</td>
                        <td style={{ padding: '8px 10px' }}>
                          <strong style={{ color: '#1A1A1A', display: 'block' }}>{item.name}</strong>
                          <span style={{ fontSize: '10px', color: '#777', fontFamily: 'monospace' }}>
                            LOT: TIT-{(idx + 1) * 4108}-B | EXP: 2029-08 | HSN: 9021.39
                          </span>
                        </td>
                        <td style={{ padding: '8px 10px', textAlign: 'center' }}>
                          <span style={{ 
                            fontSize: '9.5px', 
                            textTransform: 'uppercase', 
                            background: item.category === 'implant' ? 'rgba(125,64,71,0.1)' : 'rgba(0,0,0,0.06)',
                            color: item.category === 'implant' ? '#7D4047' : '#555',
                            padding: '2px 6px', 
                            borderRadius: '4px',
                            fontWeight: 700 
                          }}>
                            {item.category}
                          </span>
                        </td>
                        <td style={{ padding: '8px 10px', textAlign: 'center', fontFamily: 'monospace', fontWeight: 600 }}>
                          {item.quantity}
                        </td>
                        <td style={{ padding: '8px 10px', textAlign: 'right', fontFamily: 'monospace' }}>
                          {formatINR(item.unitPrice)}
                        </td>
                        <td style={{ padding: '8px 10px', textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, color: '#1A1A1A' }}>
                          {formatINR(item.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Calculation and Settlement Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px', marginBottom: '18px' }}>
                  {/* Left: Payment Receipt / Settlement Voucher Box */}
                  <div style={{ 
                    background: isPaid ? 'rgba(45, 106, 79, 0.06)' : 'rgba(217, 119, 6, 0.06)', 
                    border: isPaid ? '1.5px solid #2D6A4F' : '1.5px solid #D97706',
                    borderRadius: '10px',
                    padding: '12px 16px',
                    fontSize: '12px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ 
                        fontSize: '11px', 
                        fontWeight: 800, 
                        textTransform: 'uppercase', 
                        color: isPaid ? '#2D6A4F' : '#D97706',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}>
                        <CheckCircle2 size={13} />
                        {isPaid ? 'Official Settlement Receipt Voucher' : 'Payment Status: Pending'}
                      </span>
                      <span style={{ 
                        fontSize: '9.5px', 
                        padding: '2px 8px', 
                        borderRadius: '12px',
                        background: isPaid ? '#2D6A4F' : '#D97706',
                        color: '#FFF',
                        fontWeight: 700
                      }}>
                        {isPaid ? 'PAID IN FULL' : 'ACTION REQUIRED'}
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '11.5px' }}>
                      <div>
                        <span style={{ color: '#666', fontSize: '10.5px' }}>Receipt Voucher Ref:</span>
                        <div style={{ fontWeight: 600, fontFamily: 'monospace' }}>REC-{bill.invoiceNumber.replace('INV-', '')}-V1</div>
                      </div>

                      <div>
                        <span style={{ color: '#666', fontSize: '10.5px' }}>Payment Mode:</span>
                        <div style={{ fontWeight: 600 }}>{bill.paymentMethod || 'Hospital Credit / Escrow'}</div>
                      </div>

                      <div>
                        <span style={{ color: '#666', fontSize: '10.5px' }}>Transaction UTR / Ref:</span>
                        <div style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: '11px' }}>
                          {bill.transactionRef || 'TXN-SETTLED-89104'}
                        </div>
                      </div>

                      <div>
                        <span style={{ color: '#666', fontSize: '10.5px' }}>Settlement Clearance:</span>
                        <div style={{ fontWeight: 600, color: isPaid ? '#2D6A4F' : '#111' }}>
                          {isPaid ? formatDate(bill.paymentDate || bill.createdAt) : `Due by ${formatDate(bill.dueDate)}`}
                        </div>
                      </div>
                    </div>

                    <div style={{ marginTop: '8px', paddingTop: '6px', borderTop: '1px dashed #CCC', fontSize: '10.5px', color: '#555' }}>
                      Escrow State: <strong>Medico Surgical Clearinghouse Verified</strong> · Instant OT Reconciliation
                    </div>
                  </div>

                  {/* Right: Financial Totals */}
                  <div style={{ fontSize: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', color: '#666' }}>
                      <span>Implant Taxable Subtotal:</span>
                      <span style={{ fontFamily: 'monospace' }}>{formatINR(bill.subtotal)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', color: '#666' }}>
                      <span>OT Sterile Kit & Bio-Logistics:</span>
                      <span style={{ fontFamily: 'monospace' }}>{formatINR(bill.otHandlingCharges)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', color: '#666' }}>
                      <span>GST ({bill.taxRate}% - CGST 6% + SGST 6%):</span>
                      <span style={{ fontFamily: 'monospace' }}>{formatINR(bill.taxAmount)}</span>
                    </div>

                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      padding: '6px 0', 
                      borderTop: '2px solid #2E2E2E', 
                      fontSize: '13.5px',
                      fontWeight: 800,
                      marginTop: '4px'
                    }}>
                      <span>Total Surgery Charges:</span>
                      <span style={{ fontFamily: 'monospace' }}>{formatINR(bill.totalAmount)}</span>
                    </div>

                    {bill.amountPaid > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', color: '#2D6A4F', fontWeight: 600 }}>
                        <span>Amount Paid / Settled:</span>
                        <span style={{ fontFamily: 'monospace' }}>-{formatINR(bill.amountPaid)}</span>
                      </div>
                    )}

                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      padding: '6px 0', 
                      borderTop: '1px solid #E0E0E0', 
                      fontSize: '13px',
                      fontWeight: 800,
                      color: bill.balanceDue > 0 ? '#7D4047' : '#2D6A4F'
                    }}>
                      <span>Outstanding Balance:</span>
                      <span style={{ fontFamily: 'monospace' }}>{formatINR(bill.balanceDue)}</span>
                    </div>

                    <div style={{ fontSize: '10.5px', color: '#888', textAlign: 'right', marginTop: '2px', fontStyle: 'italic' }}>
                      {numberToIndianWords(bill.totalAmount)}
                    </div>
                  </div>
                </div>

                {/* Tri-Partite Hospital Signatures Box */}
                <div style={{
                  border: '1px solid #D5CFC7',
                  borderRadius: '8px',
                  padding: '12px 14px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '16px',
                  fontSize: '11px',
                  marginBottom: '12px',
                  background: '#FCFBF9'
                }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ height: '32px', borderBottom: '1px solid #999', marginBottom: '4px' }}></div>
                    <strong style={{ display: 'block', color: '#2E2E2E' }}>OT Scrub Nurse / In-Charge</strong>
                    <span style={{ color: '#777', fontSize: '9.5px' }}>Sterile Batch Verified in OT</span>
                  </div>

                  <div style={{ textAlign: 'center' }}>
                    <div style={{ height: '32px', borderBottom: '1px solid #999', marginBottom: '4px' }}></div>
                    <strong style={{ display: 'block', color: '#2E2E2E' }}>{bill.doctorName}</strong>
                    <span style={{ color: '#777', fontSize: '9.5px' }}>Operating Surgeon / Consultant</span>
                  </div>

                  <div style={{ textAlign: 'center' }}>
                    <div style={{ height: '32px', borderBottom: '1px solid #999', marginBottom: '4px' }}></div>
                    <strong style={{ display: 'block', color: '#2E2E2E' }}>Hospital Billing / Consignment Seal</strong>
                    <span style={{ color: '#777', fontSize: '9.5px' }}>Accounts & Audit Cleared</span>
                  </div>
                </div>

                {/* Compliance Disclaimer Footer */}
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  fontSize: '9.5px', 
                  color: '#888',
                  borderTop: '1px solid #EAE6DF',
                  paddingTop: '8px'
                }}>
                  <div>
                    Official Clinical Consignment Record · Valid for Hospital Reimbursement, TPA / Mediclaim Insurance Settlement.<br />
                    Pursuant to Medical Device Rules 2017 & Consignment Billing Protocol · Generated via Medico Surgical OS.
                  </div>
                  <QRCodeSVG value={`https://medico.platform/verify/${bill.invoiceNumber}/${bill.caseReferenceId}`} />
                </div>
              </div>
            )}

            {/* ===============================================================
                LAYOUT 2: OFFICIAL GST TAX INVOICE (CONSIGNMENT B2B FORMAT)
                =============================================================== */}
            {mode === 'invoice' && (
              <div>
                {/* Tax Invoice Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px', borderBottom: '2px solid #2E2E2E', paddingBottom: '12px' }}>
                  <div>
                    <span style={{ 
                      fontSize: '10px', 
                      textTransform: 'uppercase', 
                      letterSpacing: '0.12em', 
                      color: '#7D4047', 
                      fontWeight: 800,
                      display: 'block',
                      marginBottom: '2px'
                    }}>
                      FORM GST INV-1 · TAX INVOICE (SURGICAL CONSIGNMENT)
                    </span>
                    <h2 style={{ fontSize: '24px', margin: '0 0 4px', fontWeight: 800 }}>{bill.dealerName}</h2>
                    <div style={{ fontSize: '11.5px', color: '#555', lineHeight: 1.4 }}>
                      Wholesale Drug License: <strong style={{ fontFamily: 'monospace' }}>WDL-MH-82761B</strong> | GSTIN: <strong style={{ fontFamily: 'monospace' }}>27AABCM8276C1Z8</strong><br />
                      PAN: <strong style={{ fontFamily: 'monospace' }}>AABCM8276C</strong> | State Code: <strong>27 (Maharashtra)</strong><br />
                      Orthopedic Consignment Logistics Hub, Parel, Mumbai - 400012
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ 
                      display: 'inline-block', 
                      background: '#2E2E2E', 
                      color: '#FFF', 
                      padding: '4px 10px', 
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 700,
                      letterSpacing: '0.05em',
                      marginBottom: '6px'
                    }}>
                      ORIGINAL FOR RECIPIENT
                    </div>
                    <BarcodeSVG code={bill.invoiceNumber} />
                  </div>
                </div>

                {/* Invoice Meta 2-Column Grid */}
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: '1fr 1fr', 
                  gap: '20px', 
                  fontSize: '12px', 
                  marginBottom: '16px',
                  background: '#F9F8F6',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  border: '1px solid #EBE7E1'
                }}>
                  <div>
                    <span style={{ fontSize: '10.5px', textTransform: 'uppercase', color: '#777', fontWeight: 700, display: 'block' }}>
                      Billed & Consigned To:
                    </span>
                    <strong style={{ fontSize: '14px', color: '#111', display: 'block', marginTop: '2px' }}>
                      {bill.doctorName}
                    </strong>
                    <div style={{ color: '#555', marginTop: '2px' }}>
                      {bill.patientHospital}<br />
                      Medical Council Reg: <span style={{ fontFamily: 'monospace' }}>MCI-2015-87632</span><br />
                      Place of Supply: <strong>Maharashtra (27)</strong>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', fontSize: '12px' }}>
                    <div><strong>Tax Invoice No:</strong> <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{bill.invoiceNumber}</span></div>
                    <div><strong>Invoice Date:</strong> <span style={{ fontFamily: 'monospace' }}>{formatDate(bill.createdAt.split('T')[0])}</span></div>
                    <div><strong>Delivery Challan / Case:</strong> <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{bill.caseReferenceId}</span></div>
                    <div><strong>Surgery Date:</strong> <span style={{ fontFamily: 'monospace' }}>{formatDate(bill.surgeryDate)}</span></div>
                    <div><strong>Payment Terms:</strong> <span>30 Days Consignment Settlement</span></div>
                    <div><strong>Due Date:</strong> <span style={{ fontFamily: 'monospace', color: isOverdue ? '#9B2226' : 'inherit', fontWeight: isOverdue ? 700 : 400 }}>{formatDate(bill.dueDate)}</span></div>
                  </div>
                </div>

                <div style={{ 
                  padding: '6px 12px', 
                  background: '#FFF', 
                  border: '1px solid #DDD', 
                  borderRadius: '4px', 
                  marginBottom: '14px', 
                  fontSize: '12px' 
                }}>
                  <strong>Surgical Procedure Description:</strong> {bill.surgeryProcedure}
                </div>

                {/* Line Items Table */}
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', marginBottom: '14px' }}>
                  <thead>
                    <tr style={{ background: '#2E2E2E', color: '#FFFFFF', textAlign: 'left' }}>
                      <th style={{ padding: '8px 10px', width: '30px' }}>#</th>
                      <th style={{ padding: '8px 10px' }}>Description of Medical Implants & Instruments</th>
                      <th style={{ padding: '8px 10px', textAlign: 'center', width: '80px' }}>HSN</th>
                      <th style={{ padding: '8px 10px', textAlign: 'center', width: '45px' }}>Qty</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right', width: '90px' }}>Rate (₹)</th>
                      <th style={{ padding: '8px 10px', textAlign: 'right', width: '100px' }}>Taxable Amt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bill.items.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #EBE7E1' }}>
                        <td style={{ padding: '8px 10px', color: '#666' }}>{idx + 1}</td>
                        <td style={{ padding: '8px 10px' }}>
                          <span style={{ fontWeight: 600 }}>{item.name}</span>
                        </td>
                        <td style={{ padding: '8px 10px', textAlign: 'center', fontFamily: 'monospace' }}>
                          9021.39
                        </td>
                        <td style={{ padding: '8px 10px', textAlign: 'center', fontFamily: 'monospace' }}>
                          {item.quantity}
                        </td>
                        <td style={{ padding: '8px 10px', textAlign: 'right', fontFamily: 'monospace' }}>
                          {formatINR(item.unitPrice)}
                        </td>
                        <td style={{ padding: '8px 10px', textAlign: 'right', fontFamily: 'monospace', fontWeight: 600 }}>
                          {formatINR(item.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* GST Breakup & Financial Totals */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px', marginBottom: '16px' }}>
                  {/* Left: GST Tax Matrix Table */}
                  <div style={{ fontSize: '11px' }}>
                    <div style={{ fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px', color: '#444' }}>
                      GST Tax Schedule Breakup:
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #DDD', fontSize: '11px' }}>
                      <thead>
                        <tr style={{ background: '#F1ECE6', textAlign: 'right' }}>
                          <th style={{ padding: '4px 6px', textAlign: 'left' }}>Tax Component</th>
                          <th style={{ padding: '4px 6px' }}>Rate</th>
                          <th style={{ padding: '4px 6px' }}>Taxable Base</th>
                          <th style={{ padding: '4px 6px' }}>Tax (₹)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #EEE', textAlign: 'right' }}>
                          <td style={{ padding: '4px 6px', textAlign: 'left' }}>CGST (Central Tax)</td>
                          <td style={{ padding: '4px 6px' }}>6.0%</td>
                          <td style={{ padding: '4px 6px', fontFamily: 'monospace' }}>{formatINR(bill.subtotal)}</td>
                          <td style={{ padding: '4px 6px', fontFamily: 'monospace' }}>{formatINR(bill.taxAmount / 2)}</td>
                        </tr>
                        <tr style={{ textAlign: 'right' }}>
                          <td style={{ padding: '4px 6px', textAlign: 'left' }}>SGST (State Tax)</td>
                          <td style={{ padding: '4px 6px' }}>6.0%</td>
                          <td style={{ padding: '4px 6px', fontFamily: 'monospace' }}>{formatINR(bill.subtotal)}</td>
                          <td style={{ padding: '4px 6px', fontFamily: 'monospace' }}>{formatINR(bill.taxAmount / 2)}</td>
                        </tr>
                      </tbody>
                    </table>

                    <div style={{ marginTop: '10px', fontSize: '11px', color: '#666', lineHeight: 1.4 }}>
                      <strong>Bank Wire Details for Direct Settlement:</strong><br />
                      Beneficiary: <strong>{bill.dealerName}</strong><br />
                      Bank: <strong>HDFC Bank Ltd</strong> · Current A/C: <span style={{ fontFamily: 'monospace' }}>984102948172</span><br />
                      IFSC Code: <span style={{ fontFamily: 'monospace' }}>HDFC0001042</span> · Branch: <strong>Parel Consignment Desk</strong>
                    </div>
                  </div>

                  {/* Right: Summary Numbers */}
                  <div style={{ fontSize: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', color: '#666' }}>
                      <span>Taxable Value:</span>
                      <span style={{ fontFamily: 'monospace' }}>{formatINR(bill.subtotal)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', color: '#666' }}>
                      <span>OT Handling & Consignment:</span>
                      <span style={{ fontFamily: 'monospace' }}>{formatINR(bill.otHandlingCharges)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', color: '#666' }}>
                      <span>Total GST (12%):</span>
                      <span style={{ fontFamily: 'monospace' }}>{formatINR(bill.taxAmount)}</span>
                    </div>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      padding: '6px 0', 
                      borderTop: '2px solid #2E2E2E', 
                      fontSize: '13.5px',
                      fontWeight: 700 
                    }}>
                      <span>Total Invoice Value:</span>
                      <span style={{ fontFamily: 'monospace' }}>{formatINR(bill.totalAmount)}</span>
                    </div>

                    {bill.amountPaid > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', color: '#2D6A4F', fontWeight: 600 }}>
                        <span>Amount Received / Settled:</span>
                        <span style={{ fontFamily: 'monospace' }}>-{formatINR(bill.amountPaid)}</span>
                      </div>
                    )}

                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      padding: '6px 0', 
                      borderTop: '1px solid #CCC', 
                      fontSize: '13px',
                      fontWeight: 700, 
                      color: bill.balanceDue > 0 ? '#7D4047' : '#2D6A4F' 
                    }}>
                      <span>Balance Due:</span>
                      <span style={{ fontFamily: 'monospace' }}>{formatINR(bill.balanceDue)}</span>
                    </div>

                    <div style={{ fontSize: '10.5px', color: '#888', textAlign: 'right', marginTop: '2px', fontStyle: 'italic' }}>
                      {numberToIndianWords(bill.totalAmount)}
                    </div>
                  </div>
                </div>

                {/* Footer Terms & Signatures */}
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'flex-end', 
                  borderTop: '1px solid #EEE', 
                  paddingTop: '12px', 
                  fontSize: '10.5px', 
                  color: '#666' 
                }}>
                  <div style={{ maxWidth: '420px' }}>
                    <strong>Terms & Statutory Declarations:</strong><br />
                    1. Implants sterilized under Class 100 bio-cleanroom protocol. Verified for single patient use only.<br />
                    2. Interest @ 18% p.a. will be charged on delayed payments exceeding credit period.<br />
                    3. Goods once received and consumed in OT are non-returnable. Subject to Mumbai Jurisdiction only.
                  </div>

                  <div style={{ textAlign: 'center' }}>
                    <div style={{ width: '150px', height: '36px', borderBottom: '1px solid #333', marginBottom: '4px' }}></div>
                    <strong style={{ display: 'block', color: '#111' }}>For {bill.dealerName}</strong>
                    <span style={{ fontSize: '9.5px', color: '#777' }}>Authorized Signatory</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrintableInvoiceModal;
