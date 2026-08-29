'use client';

import { useState } from 'react';
import { Activity, BarChart3, Stethoscope } from 'lucide-react';
import { toast } from 'sonner';
import { AlertsBanner } from '@/components/alerts-banner';
import { Charts } from '@/components/charts';
import { InventoryTable } from '@/components/inventory-table';
import { ItemDialog } from '@/components/item-dialog';
import { MetricCards } from '@/components/metric-cards';
import { ThemeToggle } from '@/components/theme-toggle';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';
import { useInventory } from '@/hooks/use-inventory';
import type { InventoryItem } from '@/lib/types';

export default function Home() {
  const {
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
  } = useInventory();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<InventoryItem | null>(null);
  const [bulkDeleteTarget, setBulkDeleteTarget] = useState<InventoryItem[]>([]);
  const [restockTarget, setRestockTarget] = useState<InventoryItem | null>(null);
  const [chartsVisible, setChartsVisible] = useState(true);

  function handleOpenAdd() {
    setEditingItem(null);
    setDialogOpen(true);
  }

  function handleOpenEdit(item: InventoryItem) {
    setEditingItem(item);
    setDialogOpen(true);
  }

  function handleSubmit(data: Omit<InventoryItem, 'id'>) {
    if (editingItem) {
      updateItem(editingItem.id, data);
      toast.success('Item updated', { description: `${data.name} has been saved.` });
    } else {
      addItem(data);
      toast.success('Item added', { description: `${data.name} has been added to inventory.` });
    }
  }

  function confirmDelete() {
    if (deleteTarget) {
      deleteItem(deleteTarget.id);
      toast.success('Item deleted', { description: `${deleteTarget.name} has been removed.` });
    }
    setDeleteTarget(null);
  }

  function confirmBulkDelete() {
    deleteItems(bulkDeleteTarget.map((i) => i.id));
    toast.success('Items deleted', {
      description: `${bulkDeleteTarget.length} item${bulkDeleteTarget.length === 1 ? '' : 's'} removed.`,
    });
    setBulkDeleteTarget([]);
  }

  function confirmRestock() {
    if (restockTarget) {
      restockItem(restockTarget.id, 10);
      toast.success('Item restocked', {
        description: `Added 10 units to ${restockTarget.name}.`,
      });
    }
    setRestockTarget(null);
  }

  function handleMarkExpiredDisposed() {
    const count = alerts.filter((a) => a.status === 'Expired').length;
    markExpiredDisposed();
    toast.success('Expired items disposed', {
      description: `${count} expired item${count === 1 ? '' : 's'} removed from inventory.`,
    });
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/70 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/30">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold leading-tight text-foreground sm:text-lg">
                Dental Supply Inventory
              </h1>
              <p className="text-xs text-muted-foreground">
                Inventory &amp; Expiry Monitor
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
              <Activity className="h-4 w-4 text-primary" />
              <span>Live monitoring</span>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <AlertsBanner
          alerts={alerts}
          onMarkExpiredDisposed={handleMarkExpiredDisposed}
        />

        <MetricCards summary={summary} onAddItem={handleOpenAdd} />

        {/* Summary strip */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border bg-card px-4 py-3 text-sm shadow-sm animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Total</span>
            <span className="font-semibold tabular-nums text-foreground">{summary.total}</span>
          </div>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-muted-foreground">In Stock</span>
            <span className="font-semibold tabular-nums text-foreground">
              {summary.total - summary.lowStock - summary.expiringSoon - summary.expired}
            </span>
          </div>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <span className="text-muted-foreground">Low</span>
            <span className="font-semibold tabular-nums text-amber-600 dark:text-amber-400">
              {summary.lowStock}
            </span>
          </div>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-orange-500" />
            <span className="text-muted-foreground">Expiring</span>
            <span className="font-semibold tabular-nums text-orange-600 dark:text-orange-400">
              {summary.expiringSoon}
            </span>
          </div>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            <span className="text-muted-foreground">Expired</span>
            <span className="font-semibold tabular-nums text-red-600 dark:text-red-400">
              {summary.expired}
            </span>
          </div>
        </div>

        {/* Collapsible charts section */}
        <div>
          <button
            onClick={() => setChartsVisible((v) => !v)}
            className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-primary"
          >
            <BarChart3 className="h-4 w-4 text-primary" />
            Analytics
            <span
              className={cn(
                'text-muted-foreground transition-transform',
                chartsVisible ? 'rotate-0' : '-rotate-90'
              )}
            >
              ▾
            </span>
          </button>
          {chartsVisible && (
            <div className="animate-fade-in">
              <Charts items={items} />
            </div>
          )}
        </div>

        <section className="rounded-xl border bg-card p-4 shadow-sm sm:p-6 animate-slide-up">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-foreground">
              Inventory
            </h2>
            <p className="text-sm text-muted-foreground">
              Search, filter, and manage your dental supply stock.
            </p>
          </div>
          <InventoryTable
            items={items}
            onEdit={handleOpenEdit}
            onDelete={setDeleteTarget}
            onRestock={setRestockTarget}
            onBulkDelete={setBulkDeleteTarget}
          />
        </section>

        <footer className="pb-4 text-center text-xs text-muted-foreground/80">
          Last updated {lastUpdated.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
          })}{' '}
          on{' '}
          {lastUpdated.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        </footer>
      </main>

      <ItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingItem={editingItem}
        onSubmit={handleSubmit}
      />

      {/* Single delete confirmation */}
      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this item?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget
                ? `"${deleteTarget.name}" will be permanently removed from your inventory. This action cannot be undone.`
                : ''}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={confirmDelete}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk delete confirmation */}
      <AlertDialog
        open={bulkDeleteTarget.length > 0}
        onOpenChange={(open) => !open && setBulkDeleteTarget([])}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {bulkDeleteTarget.length} items?</AlertDialogTitle>
            <AlertDialogDescription>
              These items will be permanently removed from your inventory. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={confirmBulkDelete}
            >
              Delete {bulkDeleteTarget.length} Item{bulkDeleteTarget.length === 1 ? '' : 's'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Restock confirmation */}
      <AlertDialog
        open={restockTarget !== null}
        onOpenChange={(open) => !open && setRestockTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restock this item?</AlertDialogTitle>
            <AlertDialogDescription>
              {restockTarget
                ? `10 units will be added to "${restockTarget.name}", bringing the total from ${restockTarget.quantity} to ${restockTarget.quantity + 10}.`
                : ''}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRestock}>
              Add 10 Units
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
