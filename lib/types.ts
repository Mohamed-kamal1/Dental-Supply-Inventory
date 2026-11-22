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
export type AlertStatus = Exclude<ItemStatus, 'In Stock'>;

export interface ItemFlags {
  expired: boolean;
  expiringSoon: boolean;
  lowStock: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: Category;
  sku: string;
  quantity: number;
  minThreshold: number;
  batchNumber: string;
  expirationDate: string; // ISO date string (YYYY-MM-DD)
  ordered?: boolean; // stock has been ordered but not yet received
}

export type StockEventKind =
  | 'add'
  | 'edit'
  | 'use'
  | 'receive'
  | 'dispose'
  | 'delete'
  | 'ordered'
  | 'reset';

export interface StockEvent {
  id: string;
  at: string; // ISO timestamp
  kind: StockEventKind;
  itemName: string;
  detail: string;
  delta?: number;
  quantityAfter?: number;
}

export const EXPIRING_SOON_DAYS = 30;
