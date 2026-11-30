'use client';

import { useEffect, useState } from 'react';
import { ArrowDownToLine, PackagePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { InventoryItem } from '@/lib/types';
import { cn } from '@/lib/utils';

export type StockDialogMode = 'use' | 'receive';

interface StockDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: StockDialogMode;
  item: InventoryItem | null;
  onUse: (item: InventoryItem, amount: number) => void;
  onReceive: (
    item: InventoryItem,
    amount: number,
    batchNumber: string,
    expirationDate: string,
    asNewBatch: boolean
  ) => void;
}

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function StockDialog({
  open,
  onOpenChange,
  mode,
  item,
  onUse,
  onReceive,
}: StockDialogProps) {
  const [amount, setAmount] = useState('1');
  const [batchNumber, setBatchNumber] = useState('');
  const [expirationDate, setExpirationDate] = useState('');
  const [asNewBatch, setAsNewBatch] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !item) return;
    setAmount(mode === 'use' ? '1' : '');
    setBatchNumber(item.batchNumber);
    setExpirationDate(item.expirationDate);
    setAsNewBatch(false);
    setError('');
  }, [open, item, mode]);

  if (!item) return null;

  const isReceive = mode === 'receive';

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const qty = Number(amount);
    if (amount.trim() === '' || !Number.isInteger(qty) || qty <= 0) {
      setError('Enter a whole number greater than zero.');
      return;
    }
    if (!isReceive && qty > item!.quantity) {
      setError(`Only ${item!.quantity} unit${item!.quantity === 1 ? '' : 's'} available.`);
      return;
    }
    if (isReceive && asNewBatch) {
      if (!batchNumber.trim()) {
        setError('Enter a batch number for the new batch.');
        return;
      }
      if (!expirationDate) {
        setError('Enter an expiration date for the new batch.');
        return;
      }
      if (expirationDate < todayIso()) {
        setError('A new batch cannot already be expired.');
        return;
      }
    }

    if (isReceive) {
      onReceive(item!, qty, batchNumber, expirationDate, asNewBatch);
    } else {
      onUse(item!, qty);
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isReceive
              ? <PackagePlus aria-hidden="true" className="h-5 w-5 text-primary" />
              : <ArrowDownToLine aria-hidden="true" className="h-5 w-5 text-primary" />}
            {isReceive ? 'Receive stock' : 'Use stock'}
          </DialogTitle>
          <DialogDescription>
            {isReceive
              ? `Log a delivery of ${item.name}. A different batch or expiry creates a new entry.`
              : `Remove units used from ${item.name}.`}
          </DialogDescription>
        </DialogHeader>

        <div className="glass-control flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl px-3 py-2 text-xs text-muted-foreground [overflow-wrap:anywhere]">
          <span className="font-medium text-foreground">{item.name}</span>
          <span>· batch <span className="font-mono">{item.batchNumber}</span></span>
          <span>· {item.quantity} available</span>
          {!isReceive && <span>· expiring {item.expirationDate}</span>}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="stock-amount">
              {isReceive ? 'Quantity received' : 'Quantity used'}
            </Label>
            <Input
              id="stock-amount"
              type="number"
              min={1}
              step={1}
              max={isReceive ? undefined : item.quantity}
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError('');
              }}
              placeholder={isReceive ? 'e.g. 12' : '1'}
              inputMode="numeric"
              autoFocus
            />
            {!isReceive && (
              <>
                <p className="text-xs text-muted-foreground">Maximum {item.quantity} units.</p>
                {item.quantity > 0 && (
                  <div className="flex gap-2">
                    {Array.from(new Set([1, 5, item.quantity]))
                      .filter((n) => Number.isInteger(n) && n > 0 && n <= item.quantity)
                      .map((n) => (
                        <Button
                          key={n}
                          type="button"
                          variant="outline"
                          size="sm"
                          aria-pressed={Number(amount) === n}
                          className="h-11 flex-1 aria-pressed:border-primary/50 aria-pressed:bg-accent sm:h-9"
                          onClick={() => {
                            setAmount(String(n));
                            setError('');
                          }}
                        >
                          {n === item.quantity ? `All (${n})` : n}
                        </Button>
                      ))}
                  </div>
                )}
              </>
            )}
          </div>

          {isReceive && (
            <>
              <div className="space-y-2">
                <label
                  className={cn(
                    'glass-control flex cursor-pointer items-start gap-2 rounded-2xl p-3 text-sm',
                    !asNewBatch && 'border-primary/50 bg-accent'
                  )}
                >
                  <input
                    type="radio"
                    name="receive-target"
                    className="mt-0.5 h-4 w-4 accent-primary"
                    checked={!asNewBatch}
                    onChange={() => setAsNewBatch(false)}
                  />
                  <span>
                    <span className="font-medium">Add to this batch</span>
                    <span className="block text-xs text-muted-foreground">
                      Keeps batch {item.batchNumber}, expiring {item.expirationDate}
                    </span>
                  </span>
                </label>
                <label
                  className={cn(
                    'glass-control flex cursor-pointer items-start gap-2 rounded-2xl p-3 text-sm',
                    asNewBatch && 'border-primary/50 bg-accent'
                  )}
                >
                  <input
                    type="radio"
                    name="receive-target"
                    className="mt-0.5 h-4 w-4 accent-primary"
                    checked={asNewBatch}
                    onChange={() => setAsNewBatch(true)}
                  />
                  <span>
                    <span className="font-medium">Create a new batch</span>
                    <span className="block text-xs text-muted-foreground">
                      Use a different batch number or expiry date
                    </span>
                  </span>
                </label>
              </div>

              {asNewBatch && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="receive-batch">Batch Number</Label>
                    <Input
                      id="receive-batch"
                      value={batchNumber}
                      onChange={(e) => {
                        setBatchNumber(e.target.value);
                        setError('');
                      }}
                    />
                  </div>
                  <div className="min-w-0 space-y-2">
                    <Label htmlFor="receive-expiry">Expiration Date</Label>
                    <Input
                      id="receive-expiry"
                      type="date"
                      value={expirationDate}
                      onChange={(e) => {
                        setExpirationDate(e.target.value);
                        setError('');
                      }}
                    />
                  </div>
                </div>
              )}
            </>
          )}

          {error && <p role="alert" className="text-xs text-destructive">{error}</p>}

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {isReceive ? 'Receive' : 'Use'} {amount || ''} unit
              {Number(amount) === 1 ? '' : 's'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
