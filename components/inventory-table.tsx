'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  Check,
  ChevronsUpDown,
  Download,
  PackageOpen,
  PackagePlus,
  Pencil,
  Rows3,
  Rows4,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { StatusBadge } from '@/components/status-badge';
import {
  CATEGORIES,
  type Category,
  type InventoryItem,
  type ItemStatus,
} from '@/lib/types';
import { getItemFlags, getItemStatus, matchesStatus } from '@/hooks/use-inventory';
import { cn } from '@/lib/utils';

type SortKey = 'name' | 'category' | 'quantity' | 'expirationDate';
type SortDir = 'asc' | 'desc';

export interface TableSortRequest {
  key: SortKey;
  dir: SortDir;
  nonce: number;
}

interface InventoryTableProps {
  items: InventoryItem[];
  statusFilter: ItemStatus | 'All';
  onStatusFilterChange: (status: ItemStatus | 'All') => void;
  onEdit: (item: InventoryItem) => void;
  onDelete: (item: InventoryItem) => void;
  onUse: (item: InventoryItem) => void;
  onReceive: (item: InventoryItem) => void;
  onToggleOrdered: (item: InventoryItem) => void;
  onBulkDelete: (items: InventoryItem[]) => void;
  sortRequest?: TableSortRequest | null;
}

const EXTRA_FLAG_STYLES: Record<string, string> = {
  'Low Stock': 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  'Expiring Soon': 'border-orange-500/25 bg-orange-500/10 text-orange-700 dark:text-orange-300',
  Expired: 'border-red-500/25 bg-red-500/10 text-red-700 dark:text-red-300',
};

const STATUS_EDGE_COLORS: Record<ItemStatus, string> = {
  'In Stock': 'bg-emerald-500',
  'Low Stock': 'bg-amber-500',
  'Expiring Soon': 'bg-orange-500',
  Expired: 'bg-red-500',
};

function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

const STATUS_OPTIONS: (ItemStatus | 'All')[] = [
  'All',
  'In Stock',
  'Low Stock',
  'Expiring Soon',
  'Expired',
];

function exportCsv(items: InventoryItem[]) {
  const headers = [
    'Name',
    'Category',
    'SKU',
    'Quantity',
    'Min Threshold',
    'Batch Number',
    'Expiration Date',
  ];
  const rows = items.map((i) => [
    i.name,
    i.category,
    i.sku,
    String(i.quantity),
    String(i.minThreshold),
    i.batchNumber,
    i.expirationDate,
  ]);
  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `dental-inventory-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function StockBar({ item }: { item: InventoryItem }) {
  const isLow = item.quantity <= item.minThreshold;
  const maxForBar = Math.max(item.quantity, item.minThreshold, 1);
  const fillPct = Math.min(100, (item.quantity / maxForBar) * 100);
  const thresholdPct = Math.min(100, (item.minThreshold / maxForBar) * 100);

  return (
    <div className="flex flex-col items-end gap-1">
      <span
        className={cn(
          'text-right tabular-nums font-medium',
          isLow && 'text-amber-600 dark:text-amber-400'
        )}
      >
        {item.quantity}
      </span>
      <div className="relative h-1.5 w-16 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            'absolute left-0 top-0 h-full rounded-full transition-all',
            isLow ? 'bg-amber-500' : 'bg-emerald-500'
          )}
          style={{ width: `${fillPct}%` }}
        />
        {thresholdPct > 0 && thresholdPct < 100 && (
          <div
            className="absolute top-0 h-full w-0.5 bg-foreground/40"
            style={{ left: `${thresholdPct}%` }}
          />
        )}
      </div>
    </div>
  );
}

export function InventoryTable({
  items,
  statusFilter,
  onStatusFilterChange,
  onEdit,
  onDelete,
  onUse,
  onReceive,
  onToggleOrdered,
  onBulkDelete,
  sortRequest,
}: InventoryTableProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [dense, setDense] = useState(false);

  useEffect(() => {
    if (!sortRequest) return;
    setSortKey(sortRequest.key);
    setSortDir(sortRequest.dir);
  }, [sortRequest]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: items.length,
      'In Stock': 0,
      'Low Stock': 0,
      'Expiring Soon': 0,
      Expired: 0,
    };
    for (const item of items) {
      for (const status of STATUS_OPTIONS) {
        if (status !== 'All' && matchesStatus(item, status)) counts[status] += 1;
      }
    }
    return counts;
  }, [items]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: items.length };
    for (const c of CATEGORIES) {
      counts[c] = items.filter((i) => i.category === c).length;
    }
    return counts;
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const result = items.filter((item) => {
      const matchesCategory = category === 'All' || item.category === category;
      const matchesStatusFilter = matchesStatus(item, statusFilter);
      const matchesSearch =
        q === '' ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.batchNumber.toLowerCase().includes(q);
      return matchesCategory && matchesStatusFilter && matchesSearch;
    });
    result.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'quantity') cmp = a.quantity - b.quantity;
      else if (sortKey === 'expirationDate')
        cmp =
          new Date(a.expirationDate).getTime() -
          new Date(b.expirationDate).getTime();
      else cmp = a[sortKey].localeCompare(b[sortKey]);
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [items, search, category, statusFilter, sortKey, sortDir]);

  const filteredIds = useMemo(() => new Set(filtered.map((i) => i.id)), [filtered]);
  const selectedInFilter = useMemo(
    () => filtered.filter((i) => selected.has(i.id)),
    [filtered, selected]
  );
  const allSelected =
    filtered.length > 0 && selectedInFilter.length === filtered.length;

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  }

  function toggleSelectAll() {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        filteredIds.forEach((id) => next.delete(id));
      } else {
        filteredIds.forEach((id) => next.add(id));
      }
      return next;
    });
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleBulkDelete() {
    onBulkDelete(selectedInFilter);
    setSelected(new Set());
  }

  function clearFilters() {
    setSearch('');
    setCategory('All');
    onStatusFilterChange('All');
  }

  const hasActiveFilters = search !== '' || category !== 'All' || statusFilter !== 'All';

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col)
      return <ChevronsUpDown className="ml-1 inline h-3.5 w-3.5 opacity-40" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="ml-1 inline h-3.5 w-3.5" />
    ) : (
      <ArrowDown className="ml-1 inline h-3.5 w-3.5" />
    );
  };

  const sortableHead = (label: string, col: SortKey, extraClass?: string) => (
    <TableHead
      className={cn('cursor-pointer select-none', extraClass)}
      onClick={() => toggleSort(col)}
    >
      {label}
      <SortIcon col={col} />
    </TableHead>
  );

  const rowPadding = dense ? 'py-1' : 'py-2.5';
  const cellTextSize = dense ? 'text-xs' : 'text-sm';

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="sticky top-[60px] z-10 -mx-4 flex flex-col gap-3 border-b border-border/40 bg-background/80 px-4 py-3 backdrop-blur-md sm:flex-row sm:items-center sm:flex-wrap sm:rounded-lg sm:border sm:px-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name, SKU, or batch..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select
          value={category}
          onValueChange={(v) => setCategory(v as Category | 'All')}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">
              <span className="flex items-center justify-between w-full">
                All Categories
                <span className="ml-2 rounded-full bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                  {categoryCounts.All}
                </span>
              </span>
            </SelectItem>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                <span className="flex items-center justify-between w-full">
                  {c}
                  <span className="ml-2 rounded-full bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                    {categoryCounts[c]}
                  </span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={statusFilter}
          onValueChange={(v) => onStatusFilterChange(v as ItemStatus | 'All')}
        >
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((s) => (
              <SelectItem key={s} value={s}>
                <span className="flex items-center justify-between w-full">
                  {s === 'All' ? 'All Statuses' : s}
                  <span className="ml-2 rounded-full bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                    {statusCounts[s]}
                  </span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2 transition-colors hover:bg-primary/5 hover:text-primary"
            onClick={() => exportCsv(filtered)}
            disabled={filtered.length === 0}
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 shrink-0"
            onClick={() => setDense((d) => !d)}
            aria-label={dense ? 'Switch to comfortable spacing' : 'Switch to compact spacing'}
            title={dense ? 'Comfortable spacing' : 'Compact spacing'}
          >
            {dense ? <Rows4 className="h-4 w-4" /> : <Rows3 className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Bulk action bar */}
      {selectedInFilter.length > 0 && (
        <div className="flex items-center justify-between rounded-lg border border-primary/20 bg-primary/5 px-4 py-2 animate-slide-up">
          <span className="text-sm font-medium text-foreground">
            {selectedInFilter.length} selected
          </span>
          <Button
            variant="destructive"
            size="sm"
            className="gap-2"
            onClick={handleBulkDelete}
          >
            <Trash2 className="h-4 w-4" />
            Delete Selected
          </Button>
        </div>
      )}

      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-lg border shadow-sm md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="w-[40px]">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={toggleSelectAll}
                  aria-label="Select all"
                />
              </TableHead>
              {sortableHead('Item Name', 'name', 'min-w-[200px]')}
              {sortableHead('Category', 'category', 'min-w-[160px]')}
              <TableHead className="min-w-[120px]">SKU</TableHead>
              {sortableHead('Stock', 'quantity', 'min-w-[100px]')}
              <TableHead className="text-right">Min Threshold</TableHead>
              <TableHead className="min-w-[120px]">Batch No.</TableHead>
              {sortableHead('Expiration', 'expirationDate', 'min-w-[120px]')}
              <TableHead className="min-w-[140px]">Status</TableHead>
              <TableHead className="w-[190px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="h-32 text-center">
                  <EmptyState />
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((item, idx) => {
                const status = getItemStatus(item);
                const flags = getItemFlags(item);
                const isLow = flags.lowStock;
                const isSelected = selected.has(item.id);
                return (
                  <TableRow
                    key={item.id}
                    className={cn(
                      'group relative transition-colors hover:bg-muted/30',
                      isSelected && 'bg-primary/5',
                      !dense && idx % 2 === 1 && 'bg-muted/20',
                      !dense && idx % 2 === 1 && !isSelected && 'hover:bg-muted/40',
                      dense && idx % 2 === 1 && 'bg-muted/15'
                    )}
                  >
                    <TableCell className={rowPadding}>
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleSelect(item.id)}
                        aria-label={`Select ${item.name}`}
                      />
                    </TableCell>
                    <TableCell className={cn('font-medium', rowPadding, cellTextSize)}>
                      <span className="flex items-center gap-2">
                        <span
                          className={cn(
                            'absolute left-0 top-0 h-full w-1',
                            STATUS_EDGE_COLORS[status]
                          )}
                        />
                        {item.name}
                      </span>
                    </TableCell>
                    <TableCell className={cn('text-muted-foreground', rowPadding, cellTextSize)}>
                      {item.category}
                    </TableCell>
                    <TableCell className={cn('font-mono text-xs text-muted-foreground', rowPadding)}>
                      {item.sku}
                    </TableCell>
                    <TableCell className={rowPadding}>
                      <StockBar item={item} />
                    </TableCell>
                    <TableCell className={cn('text-right tabular-nums text-muted-foreground', rowPadding, cellTextSize)}>
                      {item.minThreshold}
                    </TableCell>
                    <TableCell className={cn('font-mono text-xs text-muted-foreground', rowPadding)}>
                      {item.batchNumber}
                    </TableCell>
                    <TableCell className={cn('text-muted-foreground', rowPadding, cellTextSize)}>
                      {formatDate(item.expirationDate)}
                    </TableCell>
                    <TableCell className={rowPadding}>
                      <StatusCell item={item} onToggleOrdered={onToggleOrdered} />
                    </TableCell>
                    <TableCell className={rowPadding}>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 gap-1 px-2"
                          onClick={() => onUse(item)}
                          title={`Use stock of ${item.name}`}
                        >
                          <ArrowDownToLine className="h-3.5 w-3.5" />
                          Use
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 gap-1 px-2 text-primary hover:bg-primary/10 hover:text-primary dark:hover:bg-primary/15"
                          onClick={() => onReceive(item)}
                          title={`Receive stock for ${item.name}`}
                        >
                          <PackagePlus className="h-3.5 w-3.5" />
                          Receive
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => onEdit(item)}
                        >
                          <Pencil className="h-4 w-4" />
                          <span className="sr-only">Edit {item.name}</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => onDelete(item)}
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Delete {item.name}</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-lg border py-12">
            <EmptyState />
          </div>
        ) : (
          filtered.map((item) => {
            const status = getItemStatus(item);
            const isLow = getItemFlags(item).lowStock;
            const isSelected = selected.has(item.id);
            return (
              <div
                key={item.id}
                className={cn(
                  'relative overflow-hidden rounded-lg border p-4 transition-colors',
                  isSelected ? 'border-primary/40 bg-primary/5' : 'hover:border-primary/30 hover:bg-muted/30'
                )}
              >
                <span className={cn('absolute left-0 top-0 h-full w-1', STATUS_EDGE_COLORS[status])} />
                <div className="flex items-start justify-between gap-2 pl-2">
                  <div className="flex items-start gap-2">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => toggleSelect(item.id)}
                      aria-label={`Select ${item.name}`}
                      className="mt-1"
                    />
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.category} · {item.sku}
                      </p>
                    </div>
                  </div>
                  <StatusCell item={item} onToggleOrdered={onToggleOrdered} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 pl-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Stock</span>
                    <span
                      className={cn(
                        'font-medium tabular-nums',
                        isLow && 'text-amber-600 dark:text-amber-400'
                      )}
                    >
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Min</span>
                    <span className="tabular-nums">{item.minThreshold}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Batch</span>
                    <span className="font-mono">{item.batchNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Expires</span>
                    <span>{formatDate(item.expirationDate)}</span>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 pl-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1"
                    onClick={() => onUse(item)}
                  >
                    <ArrowDownToLine className="h-3.5 w-3.5" />
                    Use
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1 border-primary/30 text-primary hover:bg-primary/10"
                    onClick={() => onReceive(item)}
                  >
                    <PackagePlus className="h-3.5 w-3.5" />
                    Receive
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 gap-1"
                    onClick={() => onEdit(item)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 gap-1 text-muted-foreground hover:text-destructive"
                    onClick={() => onDelete(item)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Showing {filtered.length} of {items.length} items
        </p>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
          >
            <X className="h-3 w-3" />
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}

function StatusCell({
  item,
  onToggleOrdered,
}: {
  item: InventoryItem;
  onToggleOrdered: (item: InventoryItem) => void;
}) {
  const flags = getItemFlags(item);
  const status = getItemStatus(item);
  const extras: ItemStatus[] = [];
  if (flags.expired && status !== 'Expired') extras.push('Expired');
  if (flags.expiringSoon && status !== 'Expiring Soon') extras.push('Expiring Soon');
  if (flags.lowStock && status !== 'Low Stock') extras.push('Low Stock');

  return (
    <div className="flex flex-col items-start gap-1.5">
      <div className="flex flex-wrap items-center gap-1">
        <StatusBadge status={status} />
        {extras.map((extra) => (
          <span
            key={extra}
            className={cn(
              'whitespace-nowrap rounded-full border px-1.5 py-0.5 text-[10px] font-medium',
              EXTRA_FLAG_STYLES[extra]
            )}
          >
            {extra}
          </span>
        ))}
      </div>
      {flags.lowStock && (
        <button
          type="button"
          onClick={() => onToggleOrdered(item)}
          className={cn(
            'flex items-center gap-1 rounded px-1 text-[11px] transition-colors hover:underline',
            item.ordered
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-muted-foreground hover:text-primary'
          )}
          aria-label={item.ordered ? `Clear ordered mark for ${item.name}` : `Mark ${item.name} as ordered`}
        >
          <Check className="h-3 w-3" />
          {item.ordered ? 'Ordered' : 'Mark ordered'}
        </button>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-2 py-4 text-muted-foreground">
      <PackageOpen className="h-8 w-8 opacity-50" />
      <p className="text-sm font-medium">No items found</p>
      <p className="text-xs">Try adjusting your search or filters.</p>
    </div>
  );
}
