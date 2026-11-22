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
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        {CARDS.map((cfg) => {
          const Icon = cfg.icon;
          const value = summary[cfg.key];
          const proportion =
            summary.total > 0 && cfg.key !== 'total'
              ? Math.min(100, (value / summary.total) * 100)
              : 100;
          return (
            <button
              key={cfg.key}
              type="button"
              onClick={() => onFilter(CARD_FILTERS[cfg.key])}
              aria-label={`Show ${cfg.label.toLowerCase()} items in the inventory table`}
              className="w-full rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Card
                className={cn(
                  'relative flex h-full min-h-[96px] flex-col justify-between overflow-hidden p-3.5 transition-all duration-200 hover:shadow-md active:scale-[0.98] sm:min-h-0 sm:p-5',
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
                <div className="flex items-start justify-between gap-1">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-muted-foreground sm:text-sm">
                      {cfg.label}
                    </p>
                    <p
                      className={cn(
                        'mt-0.5 text-2xl font-bold tabular-nums sm:mt-1 sm:text-3xl',
                        cfg.accentText
                      )}
                    >
                      {value}
                    </p>
                  </div>
                  <div
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-11 sm:w-11 sm:rounded-xl',
                      cfg.iconBg
                    )}
                  >
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                </div>
                {cfg.key !== 'total' && value > 0 && (
                  <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-muted sm:mt-3">
                    <div
                      className={cn(
                        'h-full rounded-full transition-all duration-500',
                        cfg.barColor
                      )}
                      style={{ width: `${proportion}%` }}
                    />
                  </div>
                )}
              </Card>
            </button>
          );
        })}
      </div>
      <Button
        onClick={onAddItem}
        className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-30 h-12 gap-2 rounded-full shadow-lg shadow-primary/30 transition-transform hover:scale-105 sm:static sm:z-auto sm:h-10 sm:rounded-lg sm:shadow-none sm:hover:scale-100"
        size="lg"
      >
        <Plus className="h-5 w-5" />
        Add Item
      </Button>
    </div>
  );
}
