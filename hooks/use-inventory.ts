'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { SEED_ITEMS } from '@/lib/mock-data';
import {
  CATEGORIES,
  EXPIRING_SOON_DAYS,
  type AlertStatus,
  type Category,
  type InventoryItem,
  type ItemFlags,
  type ItemStatus,
  type StockEvent,
} from '@/lib/types';

const STORAGE_KEY = 'dental-inventory/v1';
const STORAGE_VERSION = 1;
const MAX_EVENTS = 200;

function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + 'T00:00:00');
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

/** Warnings are independent: an item can be both low on stock and near expiry. */
export function getItemFlags(item: InventoryItem): ItemFlags {
  const days = daysUntil(item.expirationDate);
  return {
    expired: days < 0,
    expiringSoon: days >= 0 && days <= EXPIRING_SOON_DAYS,
    lowStock: item.quantity <= item.minThreshold,
  };
}

/** One badge for display, with expiry taking priority over low stock. */
export function getItemStatus(item: InventoryItem): ItemStatus {
  const flags = getItemFlags(item);
  if (flags.expired) return 'Expired';
  if (flags.expiringSoon) return 'Expiring Soon';
  if (flags.lowStock) return 'Low Stock';
  return 'In Stock';
}

export function matchesStatus(item: InventoryItem, status: ItemStatus | 'All'): boolean {
  if (status === 'All') return true;
  const flags = getItemFlags(item);
  switch (status) {
    case 'Expired':
      return flags.expired;
    case 'Expiring Soon':
      return flags.expiringSoon;
    case 'Low Stock':
      return flags.lowStock;
    case 'In Stock':
      return !flags.expired && !flags.expiringSoon && !flags.lowStock;
  }
}

export interface AlertItem {
  item: InventoryItem;
  status: AlertStatus;
  daysUntilExpiry: number;
}

export interface InventorySummary {
  total: number;
  inStock: number;
  lowStock: number;
  expiringSoon: number;
  expired: number;
}

const STATUS_SEVERITY: Record<AlertStatus, number> = {
  Expired: 0,
  'Expiring Soon': 1,
  'Low Stock': 2,
};

function makeId(prefix: string): string {
  let random: string;
  try {
    random =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().slice(0, 8)
        : Math.random().toString(36).slice(2, 10);
  } catch {
    random = Math.random().toString(36).slice(2, 10);
  }
  return `${prefix}-${Date.now()}-${random}`;
}

function isInventoryItem(value: unknown): value is InventoryItem {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.name === 'string' &&
    typeof v.category === 'string' &&
    CATEGORIES.includes(v.category as Category) &&
    typeof v.sku === 'string' &&
    typeof v.quantity === 'number' &&
    typeof v.minThreshold === 'number' &&
    typeof v.batchNumber === 'string' &&
    typeof v.expirationDate === 'string'
  );
}

function isStockEvent(value: unknown): value is StockEvent {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.at === 'string' &&
    typeof v.kind === 'string' &&
    typeof v.itemName === 'string' &&
    typeof v.detail === 'string'
  );
}

interface StoredState {
  items: InventoryItem[];
  history: StockEvent[];
}

function loadStoredState(): StoredState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const data = parsed as Record<string, unknown>;
    if (data.version !== STORAGE_VERSION || !Array.isArray(data.items)) return null;
    return {
      items: data.items.filter(isInventoryItem),
      history: Array.isArray(data.history) ? data.history.filter(isStockEvent) : [],
    };
  } catch {
    // Corrupt or unavailable storage: fall back to the seed data.
    return null;
  }
}

export function useInventory() {
  const [items, setItems] = useState<InventoryItem[]>(SEED_ITEMS);
  const [history, setHistory] = useState<StockEvent[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Load before persisting so the seed data never overwrites saved changes.
  useEffect(() => {
    const stored = loadStoredState();
    if (stored) {
      setItems(stored.items);
      setHistory(stored.history);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ version: STORAGE_VERSION, items, history })
      );
    } catch {
      // Storage may be disabled (private browsing, quota). The app still works
      // for this session.
    }
  }, [items, history, hydrated]);

  const touch = useCallback(() => setLastUpdated(new Date()), []);

  const record = useCallback(
    (event: Omit<StockEvent, 'id' | 'at'>) => {
      setHistory((prev) =>
        [
          { ...event, id: makeId('evt'), at: new Date().toISOString() },
          ...prev,
        ].slice(0, MAX_EVENTS)
      );
      touch();
    },
    [touch]
  );

  const addItem = useCallback(
    (item: Omit<InventoryItem, 'id'>) => {
      const newItem = { ...item, id: makeId('itm') };
      setItems((prev) => [newItem, ...prev]);
      record({
        kind: 'add',
        itemName: newItem.name,
        detail: `Added ${newItem.quantity} units · batch ${newItem.batchNumber}`,
        delta: newItem.quantity,
        quantityAfter: newItem.quantity,
      });
      return newItem;
    },
    [record]
  );

  const updateItem = useCallback(
    (id: string, patch: Partial<InventoryItem>) => {
      const current = items.find((it) => it.id === id);
      if (!current) return;
      setItems((prev) =>
        prev.map((it) => (it.id === id ? { ...it, ...patch } : it))
      );
      const changed = (Object.keys(patch) as Array<keyof InventoryItem>).filter(
        (key) => current[key] !== patch[key]
      );
      record({
        kind: 'edit',
        itemName: current.name,
        detail: changed.length
          ? `Updated ${changed.join(', ')}`
          : 'Saved item details',
        delta:
          patch.quantity === undefined
            ? undefined
            : patch.quantity - current.quantity,
        quantityAfter: patch.quantity ?? current.quantity,
      });
    },
    [items, record]
  );

  const deleteItem = useCallback(
    (id: string) => {
      const current = items.find((it) => it.id === id);
      if (!current) return;
      setItems((prev) => prev.filter((it) => it.id !== id));
      record({
        kind: 'delete',
        itemName: current.name,
        detail: `Deleted batch ${current.batchNumber} (${current.quantity} units)`,
      });
    },
    [items, record]
  );

  const deleteItems = useCallback(
    (ids: string[]) => {
      const set = new Set(ids);
      const removed = items.filter((it) => set.has(it.id));
      if (removed.length === 0) return;
      setItems((prev) => prev.filter((it) => !set.has(it.id)));
      record({
        kind: 'delete',
        itemName:
          removed.length === 1
            ? removed[0].name
            : `${removed.length} items`,
        detail: `Deleted ${removed.map((it) => it.name).join(', ')}`,
      });
    },
    [items, record]
  );

  /** Take stock out of the current batch; never below zero. */
  const consumeItem = useCallback(
    (id: string, amount: number) => {
      const current = items.find((it) => it.id === id);
      if (!current || amount <= 0) return;
      const used = Math.min(amount, current.quantity);
      setItems((prev) =>
        prev.map((it) =>
          it.id === id ? { ...it, quantity: Math.max(0, it.quantity - used) } : it
        )
      );
      record({
        kind: 'use',
        itemName: current.name,
        detail: `Used ${used} unit${used === 1 ? '' : 's'} from batch ${current.batchNumber}`,
        delta: -used,
        quantityAfter: Math.max(0, current.quantity - used),
      });
    },
    [items, record]
  );

  /**
   * Receive stock. Matching batch + expiry tops up the existing entry; anything
   * else creates a separate batch so its expiry is tracked correctly.
   */
  const receiveStock = useCallback(
    (
      item: InventoryItem,
      amount: number,
      batchNumber: string,
      expirationDate: string,
      asNewBatch: boolean
    ) => {
      if (amount <= 0) return;
      const batch = batchNumber.trim() || item.batchNumber;
      const sameBatch =
        !asNewBatch && batch === item.batchNumber && expirationDate === item.expirationDate;

      if (sameBatch) {
        setItems((prev) =>
          prev.map((it) =>
            it.id === item.id
              ? { ...it, quantity: it.quantity + amount, ordered: false }
              : it
          )
        );
        record({
          kind: 'receive',
          itemName: item.name,
          detail: `Received ${amount} unit${amount === 1 ? '' : 's'} into batch ${batch}`,
          delta: amount,
          quantityAfter: item.quantity + amount,
        });
      } else {
        const newItem: InventoryItem = {
          ...item,
          id: makeId('itm'),
          batchNumber: batch,
          expirationDate,
          quantity: amount,
          ordered: false,
        };
        setItems((prev) => [newItem, ...prev]);
        record({
          kind: 'receive',
          itemName: newItem.name,
          detail: `Received ${amount} unit${amount === 1 ? '' : 's'} as new batch ${batch} (expires ${expirationDate})`,
          delta: amount,
          quantityAfter: amount,
        });
      }
    },
    [record]
  );

  /** Kept for callers that just need a quick fixed top-up. */
  const restockItem = useCallback(
    (id: string, amount: number) => {
      const item = items.find((it) => it.id === id);
      if (!item) return;
      receiveStock(item, amount, item.batchNumber, item.expirationDate, false);
    },
    [items, receiveStock]
  );

  const toggleOrdered = useCallback(
    (id: string) => {
      const current = items.find((it) => it.id === id);
      if (!current) return;
      const next = !current.ordered;
      setItems((prev) =>
        prev.map((it) => (it.id === id ? { ...it, ordered: next } : it))
      );
      record({
        kind: 'ordered',
        itemName: current.name,
        detail: next
          ? `Marked batch ${current.batchNumber} as ordered`
          : `Cleared ordered mark on batch ${current.batchNumber}`,
      });
    },
    [items, record]
  );

  const markExpiredDisposed = useCallback(() => {
    const expired = items.filter((it) => getItemFlags(it).expired);
    if (expired.length === 0) return;
    setItems((prev) => prev.filter((it) => !getItemFlags(it).expired));
    record({
      kind: 'dispose',
      itemName: expired.length === 1 ? expired[0].name : `${expired.length} items`,
      detail: `Disposed of expired stock: ${expired
        .map((it) => `${it.name} (${it.batchNumber}, ${it.quantity} units)`)
        .join(', ')}`,
    });
  }, [items, record]);

  const resetDemo = useCallback(() => {
    setItems(SEED_ITEMS.map((it) => ({ ...it })));
    setHistory([]);
    touch();
  }, [touch]);

  const clearHistory = useCallback(() => {
    setHistory([]);
    touch();
  }, [touch]);

  const summary: InventorySummary = useMemo(() => {
    const result: InventorySummary = {
      total: items.length,
      inStock: 0,
      lowStock: 0,
      expiringSoon: 0,
      expired: 0,
    };
    for (const item of items) {
      const flags = getItemFlags(item);
      if (flags.expired) result.expired += 1;
      if (flags.expiringSoon) result.expiringSoon += 1;
      if (flags.lowStock) result.lowStock += 1;
      if (!flags.expired && !flags.expiringSoon && !flags.lowStock)
        result.inStock += 1;
    }
    return result;
  }, [items]);

  // One alert per active warning, so an item that is both low and near expiry
  // shows up on both work lists.
  const alerts: AlertItem[] = useMemo(() => {
    const result: AlertItem[] = [];
    for (const item of items) {
      const flags = getItemFlags(item);
      const days = daysUntil(item.expirationDate);
      if (flags.expired) result.push({ item, status: 'Expired', daysUntilExpiry: days });
      if (flags.expiringSoon)
        result.push({ item, status: 'Expiring Soon', daysUntilExpiry: days });
      if (flags.lowStock) result.push({ item, status: 'Low Stock', daysUntilExpiry: days });
    }
    return result.sort((a, b) => {
      const sev = STATUS_SEVERITY[a.status] - STATUS_SEVERITY[b.status];
      if (sev !== 0) return sev;
      return a.daysUntilExpiry - b.daysUntilExpiry;
    });
  }, [items]);

  return {
    items,
    summary,
    alerts,
    history,
    hydrated,
    lastUpdated,
    addItem,
    updateItem,
    deleteItem,
    deleteItems,
    consumeItem,
    receiveStock,
    restockItem,
    toggleOrdered,
    markExpiredDisposed,
    resetDemo,
    clearHistory,
  };
}
