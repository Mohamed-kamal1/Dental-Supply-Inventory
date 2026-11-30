'use client';

import { useState } from 'react';
import { AlertTriangle, ChevronDown, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { AlertItem } from '@/hooks/use-inventory';
import { cn } from '@/lib/utils';

interface AlertsBannerProps {
  alerts: AlertItem[];
  onMarkExpiredDisposed: () => void;
}

const GROUP_ORDER = ['Expired', 'Expiring Soon', 'Low Stock'] as const;

const GROUP_BADGE_COLORS = {
  Expired: 'bg-rose-500/10 text-rose-800 dark:text-rose-300',
  'Expiring Soon': 'bg-orange-500/10 text-orange-800 dark:text-orange-300',
  'Low Stock': 'bg-amber-500/10 text-amber-800 dark:text-amber-300',
};

export function AlertsBanner({ alerts, onMarkExpiredDisposed }: AlertsBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const [expanded, setExpanded] = useState(false);

  if (alerts.length === 0 || dismissed) return null;

  const groups = GROUP_ORDER.map((status) => ({
    status,
    items: alerts.filter((a) => a.status === status),
  })).filter((g) => g.items.length > 0);

  const expiredCount = groups.find((g) => g.status === 'Expired')?.items.length ?? 0;

  return (
    <section aria-label="Inventory alerts" className="glass-panel rounded-3xl p-2.5 sm:p-3">
      <div className="flex items-start gap-1 sm:items-center sm:gap-2">
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls="inventory-alert-details"
          onClick={() => setExpanded((show) => !show)}
          className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-2xl p-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-3"
        >
          <span
            className={cn(
              'glass-control flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11',
              expiredCount > 0 ? GROUP_BADGE_COLORS.Expired : GROUP_BADGE_COLORS['Low Stock']
            )}
          >
            <AlertTriangle aria-hidden="true" className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold sm:text-base">
              {alerts.length} {alerts.length === 1 ? 'alert needs' : 'alerts need'} attention
            </span>
            <span className="mt-1 flex flex-wrap gap-1 sm:gap-1.5">
              {groups.map(({ status, items }) => (
                <span
                  key={status}
                  className={cn(
                    'whitespace-nowrap rounded-full px-1.5 py-0.5 text-[11px] font-medium sm:px-2',
                    GROUP_BADGE_COLORS[status]
                  )}
                >
                  {items.length} {status.toLowerCase()}
                </span>
              ))}
            </span>
          </span>
          <span className="ml-auto flex shrink-0 items-center gap-2 text-sm font-medium text-primary">
            <span className="hidden group-hover:underline sm:inline">{expanded ? 'Hide details' : 'View details'}</span>
            <ChevronDown
              aria-hidden="true"
              className={cn('h-4 w-4 motion-safe:transition-transform', expanded && 'rotate-180')}
            />
          </span>
        </button>
        <Button
          variant="ghost"
          size="icon"
          className="h-11 w-11 shrink-0 text-muted-foreground"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss alerts"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </Button>
      </div>

      <div id="inventory-alert-details" hidden={!expanded} className="mt-3 border-t pt-3">
        {expanded && (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {groups.map(({ status, items }) => (
                <div key={status} className="glass-control min-w-0 rounded-2xl p-3">
                  <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {status}
                  </h2>
                  <ul className="mt-1 divide-y divide-border">
                    {items.map(({ item, daysUntilExpiry }) => (
                      <li key={item.id} className="py-2 text-sm">
                        <p className="break-words font-medium">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {status === 'Expired'
                            ? `Expired ${Math.abs(daysUntilExpiry)}d ago`
                            : status === 'Expiring Soon'
                              ? `Expires in ${daysUntilExpiry}d`
                              : `${item.quantity} left (min ${item.minThreshold})`}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {expiredCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="mt-3 h-11 w-full text-destructive hover:text-destructive sm:w-auto"
                onClick={onMarkExpiredDisposed}
              >
                Mark expired as disposed
              </Button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
