// Mock Database Service using localStorage

export type Role = 'doctor' | 'dealer' | 'admin';

export interface User {
  username: string;
  role: Role;
  name: string;
  isVerified: boolean;
  licenseNumber?: string; // Wholesale license for dealers, medical registration for doctors
  licenseDocument?: string; // Mock file name or data URL
  address?: string;
  lat?: number;
  lng?: number;
}

export type ImplantType = 'pedicle_screw' | 'locking_plate' | 'im_nail' | 'cervical_plate' | 'joint_replacement';
export type Material = 'Titanium' | 'Stainless Steel';
export type TransactionType = 'sale' | 'rental';

export interface Implant {
  id: string;
  name: string;
  type: ImplantType;
  brand: string;
  material: Material;
  size: string;
  batchNumber: string;
  expiryDate: string; // YYYY-MM-DD
  price: number;
  transactionType: TransactionType;
  dealerUsername: string;
  isAvailable: boolean;
}

export type BookingStatus = 'requested' | 'confirmed' | 'dispatched' | 'delivered' | 'returned';

export interface Booking {
  id: string;
  implantId: string;
  doctorUsername: string;
  dealerUsername: string;
  surgeryDate: string; // YYYY-MM-DD
  caseReferenceId: string; // Anonymized
  status: BookingStatus;
  isEmergency: boolean;
  createdAt: string;
  disputed?: boolean;
  disputeNotes?: string;
}

export interface Feedback {
  id: string;
  bookingId: string;
  rating: number; // 1-5
  comment: string;
  doctorUsername: string;
  dealerUsername: string;
  createdAt: string;
}

export interface EmergencyBroadcast {
  id: string;
  bookingId: string;
  implantType: ImplantType;
  size: string;
  doctorUsername: string;
  doctorLat: number;
  doctorLng: number;
  matchedDealers: string[]; // List of dealerUsernames
  claimedBy?: string; // Dealer who claimed it
  status: 'pending' | 'claimed' | 'expired';
  createdAt: string;
  expiresAt: string; // ISO string (5 minutes after creation)
}

export type PaymentStatus = 'pending' | 'paid' | 'overdue' | 'partial';
export type PaymentMethod = 'UPI' | 'Net Banking' | 'Hospital PO / Credit' | 'NEFT / RTGS' | 'Cheque' | 'Cash';

export interface BillLineItem {
  name: string;
  category: 'implant' | 'instrumentation' | 'consumable' | 'service';
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface SurgeryBill {
  id: string;
  invoiceNumber: string;
  bookingId?: string;
  caseReferenceId: string;
  doctorUsername: string;
  doctorName: string;
  dealerUsername: string;
  dealerName: string;
  patientHospital: string;
  surgeryProcedure: string;
  surgeryDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  items: BillLineItem[];
  subtotal: number;
  taxRate: number; // e.g. 12%
  taxAmount: number;
  otHandlingCharges: number;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  status: PaymentStatus;
  paymentMethod?: PaymentMethod;
  paymentDate?: string;
  transactionRef?: string;
  createdAt: string;
  notes?: string;
  lastReminderSentAt?: string;
}


// Haversine Distance Helper (calculates distance in km between two lat/lng coordinates)
export function getHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
}

// Initial Mock Data
const DEFAULT_USERS: User[] = [
  {
    username: 'dr_ananya',
    role: 'doctor',
    name: 'Dr. Ananya Sharma',
    isVerified: true,
    licenseNumber: 'MCI-2015-87632',
    licenseDocument: 'medical_reg_sharma.pdf',
    address: 'KEM Hospital, Parel, Mumbai',
    lat: 19.0028,
    lng: 72.8421,
  },
  {
    username: 'dr_rahul',
    role: 'doctor',
    name: 'Dr. Rahul Mehta',
    isVerified: false,
    licenseNumber: 'MCI-2019-94821',
    licenseDocument: 'medical_reg_mehta.pdf',
    address: 'Fortis Hospital, Mulund, Mumbai',
    lat: 19.1726,
    lng: 72.9565,
  },
  {
    username: 'devesh_implants',
    role: 'dealer',
    name: 'Devesh Ortho Supplies',
    isVerified: true,
    licenseNumber: 'WDL-MH-82761B',
    licenseDocument: 'wholesale_license_devesh.pdf',
    address: 'Lamington Road, Grant Road, Mumbai',
    lat: 18.9612,
    lng: 72.8164, // ~6km from KEM Hospital
  },
  {
    username: 'apex_ortho',
    role: 'dealer',
    name: 'Apex Orthopedics Ltd',
    isVerified: true,
    licenseNumber: 'WDL-MH-12345C',
    licenseDocument: 'wholesale_license_apex.pdf',
    address: 'Bandra Kurla Complex, Bandra, Mumbai',
    lat: 19.0607,
    lng: 72.8644, // ~7.5km from KEM Hospital
  },
  {
    username: 'karan_supply',
    role: 'dealer',
    name: 'Karan Medical Distributors',
    isVerified: false,
    licenseNumber: 'WDL-MH-94816D',
    licenseDocument: 'wholesale_license_karan.pdf',
    address: 'GB Road, Thane',
    lat: 19.2183,
    lng: 72.9781, // >20km from KEM Hospital (~27km)
  },
  {
    username: 'dr_vikram',
    role: 'doctor',
    name: 'Dr. Vikram Malhotra',
    isVerified: true,
    licenseNumber: 'MCI-2012-73194',
    licenseDocument: 'medical_reg_malhotra.pdf',
    address: 'Lilavati Hospital, Bandra, Mumbai',
    lat: 19.0522,
    lng: 72.8295,
  },
  {
    username: 'dr_priya',
    role: 'doctor',
    name: 'Dr. Priya Desai',
    isVerified: true,
    licenseNumber: 'MCI-2017-64019',
    licenseDocument: 'medical_reg_desai.pdf',
    address: 'PD Hinduja Hospital, Mahim, Mumbai',
    lat: 19.0330,
    lng: 72.8397,
  },
  {
    username: 'admin',
    role: 'admin',
    name: 'Platform Admin',
    isVerified: true,
  },
];

// Helper to format date relative to current time for mock data (2026-08-23 is base)
const getRelativeDateString = (daysOffset: number): string => {
  const baseDate = new Date('2026-08-23T23:08:00');
  baseDate.setDate(baseDate.getDate() + daysOffset);
  return baseDate.toISOString().split('T')[0];
};

const DEFAULT_IMPLANTS: Implant[] = [
  {
    id: 'imp-1',
    name: 'Pedicle Screw Titanium 6.5mm x 45mm',
    type: 'pedicle_screw',
    brand: 'Stryker',
    material: 'Titanium',
    size: '6.5mm x 45mm',
    batchNumber: 'ST-2026-X83',
    expiryDate: getRelativeDateString(500), // Far in future
    price: 12000,
    transactionType: 'sale',
    dealerUsername: 'devesh_implants',
    isAvailable: true,
  },
  {
    id: 'imp-2',
    name: 'Locking Distal Femur Plate 8-Hole Left',
    type: 'locking_plate',
    brand: 'Synthes',
    material: 'Stainless Steel',
    size: '8-Hole (Left)',
    batchNumber: 'SY-2026-F98',
    expiryDate: getRelativeDateString(15), // Expiring in 15 days (Amber flag)
    price: 24000,
    transactionType: 'sale',
    dealerUsername: 'devesh_implants',
    isAvailable: true,
  },
  {
    id: 'imp-3',
    name: 'IM Nail Tibial 9mm x 320mm',
    type: 'im_nail',
    brand: 'Stryker',
    material: 'Titanium',
    size: '9mm x 320mm',
    batchNumber: 'ST-2025-N12',
    expiryDate: getRelativeDateString(-10), // Expired 10 days ago (Hidden/Deactivated)
    price: 15000,
    transactionType: 'rental',
    dealerUsername: 'apex_ortho',
    isAvailable: true,
  },
  {
    id: 'imp-4',
    name: 'Cervical Plate Titanium 4-Hole 22mm',
    type: 'cervical_plate',
    brand: 'Medtronic',
    material: 'Titanium',
    size: '4-Hole (22mm)',
    batchNumber: 'MD-2026-C04',
    expiryDate: getRelativeDateString(400),
    price: 8000,
    transactionType: 'rental',
    dealerUsername: 'apex_ortho',
    isAvailable: true,
  },
  {
    id: 'imp-5',
    name: 'Locking Proximal Humeral Plate 4-Hole',
    type: 'locking_plate',
    brand: 'Zimmer Biomet',
    material: 'Titanium',
    size: '4-Hole',
    batchNumber: 'ZB-2026-H09',
    expiryDate: getRelativeDateString(20), // Expiring in 20 days (Amber flag)
    price: 18000,
    transactionType: 'rental',
    dealerUsername: 'devesh_implants',
    isAvailable: true,
  },
  {
    id: 'imp-6',
    name: 'Total Knee Replacement Femoral Component Size 4',
    type: 'joint_replacement',
    brand: 'Zimmer Biomet',
    material: 'Titanium',
    size: 'Size 4',
    batchNumber: 'ZB-2026-K04',
    expiryDate: getRelativeDateString(700),
    price: 45000,
    transactionType: 'sale',
    dealerUsername: 'apex_ortho',
    isAvailable: true,
  },
];

const DEFAULT_BOOKINGS: Booking[] = [
  {
    id: 'bk-1',
    implantId: 'imp-1',
    doctorUsername: 'dr_ananya',
    dealerUsername: 'devesh_implants',
    surgeryDate: getRelativeDateString(3),
    caseReferenceId: 'CASE-2026-9874A',
    status: 'confirmed',
    isEmergency: false,
    createdAt: new Date('2026-08-22T10:00:00').toISOString(),
  },
  {
    id: 'bk-2',
    implantId: 'imp-4',
    doctorUsername: 'dr_ananya',
    dealerUsername: 'apex_ortho',
    surgeryDate: getRelativeDateString(-5),
    caseReferenceId: 'CASE-2026-1104C',
    status: 'delivered',
    isEmergency: false,
    createdAt: new Date('2026-08-15T09:30:00').toISOString(),
  },
];

const DEFAULT_FEEDBACK: Feedback[] = [
  {
    id: 'fb-1',
    bookingId: 'bk-2',
    rating: 5,
    comment: 'Implant delivered in pristine sterile packaging directly to OT on time. Recommended dealer.',
    doctorUsername: 'dr_ananya',
    dealerUsername: 'apex_ortho',
    createdAt: new Date('2026-08-19T14:20:00').toISOString(),
  },
];

const DEFAULT_BILLS: SurgeryBill[] = [
  {
    id: 'bill-101',
    invoiceNumber: 'INV-2026-0841',
    bookingId: 'bk-1',
    caseReferenceId: 'CASE-2026-9874A',
    doctorUsername: 'dr_ananya',
    doctorName: 'Dr. Ananya Sharma',
    dealerUsername: 'devesh_implants',
    dealerName: 'Devesh Ortho Supplies',
    patientHospital: 'KEM Hospital, Parel, Mumbai (OT-3)',
    surgeryProcedure: 'Posterior Lumbar Interbody Fusion (PLIF L4-L5)',
    surgeryDate: getRelativeDateString(-2),
    dueDate: getRelativeDateString(3),
    items: [
      { name: 'Pedicle Screw Titanium 6.5mm x 45mm (Qty: 4)', category: 'implant', quantity: 4, unitPrice: 12000, total: 48000 },
      { name: 'Titanium Spinal Connecting Rods 5.5mm (Qty: 2)', category: 'implant', quantity: 2, unitPrice: 4000, total: 8000 },
      { name: 'Crosslink Transverse Connector 45mm', category: 'implant', quantity: 1, unitPrice: 5000, total: 5000 },
      { name: 'Sterile Instrument Set Tray & Driver Rental', category: 'instrumentation', quantity: 1, unitPrice: 3500, total: 3500 },
    ],
    subtotal: 64500,
    taxRate: 12,
    taxAmount: 7740,
    otHandlingCharges: 2500,
    totalAmount: 74740,
    amountPaid: 0,
    balanceDue: 74740,
    status: 'pending',
    createdAt: new Date('2026-08-21T11:00:00').toISOString(),
    notes: 'Sterile kit delivered directly to KEM OT-3. 30 days institutional terms.',
  },
  {
    id: 'bill-102',
    invoiceNumber: 'INV-2026-0819',
    bookingId: 'bk-2',
    caseReferenceId: 'CASE-2026-1104C',
    doctorUsername: 'dr_ananya',
    doctorName: 'Dr. Ananya Sharma',
    dealerUsername: 'apex_ortho',
    dealerName: 'Apex Orthopedics Ltd',
    patientHospital: 'Lilavati Hospital, Bandra, Mumbai (OT-1)',
    surgeryProcedure: 'Anterior Cervical Discectomy & Fusion (ACDF C5-C6)',
    surgeryDate: getRelativeDateString(-8),
    dueDate: getRelativeDateString(-1),
    items: [
      { name: 'Cervical Plate Titanium 4-Hole 22mm', category: 'implant', quantity: 1, unitPrice: 8000, total: 8000 },
      { name: 'Self-Tapping Cervical Screws 14mm (Qty: 4)', category: 'implant', quantity: 4, unitPrice: 1200, total: 4800 },
      { name: 'Sterile Cervical Caddy Rental', category: 'instrumentation', quantity: 1, unitPrice: 2000, total: 2000 },
    ],
    subtotal: 14800,
    taxRate: 12,
    taxAmount: 1776,
    otHandlingCharges: 1500,
    totalAmount: 18076,
    amountPaid: 0,
    balanceDue: 18076,
    status: 'overdue',
    createdAt: new Date('2026-08-15T15:30:00').toISOString(),
    notes: 'Past due payment reminder notice issued.',
  },
  {
    id: 'bill-103',
    invoiceNumber: 'INV-2026-0775',
    caseReferenceId: 'CASE-2026-8840B',
    doctorUsername: 'dr_ananya',
    doctorName: 'Dr. Ananya Sharma',
    dealerUsername: 'devesh_implants',
    dealerName: 'Devesh Ortho Supplies',
    patientHospital: 'KEM Hospital, Parel, Mumbai (OT-2)',
    surgeryProcedure: 'Proximal Humeral Locking Plate Internal Fixation',
    surgeryDate: getRelativeDateString(-18),
    dueDate: getRelativeDateString(-3),
    items: [
      { name: 'Locking Proximal Humeral Plate 4-Hole Titanium', category: 'implant', quantity: 1, unitPrice: 18000, total: 18000 },
      { name: 'Titanium Locking Screws 3.5mm (Qty: 6)', category: 'implant', quantity: 6, unitPrice: 900, total: 5400 },
    ],
    subtotal: 23400,
    taxRate: 12,
    taxAmount: 2808,
    otHandlingCharges: 1500,
    totalAmount: 27708,
    amountPaid: 27708,
    balanceDue: 0,
    status: 'paid',
    paymentMethod: 'UPI',
    paymentDate: getRelativeDateString(-5),
    transactionRef: 'UPI-ICICI-9982410842',
    createdAt: new Date('2026-08-05T12:00:00').toISOString(),
    notes: 'Settled in full via UPI online checkout.',
  },
  {
    id: 'bill-104',
    invoiceNumber: 'INV-2026-0710',
    caseReferenceId: 'CASE-2026-7721D',
    doctorUsername: 'dr_ananya',
    doctorName: 'Dr. Ananya Sharma',
    dealerUsername: 'apex_ortho',
    dealerName: 'Apex Orthopedics Ltd',
    patientHospital: 'KEM Hospital, Parel, Mumbai',
    surgeryProcedure: 'Total Knee Arthroplasty (TKA Left)',
    surgeryDate: getRelativeDateString(-30),
    dueDate: getRelativeDateString(-15),
    items: [
      { name: 'Total Knee Replacement Femoral Component Size 4', category: 'implant', quantity: 1, unitPrice: 45000, total: 45000 },
      { name: 'Tibial Baseplate & Polyethylene Insert 10mm', category: 'implant', quantity: 1, unitPrice: 18000, total: 18000 },
      { name: 'Bone Cement with Gentamicin (2 Packs)', category: 'consumable', quantity: 2, unitPrice: 2800, total: 5600 },
    ],
    subtotal: 68600,
    taxRate: 12,
    taxAmount: 8232,
    otHandlingCharges: 2500,
    totalAmount: 79332,
    amountPaid: 79332,
    balanceDue: 0,
    status: 'paid',
    paymentMethod: 'NEFT / RTGS',
    paymentDate: getRelativeDateString(-16),
    transactionRef: 'NEFT-HDFC-00984128',
    createdAt: new Date('2026-07-24T10:00:00').toISOString(),
    notes: 'Settled in full via Hospital NEFT batch.',
  },
  {
    id: 'bill-105',
    invoiceNumber: 'INV-2026-0855',
    caseReferenceId: 'CASE-2026-6632E',
    doctorUsername: 'dr_rahul',
    doctorName: 'Dr. Rahul Mehta',
    dealerUsername: 'devesh_implants',
    dealerName: 'Devesh Ortho Supplies',
    patientHospital: 'Fortis Hospital, Mulund, Mumbai',
    surgeryProcedure: 'Distal Femur Fracture Locking Compression Fixation',
    surgeryDate: getRelativeDateString(-4),
    dueDate: getRelativeDateString(5),
    items: [
      { name: 'Locking Distal Femur Plate 8-Hole Left', category: 'implant', quantity: 1, unitPrice: 24000, total: 24000 },
      { name: 'Locking Screws 4.5mm (Qty: 8)', category: 'implant', quantity: 8, unitPrice: 850, total: 6800 },
    ],
    subtotal: 30800,
    taxRate: 12,
    taxAmount: 3696,
    otHandlingCharges: 2000,
    totalAmount: 36496,
    amountPaid: 0,
    balanceDue: 36496,
    status: 'pending',
    createdAt: new Date('2026-08-19T09:15:00').toISOString(),
    notes: 'Sterile delivery confirmed by Fortis OT supervisor.',
  },
  {
    id: 'bill-106',
    invoiceNumber: 'INV-2026-0802',
    caseReferenceId: 'CASE-2026-3390H',
    doctorUsername: 'dr_vikram',
    doctorName: 'Dr. Vikram Malhotra',
    dealerUsername: 'devesh_implants',
    dealerName: 'Devesh Ortho Supplies',
    patientHospital: 'Lilavati Hospital, Bandra, Mumbai',
    surgeryProcedure: 'Scoliosis Multi-level Spinal Deformity Correction',
    surgeryDate: getRelativeDateString(-14),
    dueDate: getRelativeDateString(-2),
    items: [
      { name: 'Pedicle Screw Titanium Polyaxial (Qty: 10)', category: 'implant', quantity: 10, unitPrice: 12000, total: 120000 },
      { name: 'Cobalt Chrome Dual Rods 5.5mm x 400mm', category: 'implant', quantity: 2, unitPrice: 9500, total: 19000 },
      { name: 'Sublaminar Titanium Wires (Pack of 6)', category: 'implant', quantity: 1, unitPrice: 6000, total: 6000 },
    ],
    subtotal: 145000,
    taxRate: 12,
    taxAmount: 17400,
    otHandlingCharges: 4000,
    totalAmount: 166400,
    amountPaid: 80000,
    balanceDue: 86400,
    status: 'overdue',
    createdAt: new Date('2026-08-09T17:00:00').toISOString(),
    notes: 'Partial ₹80,000 paid via Cheque #492811. Balance ₹86,400 overdue.',
  },
  {
    id: 'bill-107',
    invoiceNumber: 'INV-2026-0860',
    caseReferenceId: 'CASE-2026-1172K',
    doctorUsername: 'dr_priya',
    doctorName: 'Dr. Priya Desai',
    dealerUsername: 'devesh_implants',
    dealerName: 'Devesh Ortho Supplies',
    patientHospital: 'PD Hinduja Hospital, Mahim, Mumbai',
    surgeryProcedure: 'Hemiarthroplasty Bipolar Hip Fixation',
    surgeryDate: getRelativeDateString(-1),
    dueDate: getRelativeDateString(12),
    items: [
      { name: 'Bipolar Femoral Head Titanium 44mm', category: 'implant', quantity: 1, unitPrice: 22000, total: 22000 },
      { name: 'Cementless Corail-type Hip Stem Size 11', category: 'implant', quantity: 1, unitPrice: 28000, total: 28000 },
    ],
    subtotal: 50000,
    taxRate: 12,
    taxAmount: 6000,
    otHandlingCharges: 2200,
    totalAmount: 58200,
    amountPaid: 0,
    balanceDue: 58200,
    status: 'pending',
    createdAt: new Date('2026-08-22T14:40:00').toISOString(),
    notes: 'Direct consignment to Hinduja OT-5.',
  },
  {
    id: 'bill-108',
    invoiceNumber: 'INV-2026-0744',
    caseReferenceId: 'CASE-2026-0963L',
    doctorUsername: 'dr_priya',
    doctorName: 'Dr. Priya Desai',
    dealerUsername: 'devesh_implants',
    dealerName: 'Devesh Ortho Supplies',
    patientHospital: 'PD Hinduja Hospital, Mahim, Mumbai',
    surgeryProcedure: 'Modular Radial Head Replacement',
    surgeryDate: getRelativeDateString(-25),
    dueDate: getRelativeDateString(-10),
    items: [
      { name: 'Modular Radial Head Component Titanium', category: 'implant', quantity: 1, unitPrice: 21000, total: 21000 },
    ],
    subtotal: 21000,
    taxRate: 12,
    taxAmount: 2520,
    otHandlingCharges: 1500,
    totalAmount: 25020,
    amountPaid: 25020,
    balanceDue: 0,
    status: 'paid',
    paymentMethod: 'Hospital PO / Credit',
    paymentDate: getRelativeDateString(-11),
    transactionRef: 'PO-HINDUJA-2026-0819',
    createdAt: new Date('2026-07-29T11:20:00').toISOString(),
    notes: 'Paid via Hospital purchase order credit settlement.',
  },
];

// Initialize DB if not present
const getTable = <T>(key: string, defaultData: T[]): T[] => {
  const data = localStorage.getItem(`medico_${key}`);
  if (!data) {
    localStorage.setItem(`medico_${key}`, JSON.stringify(defaultData));
    return defaultData;
  }
  return JSON.parse(data);
};

const saveTable = <T>(key: string, data: T[]): void => {
  localStorage.setItem(`medico_${key}`, JSON.stringify(data));
};

export const mockDb = {
  // Users
  getUsers: (): User[] => {
    const users = getTable('users', DEFAULT_USERS);
    let changed = false;
    DEFAULT_USERS.forEach((defU) => {
      if (!users.some((u) => u.username === defU.username)) {
        users.push(defU);
        changed = true;
      }
    });
    if (changed) {
      saveTable('users', users);
    }
    return users;
  },
  saveUsers: (users: User[]): void => saveTable('users', users),
  
  // Implants
  getImplants: (): Implant[] => {
    const implants = getTable('implants', DEFAULT_IMPLANTS);
    // Auto-deactivate/check expiry helper:
    // Implants with expiry date <= today are flagged isAvailable = false
    const todayStr = new Date('2026-08-23T23:08:00').toISOString().split('T')[0];
    let changed = false;
    const checked = implants.map((imp) => {
      if (imp.expiryDate <= todayStr && imp.isAvailable) {
        changed = true;
        return { ...imp, isAvailable: false };
      }
      return imp;
    });
    if (changed) {
      saveTable('implants', checked);
      return checked;
    }
    return implants;
  },
  saveImplants: (implants: Implant[]): void => saveTable('implants', implants),
  
  // Bookings
  getBookings: (): Booking[] => getTable('bookings', DEFAULT_BOOKINGS),
  saveBookings: (bookings: Booking[]): void => saveTable('bookings', bookings),
  
  // Feedback
  getFeedback: (): Feedback[] => getTable('feedback', DEFAULT_FEEDBACK),
  saveFeedback: (feedback: Feedback[]): void => saveTable('feedback', feedback),
  
  // Broadcasts
  getBroadcasts: (): EmergencyBroadcast[] => getTable('broadcasts', []),
  saveBroadcasts: (broadcasts: EmergencyBroadcast[]): void => saveTable('broadcasts', broadcasts),

  // Surgery Bills & Accounts
  getBills: (): SurgeryBill[] => {
    const bills = getTable('bills', DEFAULT_BILLS);
    // Auto-flag overdue bills if due date is past today and balanceDue > 0
    const todayStr = new Date('2026-08-23T23:08:00').toISOString().split('T')[0];
    let changed = false;
    const checked = bills.map((bill) => {
      if (bill.balanceDue > 0 && bill.dueDate < todayStr && bill.status === 'pending') {
        changed = true;
        return { ...bill, status: 'overdue' as PaymentStatus };
      }
      return bill;
    });
    if (changed) {
      saveTable('bills', checked);
      return checked;
    }
    return bills;
  },
  saveBills: (bills: SurgeryBill[]): void => saveTable('bills', bills),

  payBill: (billId: string, paymentMethod: PaymentMethod, transactionRef?: string): SurgeryBill => {
    const bills = mockDb.getBills();
    const idx = bills.findIndex((b) => b.id === billId);
    if (idx === -1) throw new Error('Bill not found');
    const bill = bills[idx];
    bill.amountPaid = bill.totalAmount;
    bill.balanceDue = 0;
    bill.status = 'paid';
    bill.paymentMethod = paymentMethod;
    bill.paymentDate = new Date().toISOString().split('T')[0];
    bill.transactionRef = transactionRef || `TXN-${paymentMethod.toUpperCase().replace(/\s+/g, '')}-${Date.now().toString().slice(-8)}`;
    bills[idx] = bill;
    mockDb.saveBills(bills);
    return bill;
  },

  recordOfflinePayment: (
    billId: string, 
    amount: number, 
    paymentMethod: PaymentMethod, 
    notes?: string
  ): SurgeryBill => {
    const bills = mockDb.getBills();
    const idx = bills.findIndex((b) => b.id === billId);
    if (idx === -1) throw new Error('Bill not found');
    const bill = bills[idx];
    const newPaid = Math.min(bill.totalAmount, bill.amountPaid + amount);
    bill.amountPaid = newPaid;
    bill.balanceDue = Math.max(0, bill.totalAmount - newPaid);
    bill.status = bill.balanceDue === 0 ? 'paid' : 'partial';
    bill.paymentMethod = paymentMethod;
    bill.paymentDate = new Date().toISOString().split('T')[0];
    if (notes) {
      bill.notes = bill.notes ? `${bill.notes} | ${notes}` : notes;
    }
    bills[idx] = bill;
    mockDb.saveBills(bills);
    return bill;
  },

  createBill: (billData: Omit<SurgeryBill, 'id' | 'createdAt'>): SurgeryBill => {
    const bills = mockDb.getBills();
    const newBill: SurgeryBill = {
      ...billData,
      id: `bill-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    bills.unshift(newBill);
    mockDb.saveBills(bills);
    return newBill;
  },

  sendPaymentReminder: (billId: string): SurgeryBill => {
    const bills = mockDb.getBills();
    const idx = bills.findIndex((b) => b.id === billId);
    if (idx === -1) throw new Error('Bill not found');
    bills[idx].lastReminderSentAt = new Date().toISOString();
    mockDb.saveBills(bills);
    return bills[idx];
  },


  // Custom DB Methods
  addImplant: (implant: Omit<Implant, 'id'>): Implant => {
    const implants = mockDb.getImplants();
    const newImplant = {
      ...implant,
      id: `imp-${Date.now()}`,
    };
    implants.push(newImplant);
    mockDb.saveImplants(implants);
    return newImplant;
  },

  updateImplant: (id: string, updatedData: Partial<Implant>): Implant => {
    const implants = mockDb.getImplants();
    const idx = implants.findIndex((imp) => imp.id === id);
    if (idx === -1) throw new Error('Implant not found');
    const updated = { ...implants[idx], ...updatedData };
    implants[idx] = updated;
    mockDb.saveImplants(implants);
    return updated;
  },

  deleteImplant: (id: string): void => {
    const implants = mockDb.getImplants();
    const filtered = implants.filter((imp) => imp.id !== id);
    mockDb.saveImplants(filtered);
  },

  createBooking: (booking: Omit<Booking, 'id' | 'createdAt' | 'status' | 'isEmergency'>, isEmergency = false): Booking => {
    const bookings = mockDb.getBookings();
    const newBooking: Booking = {
      ...booking,
      id: `bk-${Date.now()}`,
      status: 'requested',
      isEmergency,
      createdAt: new Date().toISOString(),
    };
    bookings.push(newBooking);
    mockDb.saveBookings(bookings);
    return newBooking;
  },

  updateBookingStatus: (id: string, status: BookingStatus): Booking => {
    const bookings = mockDb.getBookings();
    const idx = bookings.findIndex((bk) => bk.id === id);
    if (idx === -1) throw new Error('Booking not found');
    
    // Status machine validator (requested -> confirmed -> dispatched -> delivered -> returned)
    const current = bookings[idx].status;
    const validTransitions: Record<BookingStatus, BookingStatus[]> = {
      requested: ['confirmed'],
      confirmed: ['dispatched'],
      dispatched: ['delivered'],
      delivered: ['returned'],
      returned: [],
    };
    
    const allowed = validTransitions[current];
    if (!allowed.includes(status) && status !== current) {
      throw new Error(`Invalid status transition from ${current} to ${status}`);
    }
    
    bookings[idx].status = status;
    mockDb.saveBookings(bookings);
    return bookings[idx];
  },

  fileDispute: (id: string, notes: string): Booking => {
    const bookings = mockDb.getBookings();
    const idx = bookings.findIndex((bk) => bk.id === id);
    if (idx === -1) throw new Error('Booking not found');
    bookings[idx].disputed = true;
    bookings[idx].disputeNotes = notes;
    mockDb.saveBookings(bookings);
    return bookings[idx];
  },

  resolveDispute: (id: string): Booking => {
    const bookings = mockDb.getBookings();
    const idx = bookings.findIndex((bk) => bk.id === id);
    if (idx === -1) throw new Error('Booking not found');
    bookings[idx].disputed = false;
    mockDb.saveBookings(bookings);
    return bookings[idx];
  },

  addFeedback: (feedback: Omit<Feedback, 'id' | 'createdAt'>): Feedback => {
    const feedbacks = mockDb.getFeedback();
    // Validate booking is delivered/returned
    const bookings = mockDb.getBookings();
    const bk = bookings.find((b) => b.id === feedback.bookingId);
    if (!bk) throw new Error('Booking not found');
    if (bk.status !== 'delivered' && bk.status !== 'returned') {
      throw new Error('Feedback can only be submitted on completed bookings.');
    }
    
    const newFeedback = {
      ...feedback,
      id: `fb-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    feedbacks.push(newFeedback);
    mockDb.saveFeedback(feedbacks);
    return newFeedback;
  },

  // Geolocation queries: returns nearby dealers (<20km) who list a specific implant type
  findNearbyDealersForImplant: (
    implantType: ImplantType,
    doctorLat: number,
    doctorLng: number,
    size?: string
  ): { dealer: User; distanceKm: number; matchedImplants: Implant[] }[] => {
    const users = mockDb.getUsers();
    const implants = mockDb.getImplants();
    const activeDealers = users.filter((u) => u.role === 'dealer' && u.isVerified && u.lat && u.lng);
    
    const matches: { dealer: User; distanceKm: number; matchedImplants: Implant[] }[] = [];
    
    activeDealers.forEach((dealer) => {
      const distance = getHaversineDistance(doctorLat, doctorLng, dealer.lat!, dealer.lng!);
      // Rules: Broadcast default limit 20km
      if (distance <= 20) {
        const dealerImplants = implants.filter(
          (imp) =>
            imp.dealerUsername === dealer.username &&
            imp.type === implantType &&
            imp.isAvailable &&
            (!size || imp.size.toLowerCase().includes(size.toLowerCase()))
        );
        
        if (dealerImplants.length > 0) {
          matches.push({
            dealer,
            distanceKm: parseFloat(distance.toFixed(2)),
            matchedImplants: dealerImplants,
          });
        }
      }
    });
    
    return matches.sort((a, b) => a.distanceKm - b.distanceKm);
  },

  // Creates an emergency broadcast
  createEmergencyBroadcast: (
    implantType: ImplantType,
    size: string,
    doctorUsername: string,
    doctorLat: number,
    doctorLng: number
  ): EmergencyBroadcast => {
    const matches = mockDb.findNearbyDealersForImplant(implantType, doctorLat, doctorLng, size);
    const dealerUsernames = matches.map((m) => m.dealer.username);
    
    const broadcasts = mockDb.getBroadcasts();
    
    // Create booking first
    // Note: To bypass normal flow, we find the first available matched implant and reserve it temporarily.
    // If multiple dealers have it, the claim locks the exact implant.
    const mockImplant = matches[0]?.matchedImplants[0];
    const implantId = mockImplant ? mockImplant.id : 'imp-emergency-generic';
    
    const bookings = mockDb.getBookings();
    const newBooking: Booking = {
      id: `bk-em-${Date.now()}`,
      implantId,
      doctorUsername,
      dealerUsername: '', // Will be assigned on claim
      surgeryDate: getRelativeDateString(0), // Today
      caseReferenceId: `CASE-EM-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'requested',
      isEmergency: true,
      createdAt: new Date().toISOString(),
    };
    bookings.push(newBooking);
    mockDb.saveBookings(bookings);

    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 5); // 5 minutes timeout

    const newBroadcast: EmergencyBroadcast = {
      id: `bc-${Date.now()}`,
      bookingId: newBooking.id,
      implantType,
      size,
      doctorUsername,
      doctorLat,
      doctorLng,
      matchedDealers: dealerUsernames,
      status: 'pending',
      createdAt: new Date().toISOString(),
      expiresAt: expiresAt.toISOString(),
    };
    
    broadcasts.push(newBroadcast);
    mockDb.saveBroadcasts(broadcasts);
    return newBroadcast;
  },

  // Claim emergency booking with database simulation transaction lock
  claimEmergencyBroadcast: (broadcastId: string, dealerUsername: string): { booking: Booking; broadcast: EmergencyBroadcast } => {
    const broadcasts = mockDb.getBroadcasts();
    const bookings = mockDb.getBookings();
    
    const bcIdx = broadcasts.findIndex((b) => b.id === broadcastId);
    if (bcIdx === -1) throw new Error('Broadcast not found');
    
    const broadcast = broadcasts[bcIdx];
    if (broadcast.status !== 'pending') {
      throw new Error(`This emergency request has already been ${broadcast.status}`);
    }
    
    const expiresDate = new Date(broadcast.expiresAt);
    if (new Date() > expiresDate) {
      broadcast.status = 'expired';
      mockDb.saveBroadcasts(broadcasts);
      throw new Error('This emergency request has expired (5-minute timeout).');
    }
    
    // Simulate transaction-level locking (select_for_update):
    // Check if the booking already has a dealer username. If so, someone claimed it already!
    const bkIdx = bookings.findIndex((bk) => bk.id === broadcast.bookingId);
    if (bkIdx === -1) throw new Error('Booking not found');
    
    const booking = bookings[bkIdx];
    if (booking.dealerUsername) {
      throw new Error('This emergency request has already been claimed by another dealer.');
    }
    
    // Success claim! Assign dealer
    booking.dealerUsername = dealerUsername;
    booking.status = 'confirmed';
    
    // Update broadcast
    broadcast.claimedBy = dealerUsername;
    broadcast.status = 'claimed';
    
    // Update matching implant to point to the dealer's actual implant if generic was used
    if (booking.implantId === 'imp-emergency-generic') {
      const implants = mockDb.getImplants();
      const match = implants.find((imp) => imp.dealerUsername === dealerUsername && imp.type === broadcast.implantType);
      if (match) {
        booking.implantId = match.id;
      }
    }
    
    // Save tables
    mockDb.saveBookings(bookings);
    mockDb.saveBroadcasts(broadcasts);
    
    return { booking, broadcast };
  },

  // Expire pending broadcasts older than 5 minutes
  checkAndExpireBroadcasts: (): void => {
    const broadcasts = mockDb.getBroadcasts();
    const bookings = mockDb.getBookings();
    let changed = false;
    
    broadcasts.forEach((bc) => {
      if (bc.status === 'pending' && new Date() > new Date(bc.expiresAt)) {
        bc.status = 'expired';
        const bk = bookings.find((b) => b.id === bc.bookingId);
        if (bk && bk.status === 'requested') {
          bk.status = 'returned'; // Simulates failed/cancelled order due to timeout
        }
        changed = true;
      }
    });
    
    if (changed) {
      mockDb.saveBroadcasts(broadcasts);
      mockDb.saveBookings(bookings);
    }
  },
};
