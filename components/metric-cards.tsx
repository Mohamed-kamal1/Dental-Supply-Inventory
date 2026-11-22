'use client';

import { Package, AlertTriangle, Clock, XCircle, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { InventorySummary } from '@/hooks/use-inventory';
import type { ItemStatus } from '@/lib/types';

interface MetricCardsProps {
  summary: InventorySummary;
  onAddItem: () => void;
  onFilter: (status: ItemStatus | 'All') => void;
}

interface CardConfig {
  key: keyof InventorySummary;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  accentText: string;
  iconBg: string;
  barColor: string;
  hoverBorder: string;
  staggerClass: string;
}

const CARDS: CardConfig[] = [
  {
    key: 'total',
    label: 'Total Items',
    icon: Package,
    accentText: 'text-foreground',
    iconBg: 'bg-primary/10 text-primary dark:bg-primary/15',
    barColor: 'bg-primary',
    hoverBorder: 'hover:border-primary/40',
    staggerClass: 'animate-stagger-1',
  },
  {
    key: 'lowStock',
    label: 'Low Stock',
    icon: AlertTriangle,
    accentText: 'text-amber-600 dark:text-amber-400',
    iconBg: 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    barColor: 'bg-amber-500',
    hoverBorder: 'hover:border-amber-500/40',
    staggerClass: 'animate-stagger-2',
  },
  {
    key: 'expiringSoon',
    label: 'Expiring Soon',
    icon: Clock,
    accentText: 'text-orange-600 dark:text-orange-400',
    iconBg: 'bg-orange-500/10 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400',
    barColor: 'bg-orange-500',
    hoverBorder: 'hover:border-orange-500/40',
    staggerClass: 'animate-stagger-3',
  },
  {
    key: 'expired',
    label: 'Expired',
    icon: XCircle,
    accentText: 'text-red-600 dark:text-red-400',
    iconBg: 'bg-red-500/10 text-red-600 dark:bg-red-500/15 dark:text-red-400',
    barColor: 'bg-red-500',
    hoverBorder: 'hover:border-red-500/40',
    staggerClass: 'animate-stagger-4',
  },
];

const CARD_FILTERS: Record<keyof InventorySummary, ItemStatus | 'All'> = {
  total: 'All',
  inStock: 'In Stock',
  lowStock: 'Low Stock',
  expiringSoon: 'Expiring Soon',
  expired: 'Expired',
};

export function MetricCards({ summary, onAddItem, onFilter }: MetricCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {CARDS.map((cfg) => {
        const Icon = cfg.icon;
        const value = summary[cfg.key];
        const proportion = summary.total > 0 && cfg.key !== 'total'
          ? Math.min(100, (value / summary.total) * 100)
          : 100;
        return (
          <button
            key={cfg.key}
            type="button"
            onClick={() => onFilter(CARD_FILTERS[cfg.key])}
            aria-label={`Show ${cfg.label.toLowerCase()} items in the inventory table`}
            className="w-full text-left"
          >
          <Card
            className={cn(
              'relative h-full overflow-hidden p-5 transition-all duration-200 hover:shadow-md',
              cfg.hoverBorder,
              cfg.staggerClass
            )}
          >
            <div
              className={cn(
                'absolute left-0 top-0 h-full w-1 transition-opacity',
                cfg.barColor,
                value === 0 ? 'opacity-0' : 'opacity-100'
              )}
            />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  {cfg.label}
                </p>
                <p className={cn('mt-1 text-3xl font-bold tabular-nums', cfg.accentText)}>
                  {value}
                </p>
              </div>
              <div
                className={cn(
                  'flex h-11 w-11 items-center justify-center rounded-xl',
                  cfg.iconBg
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
            {cfg.key !== 'total' && value > 0 && (
              <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={cn('h-full rounded-full transition-all duration-500', cfg.barColor)}
                  style={{ width: `${proportion}%` }}
                />
              </div>
            )}
          </Card>
          </button>
        );
      })}
      <Button
        onClick={onAddItem}
        className="fixed bottom-6 right-6 z-30 h-12 gap-2 rounded-full shadow-lg shadow-primary/30 transition-transform hover:scale-105 sm:static sm:z-auto sm:h-auto sm:rounded-lg sm:shadow-none sm:hover:scale-100"
        size="lg"
      >
        <Plus className="h-5 w-5" />
        Add Item
      </Button>
    </div>
  );
}
