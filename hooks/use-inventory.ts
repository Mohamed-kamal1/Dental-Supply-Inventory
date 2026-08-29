'use client';

import { useCallback, useMemo, useState } from 'react';
import { SEED_ITEMS } from '@/lib/mock-data';
import {
  EXPIRING_SOON_DAYS,
  type InventoryItem,
  type ItemStatus,
} from '@/lib/types';

function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + 'T00:00:00');
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export function getItemStatus(item: InventoryItem): ItemStatus {
  const days = daysUntil(item.expirationDate);
  if (days < 0) return 'Expired';
  if (days <= EXPIRING_SOON_DAYS) return 'Expiring Soon';
  if (item.quantity <= item.minThreshold) return 'Low Stock';
  return 'In Stock';
}

export interface AlertItem {
  item: InventoryItem;
  status: ItemStatus;
  daysUntilExpiry: number;
}

export interface InventorySummary {
  total: number;
  lowStock: number;
  expiringSoon: number;
  expired: number;
}

const STATUS_SEVERITY: Record<ItemStatus, number> = {
  Expired: 0,
  'Expiring Soon': 1,
  'Low Stock': 2,
  'In Stock': 3,
};

export function useInventory() {
  const [items, setItems] = useState<InventoryItem[]>(SEED_ITEMS);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const touch = useCallback(() => setLastUpdated(new Date()), []);

  const addItem = useCallback(
    (item: Omit<InventoryItem, 'id'>) => {
      setItems((prev) => [{ ...item, id: `itm-${Date.now()}` }, ...prev]);
      touch();
    },
    [touch]
  );

  const updateItem = useCallback(
    (id: string, patch: Partial<InventoryItem>) => {
      setItems((prev) =>
        prev.map((it) => (it.id === id ? { ...it, ...patch } : it))
      );
      touch();
    },
    [touch]
  );

  const deleteItem = useCallback(
    (id: string) => {
      setItems((prev) => prev.filter((it) => it.id !== id));
      touch();
    },
    [touch]
  );

  const deleteItems = useCallback(
    (ids: string[]) => {
      const set = new Set(ids);
      setItems((prev) => prev.filter((it) => !set.has(it.id)));
      touch();
    },
    [touch]
  );

  const restockItem = useCallback(
    (id: string, amount: number) => {
      setItems((prev) =>
        prev.map((it) =>
          it.id === id ? { ...it, quantity: it.quantity + amount } : it
        )
      );
      touch();
    },
    [touch]
  );

  const markExpiredDisposed = useCallback(() => {
    setItems((prev) =>
      prev.filter((it) => getItemStatus(it) !== 'Expired')
    );
    touch();
  }, [touch]);

  const summary: InventorySummary = useMemo(() => {
    let lowStock = 0;
    let expiringSoon = 0;
    let expired = 0;
    for (const item of items) {
      const status = getItemStatus(item);
      if (status === 'Low Stock') lowStock += 1;
      if (status === 'Expiring Soon') expiringSoon += 1;
      if (status === 'Expired') expired += 1;
    }
    return { total: items.length, lowStock, expiringSoon, expired };
  }, [items]);

  const alerts: AlertItem[] = useMemo(() => {
    return items
      .map((item) => ({
        item,
        status: getItemStatus(item),
        daysUntilExpiry: daysUntil(item.expirationDate),
      }))
      .filter(
        (a) =>
          a.status === 'Expired' ||
          a.status === 'Expiring Soon' ||
          a.status === 'Low Stock'
      )
      .sort((a, b) => {
        const sev = STATUS_SEVERITY[a.status] - STATUS_SEVERITY[b.status];
        if (sev !== 0) return sev;
        return a.daysUntilExpiry - b.daysUntilExpiry;
      });
  }, [items]);

  return {
    items,
    summary,
    alerts,
    lastUpdated,
    addItem,
    updateItem,
    deleteItem,
    deleteItems,
    restockItem,
    markExpiredDisposed,
  };
}
