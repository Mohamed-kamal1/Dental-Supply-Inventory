'use client';

import { useEffect, useState } from 'react';
import { Activity, BarChart3, History, Stethoscope } from 'lucide-react';
import { toast } from 'sonner';
import { ActivityDialog } from '@/components/activity-dialog';
import { AlertsBanner } from '@/components/alerts-banner';
import { Charts } from '@/components/charts';
import { InventoryTable, type TableSortRequest } from '@/components/inventory-table';
import { ItemDialog } from '@/components/item-dialog';
import { MetricCards } from '@/components/metric-cards';
import { StockDialog, type StockDialogMode } from '@/components/stock-dialog';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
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
import type { InventoryItem, ItemStatus } from '@/lib/types';

interface StockTarget {
  mode: StockDialogMode;
  item: InventoryItem;
}

export default function Home() {
  const {
    items,
    summary,
    alerts,
    history,
    lastUpdated,
    addItem,
    updateItem,
    deleteItem,
    deleteItems,
    consumeItem,
    receiveStock,
    toggleOrdered,
    markExpiredDisposed,
    resetDemo,
    clearHistory,
  } = useInventory();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<InventoryItem | null>(null);
  const [bulkDeleteTarget, setBulkDeleteTarget] = useState<InventoryItem[]>([]);
  const [stockTarget, setStockTarget] = useState<StockTarget | null>(null);
  const [chartsVisible, setChartsVisible] = useState(true);
  const [statusFilter, setStatusFilter] = useState<ItemStatus | 'All'>('All');
  const [sortRequest, setSortRequest] = useState<TableSortRequest | null>(null);

  useEffect(() => {
    // Charts are useful but long on a phone; start collapsed there.
    if (window.matchMedia('(max-width: 767px)').matches) setChartsVisible(false);
  }, []);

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

  function handleFilter(status: ItemStatus | 'All') {
    setStatusFilter(status);
    const sort: Pick<TableSortRequest, 'key' | 'dir'> =
      status === 'Low Stock'
        ? { key: 'quantity', dir: 'asc' }
        : status === 'Expiring Soon' || status === 'Expired'
          ? { key: 'expirationDate', dir: 'asc' }
          : { key: 'name', dir: 'asc' };
    setSortRequest({ ...sort, nonce: Date.now() + Math.random() });
    document
      .getElementById('inventory-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleUse(item: InventoryItem, amount: number) {
    consumeItem(item.id, amount);
    toast.success('Stock used', {
      description: `${amount} unit${amount === 1 ? '' : 's'} removed from ${item.name}.`,
    });
  }

  function handleReceive(
    item: InventoryItem,
    amount: number,
    batchNumber: string,
    expirationDate: string,
    asNewBatch: boolean
  ) {
    receiveStock(item, amount, batchNumber, expirationDate, asNewBatch);
    toast.success('Stock received', {
      description: asNewBatch
        ? `${amount} unit${amount === 1 ? '' : 's'} added as batch ${batchNumber}.`
        : `${amount} unit${amount === 1 ? '' : 's'} added to ${item.name}.`,
    });
  }

  function handleToggleOrdered(item: InventoryItem) {
    toggleOrdered(item.id);
    toast.success(item.ordered ? 'Ordered mark cleared' : 'Marked as ordered', {
      description: `${item.name} ${item.ordered ? 'is no longer marked as ordered.' : 'will be flagged as ordered until received.'}`,
    });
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

  function handleMarkExpiredDisposed() {
    const count = alerts.filter((a) => a.status === 'Expired').length;
    markExpiredDisposed();
    toast.success('Expired items disposed', {
      description: `${count} expired item${count === 1 ? '' : 's'} removed from inventory.`,
    });
  }

  function handleReset() {
    resetDemo();
    setActivityOpen(false);
    toast.success('Demo data restored', {
      description: 'Your previous changes on this device were cleared.',
    });
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/70 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6 sm:py-3 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/30 sm:h-10 sm:w-10">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold leading-tight text-foreground sm:text-lg">
                Dental Supply Inventory
              </h1>
              <p className="hidden text-xs text-muted-foreground sm:block">
                Inventory &amp; Expiry Monitor
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
              <Activity className="h-4 w-4 text-primary" />
              <span>Live monitoring</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-9 w-9 gap-2 px-0 sm:h-auto sm:w-auto sm:px-3"
              onClick={() => setActivityOpen(true)}
            >
              <History className="h-4 w-4" />
              <span className="hidden sm:inline">Activity</span>
              <span className="sr-only sm:hidden">Stock activity</span>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-4 px-3 py-4 sm:space-y-6 sm:px-6 lg:px-8 lg:py-8">
        <AlertsBanner
          alerts={alerts}
          onMarkExpiredDisposed={handleMarkExpiredDisposed}
        />

        <MetricCards
          summary={summary}
          onAddItem={handleOpenAdd}
          onFilter={handleFilter}
        />

        {/* Summary strip */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-lg border bg-card px-3 py-3 text-sm shadow-sm sm:flex sm:flex-wrap sm:items-center sm:gap-x-6 sm:px-4 animate-fade-in">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Total</span>
            <span className="font-semibold tabular-nums text-foreground">{summary.total}</span>
          </div>
          <div className="hidden h-4 w-px bg-border sm:block" />
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
            <span className="text-muted-foreground">In Stock</span>
            <span className="font-semibold tabular-nums text-foreground">
              {summary.inStock}
            </span>
          </div>
          <div className="hidden h-4 w-px bg-border sm:block" />
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500" />
            <span className="text-muted-foreground">Low</span>
            <span className="font-semibold tabular-nums text-amber-600 dark:text-amber-400">
              {summary.lowStock}
            </span>
          </div>
          <div className="hidden h-4 w-px bg-border sm:block" />
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-orange-500" />
            <span className="text-muted-foreground">Expiring</span>
            <span className="font-semibold tabular-nums text-orange-600 dark:text-orange-400">
              {summary.expiringSoon}
            </span>
          </div>
          <div className="hidden h-4 w-px bg-border sm:block" />
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-red-500" />
            <span className="text-muted-foreground">Expired</span>
            <span className="font-semibold tabular-nums text-red-600 dark:text-red-400">
              {summary.expired}
            </span>
          </div>
          <p className="col-span-2 w-full text-xs text-muted-foreground sm:mt-1">
            Counts can overlap: an item can be both low on stock and near expiry.
            Click a card above to see its work list.
          </p>
        </div>

        {/* Collapsible charts section */}
        <div>
          <button
            onClick={() => setChartsVisible((v) => !v)}
            className="mb-3 flex min-h-10 items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-primary"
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

        <section
          id="inventory-section"
          className="scroll-mt-20 rounded-xl border bg-card p-3 shadow-sm sm:scroll-mt-24 sm:p-6 animate-slide-up"
        >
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
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            onEdit={handleOpenEdit}
            onDelete={setDeleteTarget}
            onUse={(item) => setStockTarget({ mode: 'use', item })}
            onReceive={(item) => setStockTarget({ mode: 'receive', item })}
            onToggleOrdered={handleToggleOrdered}
            onBulkDelete={setBulkDeleteTarget}
            sortRequest={sortRequest}
          />
        </section>

        <footer className="space-y-1 pb-24 text-center text-xs text-muted-foreground/80 sm:pb-4">
          <p>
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
          </p>
          <p>Changes are saved in this browser only, on this device.</p>
        </footer>
      </main>

      <ItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingItem={editingItem}
        onSubmit={handleSubmit}
      />

      <StockDialog
        open={stockTarget !== null}
        onOpenChange={(open) => !open && setStockTarget(null)}
        mode={stockTarget?.mode ?? 'use'}
        item={stockTarget?.item ?? null}
        onUse={handleUse}
        onReceive={handleReceive}
      />

      <ActivityDialog
        open={activityOpen}
        onOpenChange={setActivityOpen}
        events={history}
        onClear={() => {
          clearHistory();
          toast.success('Activity cleared');
        }}
        onReset={handleReset}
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
    </div>
  );
}
