'use client';

import {
  ArrowDownToLine,
  ClipboardList,
  History,
  Package,
  PackagePlus,
  Pencil,
  RotateCcw,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { StockEvent, StockEventKind } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ActivityDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  events: StockEvent[];
  onClear: () => void;
  onReset: () => void;
}

const EVENT_ICONS: Record<StockEventKind, LucideIcon> = {
  add: Package,
  edit: Pencil,
  use: ArrowDownToLine,
  receive: PackagePlus,
  dispose: Trash2,
  delete: Trash2,
  ordered: ClipboardList,
  reset: RotateCcw,
};

const EVENT_COLORS: Record<StockEventKind, string> = {
  add: 'text-emerald-600 dark:text-emerald-400',
  edit: 'text-sky-600 dark:text-sky-400',
  use: 'text-orange-600 dark:text-orange-400',
  receive: 'text-primary',
  dispose: 'text-red-600 dark:text-red-400',
  delete: 'text-red-600 dark:text-red-400',
  ordered: 'text-amber-600 dark:text-amber-400',
  reset: 'text-muted-foreground',
};

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function ActivityDialog({
  open,
  onOpenChange,
  events,
  onClear,
  onReset,
}: ActivityDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History aria-hidden="true" className="h-5 w-5 text-primary" />
            Stock activity
          </DialogTitle>
          <DialogDescription>
            Recent changes on this device. Saved in this browser only.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[55vh] space-y-2 overflow-y-auto pr-1">
          {events.length === 0 ? (
            <div className="glass-control flex flex-col items-center gap-2 rounded-2xl px-3 py-8 text-center text-muted-foreground">
              <ClipboardList className="h-8 w-8 opacity-50" />
              <p className="text-sm font-medium">No activity yet</p>
              <p className="text-xs">Use, receive, or edit stock to see changes here.</p>
            </div>
          ) : (
            events.map((event) => {
              const Icon = EVENT_ICONS[event.kind] ?? Package;
              return (
                <div
                  key={event.id}
                  className="glass-control flex items-start gap-2.5 rounded-2xl px-3 py-2.5 text-sm"
                >
                  <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', EVENT_COLORS[event.kind])} />
                  <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <p className="font-medium text-foreground">{event.itemName}</p>
                    <p className="text-xs text-muted-foreground">{event.detail}</p>
                    <time dateTime={event.at} className="mt-1 block text-[11px] text-muted-foreground">
                      {formatTime(event.at)}
                    </time>
                  </div>
                  <div className="shrink-0 text-right">
                    {typeof event.delta === 'number' && (
                      <p
                        className={cn(
                          'text-xs font-semibold tabular-nums',
                          event.delta > 0
                            ? 'text-emerald-800 dark:text-emerald-300'
                            : 'text-orange-800 dark:text-orange-300'
                        )}
                      >
                        {event.delta > 0 ? '+' : ''}
                        {event.delta}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={events.length === 0}
            onClick={onClear}
          >
            Clear activity
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-destructive hover:text-destructive"
            onClick={onReset}
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            Reset demo data
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
