import { Medicine, InventoryItem } from './types';

export const INITIAL_MEDICINES: Medicine[] = [
  {
    id: 'm1',
    name: 'Dolo 650',
    brand: 'Micro Labs',
    salts: ['Paracetamol'],
    category: 'Analgesic',
    searchViewCount: 120,
    searchClickCount: 45,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    imageUrl: 'https://picsum.photos/200/200',
  },
  {
    id: 'm2',
    name: 'Augmentin 625 Duo',
    brand: 'GSK',
    salts: ['Amoxicillin', 'Clavulanic Acid'],
    category: 'Antibiotic',
    searchViewCount: 80,
    searchClickCount: 30,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    imageUrl: 'https://picsum.photos/201/201',
  },
  {
    id: 'm3',
    name: 'Pantocid 40',
    brand: 'Sun Pharma',
    salts: ['Pantoprazole'],
    category: 'Antacid',
    searchViewCount: 50,
    searchClickCount: 15,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    imageUrl: 'https://picsum.photos/202/202',
  },
  {
    id: 'm4',
    name: 'Allegra 120',
    brand: 'Sanofi',
    salts: ['Fexofenadine'],
    category: 'Antihistamine',
    searchViewCount: 200,
    searchClickCount: 150,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    imageUrl: 'https://picsum.photos/203/203',
  }
];

// Helper to get a date X days from now
const daysFromNow = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
};

export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: 'i1',
    medicineId: 'm1',
    batchNumber: 'BATCH-001',
    expiryDate: daysFromNow(365), // Healthy
    section: 'Rack A',
    boxName: 'Box 12',
    quantity: 100,
    mrp: 30,
    purchasePrice: 20,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'i2',
    medicineId: 'm1',
    batchNumber: 'BATCH-002',
    expiryDate: daysFromNow(15), // Near Expiry
    section: 'Rack A',
    boxName: 'Box 12',
    quantity: 20,
    mrp: 30,
    purchasePrice: 20,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'i3',
    medicineId: 'm2',
    batchNumber: 'BATCH-101',
    expiryDate: daysFromNow(-10), // Expired
    section: 'Rack B',
    boxName: 'Box 5',
    quantity: 50,
    mrp: 250,
    purchasePrice: 180,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'i4',
    medicineId: 'm4',
    batchNumber: 'BATCH-X99',
    expiryDate: daysFromNow(400),
    section: 'Rack C',
    boxName: 'Box 1',
    quantity: 0, // Out of Stock
    mrp: 180,
    purchasePrice: 140,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
];