'use client';

import { useEffect, useState } from 'react';
import { BarChart3, CheckCircle2, ChevronDown, History, Plus, Stethoscope } from 'lucide-react';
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
    hydrated,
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
      ?.scrollIntoView({ block: 'start' });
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
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 mx-auto max-w-7xl px-3 pt-2 sm:px-6 sm:pt-3 lg:px-8">
        <div className="glass-frost flex items-center justify-between gap-2 rounded-full p-1.5 sm:px-2">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <span className="glass-button flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground sm:h-11 sm:w-11">
              <Stethoscope aria-hidden="true" className="h-5 w-5" />
            </span>
            <p className="text-sm font-semibold leading-tight tracking-tight sm:text-base">
              Dental Supply Inventory
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-11 w-11 gap-2 px-0 sm:w-auto sm:px-4"
              disabled={!hydrated}
              onClick={() => setActivityOpen(true)}
              aria-label="Stock activity"
            >
              <History aria-hidden="true" className="h-[18px] w-[18px]" />
              <span className="hidden sm:inline">Activity</span>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-3 pb-24 pt-5 sm:space-y-6 sm:px-6 sm:pb-8 sm:pt-8 lg:px-8">
        <section aria-labelledby="overview-heading" className="space-y-3 sm:space-y-4">
          <div className="flex items-end justify-between gap-4 px-1">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-primary">
                Inventory &amp; expiry monitor
              </p>
              <h1 id="overview-heading" className="mt-1 text-3xl font-semibold tracking-tight sm:text-5xl">
                Stock overview
              </h1>
            </div>
            <Button
              onClick={handleOpenAdd}
              disabled={!hydrated}
              className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-30 h-12 gap-2 px-4 sm:static sm:h-11 sm:px-5"
            >
              <Plus aria-hidden="true" className="h-5 w-5" />
              Add Item
            </Button>
          </div>
          <MetricCards
            summary={summary}
            statusFilter={statusFilter}
            onFilter={handleFilter}
            loading={!hydrated}
          />
          <div className="flex flex-wrap items-center justify-between gap-x-4 px-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="min-h-11 gap-1.5 px-2 text-primary aria-pressed:bg-accent sm:min-h-9"
              disabled={!hydrated}
              onClick={() => handleFilter('In Stock')}
              aria-controls="inventory-section"
              aria-pressed={statusFilter === 'In Stock'}
            >
              <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
              {hydrated ? summary.inStock : '—'} in stock
            </Button>
            <p className="text-xs text-muted-foreground">Stock and expiry counts can overlap.</p>
          </div>
        </section>

        <AlertsBanner
          alerts={alerts}
          onMarkExpiredDisposed={handleMarkExpiredDisposed}
        />

        <section aria-labelledby="analytics-toggle">
          <h2>
            <Button
              id="analytics-toggle"
              type="button"
              variant="ghost"
              onClick={() => setChartsVisible((v) => !v)}
              aria-controls="analytics-charts"
              aria-expanded={chartsVisible}
              className="glass-panel h-12 w-full justify-start gap-2.5 rounded-[1.25rem] px-3 font-semibold sm:h-11 sm:w-auto sm:rounded-full sm:pr-4"
            >
              <BarChart3 aria-hidden="true" className="h-[18px] w-[18px] text-primary" />
              Analytics
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  'ml-auto h-4 w-4 text-muted-foreground motion-safe:transition-transform',
                  chartsVisible && 'rotate-180'
                )}
              />
            </Button>
          </h2>
          <div id="analytics-charts" hidden={!chartsVisible} className="mt-3">
            {chartsVisible && hydrated && <Charts items={items} />}
          </div>
        </section>

        <section
          id="inventory-section"
          aria-labelledby="inventory-heading"
          className="glass-panel scroll-mt-24 rounded-3xl p-3 sm:p-6"
        >
          <div className="mb-3 px-1 sm:mb-4 sm:px-0">
            <h2 id="inventory-heading" className="text-2xl font-semibold tracking-tight">
              Inventory
            </h2>
            <p className="text-sm text-muted-foreground">
              Search, filter, and manage your dental supply stock.
            </p>
          </div>
          {hydrated ? (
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
          ) : (
            <p role="status" className="glass-control rounded-2xl p-5 text-sm text-muted-foreground">
              Loading inventory…
            </p>
          )}
        </section>

        <footer className="space-y-1 text-center text-xs text-muted-foreground">
          {hydrated && (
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
          )}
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
