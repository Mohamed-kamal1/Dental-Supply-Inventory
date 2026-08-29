export type Category =
  | 'Composite Resins'
  | 'Anesthetics'
  | 'Sterilization Pouches'
  | 'Instruments';

export const CATEGORIES: Category[] = [
  'Composite Resins',
  'Anesthetics',
  'Sterilization Pouches',
  'Instruments',
];

export type ItemStatus = 'In Stock' | 'Low Stock' | 'Expiring Soon' | 'Expired';

export interface InventoryItem {
  id: string;
  name: string;
  category: Category;
  sku: string;
  quantity: number;
  minThreshold: number;
  batchNumber: string;
  expirationDate: string; // ISO date string (YYYY-MM-DD)
}

export const EXPIRING_SOON_DAYS = 30;
