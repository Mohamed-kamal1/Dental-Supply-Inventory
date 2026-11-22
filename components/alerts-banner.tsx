'use client';

import { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/status-badge';
import { getItemFlags, type AlertItem } from '@/hooks/use-inventory';
import { cn } from '@/lib/utils';

interface AlertsBannerProps {
  alerts: AlertItem[];
  onMarkExpiredDisposed: () => void;
}

const GROUP_ORDER = ['Expired', 'Expiring Soon', 'Low Stock'] as const;

const GROUP_LABELS: Record<string, string> = {
  Expired: 'Expired',
  'Expiring Soon': 'Expiring Soon',
  'Low Stock': 'Low Stock',
};

const GROUP_BADGE_COLORS: Record<string, string> = {
  Expired: 'bg-red-500/15 text-red-600 dark:text-red-400',
  'Expiring Soon': 'bg-orange-500/15 text-orange-600 dark:text-orange-400',
  'Low Stock': 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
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
  const expiringCount = groups.find((g) => g.status === 'Expiring Soon')?.items.length ?? 0;
  const lowStockCount = groups.find((g) => g.status === 'Low Stock')?.items.length ?? 0;

  const hasCritical = expiredCount > 0;
  const bannerClass = hasCritical
    ? 'border-red-500/30 bg-red-500/5 dark:border-red-500/25 dark:bg-red-500/10'
    : 'border-amber-500/30 bg-amber-500/5 dark:border-amber-500/25 dark:bg-amber-500/10';

  const visibleGroups = expanded ? groups : groups.map((g) => ({
    ...g,
    items: g.items.slice(0, expanded ? undefined : 2),
  }));

  const totalVisible = visibleGroups.reduce((sum, g) => sum + g.items.length, 0);
  const hasMore = alerts.length > 4 && !expanded;

  return (
    <div
      className={cn(
        'relative rounded-xl border p-3 shadow-sm transition-colors sm:p-4 animate-slide-up',
        bannerClass
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-2 pr-7 sm:items-center sm:pr-0">
          {hasCritical && (
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="absolute inline-flex h-full w-full rounded-full bg-red-500 animate-pulse-dot" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
            </span>
          )}
          <AlertTriangle
            className={cn(
              'h-5 w-5 shrink-0',
              hasCritical ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'
            )}
          />
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              {alerts.length} alert{alerts.length === 1 ? '' : 's'} need attention
            </h2>
            <p className="text-xs text-muted-foreground">
              {expiredCount > 0 && (
                <span className="font-medium text-red-600 dark:text-red-400">
                  {expiredCount} expired
                </span>
              )}
              {expiredCount > 0 && expiringCount > 0 && <span> · </span>}
              {expiringCount > 0 && (
                <span className="font-medium text-orange-600 dark:text-orange-400">
                  {expiringCount} expiring soon
                </span>
              )}
              {(expiredCount > 0 || expiringCount > 0) && lowStockCount > 0 && (
                <span> · </span>
              )}
              {lowStockCount > 0 && (
                <span className="font-medium text-amber-600 dark:text-amber-400">
                  {lowStockCount} low stock
                </span>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:shrink-0">
          {expiredCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              className="h-10 w-full gap-1.5 border-red-500/30 text-xs text-red-600 hover:bg-red-500/10 hover:text-red-700 dark:border-red-500/30 dark:text-red-400 dark:hover:bg-red-500/10 sm:h-8 sm:w-auto"
              onClick={onMarkExpiredDisposed}
            >
              Mark expired as disposed
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1.5 top-1.5 h-8 w-8 shrink-0 sm:static"
            onClick={() => setDismissed(true)}
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Dismiss alerts</span>
          </Button>
        </div>
      </div>

      <div className="mt-3 space-y-3">
        {visibleGroups.map((group) => (
          <div key={group.status}>
            <div className="mb-1.5 flex items-center gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {GROUP_LABELS[group.status]}
              </p>
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 text-xs font-medium',
                  GROUP_BADGE_COLORS[group.status]
                )}
              >
                {group.items.length}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {group.items.map(({ item, status, daysUntilExpiry }) => {
                const flags = getItemFlags(item);
                const extra =
                  status === 'Low Stock' && flags.expiringSoon
                    ? ` · expires in ${daysUntilExpiry}d`
                    : status === 'Expiring Soon' && flags.lowStock
                      ? ` · ${item.quantity} left`
                      : '';
                return (
                  <div
                    key={`${item.id}-${status}`}
                    className="flex items-center gap-2 rounded-lg border border-border/50 bg-card/80 px-3 py-1.5 text-xs transition-colors hover:bg-muted/50"
                  >
                    <span className="font-medium text-foreground">{item.name}</span>
                    <span className="text-muted-foreground">
                      {status === 'Expired'
                        ? `expired ${Math.abs(daysUntilExpiry)}d ago`
                        : status === 'Expiring Soon'
                          ? `expires in ${daysUntilExpiry}d`
                          : `${item.quantity} left (min ${item.minThreshold})`}
                      {extra}
                    </span>
                    <StatusBadge status={status} />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {hasMore && (
        <Button
          variant="ghost"
          size="sm"
          className="mt-2 h-7 text-xs"
          onClick={() => setExpanded(true)}
        >
          Show {alerts.length - totalVisible} more <ChevronDown className="ml-1 h-3.5 w-3.5" />
        </Button>
      )}
      {expanded && (
        <Button
          variant="ghost"
          size="sm"
          className="mt-2 h-7 text-xs"
          onClick={() => setExpanded(false)}
        >
          Show less <ChevronUp className="ml-1 h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );
}
