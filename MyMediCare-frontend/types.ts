export interface Medicine {
  id: string;
  name: string;
  brand: string;
  salts: string[];
  category: string;
  imageUrl?: string;
  searchViewCount: number;
  searchClickCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryItem {
  id: string;
  medicineId: string;
  batchNumber: string;
  expiryDate: string; // ISO string
  section: string;
  boxName: string;
  quantity: number;
  mrp: number;
  purchasePrice: number;
  createdAt: string;
  updatedAt: string;
}

export interface MedicineWithStock extends Medicine {
  inventory: InventoryItem[];
  totalStock: number;
  status: StockStatus;
  nearestExpiry?: string;
}

export enum StockStatus {
  HEALTHY = 'HEALTHY',
  NEAR_EXPIRY = 'NEAR_EXPIRY',
  EXPIRED = 'EXPIRED',
  OUT_OF_STOCK = 'OUT_OF_STOCK',
}

export interface User {
  id: string;
  username: string;
  role: 'ADMIN';
  token: string;
}

export interface AuditLog {
  id: string;
  action: 'ADD' | 'EDIT' | 'DELETE';
  entityType: 'MEDICINE' | 'INVENTORY';
  entityId: string;
  adminUser: string;
  timestamp: string;
}

// --- Customer & Refill System Types ---

export interface Customer {
  id: string;
  name: string;
  phoneNumber: string;
  notes?: string;
  medicineCount?: number;
  nextRefillDate?: string; // Derived from medicines
  createdAt: string;
  updatedAt: string;
}

export interface CustomerMedicine {
  id: string;
  customerId: string;
  medicineId: string;
  medicineName?: string; // Populated
  quantityPerCycle: number;
  cycleDays: number;
  lastPurchaseDate: string;
  nextRefillDate: string;
  reminderDaysBefore: number;
  active: boolean;
  stockAvailable?: number; // Derived for display
}

export interface NotificationLog {
  id: string;
  customerMedicineId: string;
  sentTo: 'CUSTOMER' | 'STAFF';
  phoneNumber: string;
  message: string;
  status: 'SUCCESS' | 'FAILED';
  sentAt: string;
}