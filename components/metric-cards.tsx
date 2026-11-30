'use client';

import { AlertTriangle, ArrowDownRight, Clock, Package, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { InventorySummary } from '@/hooks/use-inventory';
import type { ItemStatus } from '@/lib/types';

interface MetricCardsProps {
  summary: InventorySummary;
  statusFilter: ItemStatus | 'All';
  onFilter: (status: ItemStatus | 'All') => void;
  loading: boolean;
}

interface CardConfig {
  key: Exclude<keyof InventorySummary, 'inStock'>;
  status: ItemStatus | 'All';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  barColor: string;
}

const CARDS: CardConfig[] = [
  {
    key: 'total',
    status: 'All',
    label: 'Total items',
    icon: Package,
    iconColor: 'bg-teal-500/10 text-primary',
    barColor: 'bg-teal-500',
  },
  {
    key: 'lowStock',
    status: 'Low Stock',
    label: 'Low stock',
    icon: AlertTriangle,
    iconColor: 'bg-amber-500/10 text-amber-800 dark:text-amber-300',
    barColor: 'bg-amber-500',
  },
  {
    key: 'expiringSoon',
    status: 'Expiring Soon',
    label: 'Expiring soon',
    icon: Clock,
    iconColor: 'bg-orange-500/10 text-orange-800 dark:text-orange-300',
    barColor: 'bg-orange-500',
  },
  {
    key: 'expired',
    status: 'Expired',
    label: 'Expired',
    icon: XCircle,
    iconColor: 'bg-rose-500/10 text-rose-800 dark:text-rose-300',
    barColor: 'bg-rose-500',
  },
];

export function MetricCards({ summary, statusFilter, onFilter, loading }: MetricCardsProps) {
  return (
    <div aria-busy={loading} className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-4">
      {CARDS.map(({ key, status, label, icon: Icon, iconColor, barColor }) => {
        const value = summary[key];
        const proportion = summary.total > 0 ? (value / summary.total) * 100 : 0;

        return (
          <button
            key={key}
            type="button"
            disabled={loading}
            onClick={() => onFilter(status)}
            aria-controls="inventory-section"
            aria-label={loading ? `${label}: loading` : `${label}: ${value}. Filter inventory.`}
            aria-pressed={statusFilter === status}
            className="glass-panel group min-w-0 rounded-3xl p-3 text-left transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-pressed:border-primary/50 sm:p-4 lg:p-5"
          >
            <span className="flex items-start justify-between gap-2">
              <span className={cn('glass-control flex h-8 w-8 items-center justify-center rounded-xl sm:h-10 sm:w-10', iconColor)}>
                <Icon aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />
              </span>
              <ArrowDownRight aria-hidden="true" className="h-4 w-4 text-muted-foreground group-hover:text-primary group-aria-pressed:text-primary" />
            </span>
            <span className="mt-2 block text-3xl font-semibold leading-none tracking-tight tabular-nums sm:mt-3 sm:text-4xl">
              {loading ? '—' : value}
            </span>
            <span className="mt-1 block text-xs font-medium text-muted-foreground sm:text-sm">
              {label}
            </span>
            <span aria-hidden="true" className="mt-2.5 block h-1 overflow-hidden rounded-full bg-foreground/10 sm:mt-3">
              <span
                className={cn('block h-full rounded-full motion-safe:transition-[width]', barColor)}
                style={{ width: `${proportion}%` }}
              />
            </span>
          </button>
        );
      })}
    </div>
  );
}
