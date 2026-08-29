'use client';

import { useEffect, useState } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CATEGORIES, type Category, type InventoryItem } from '@/lib/types';

interface ItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingItem: InventoryItem | null;
  onSubmit: (item: Omit<InventoryItem, 'id'>) => void;
}

interface FormState {
  name: string;
  category: Category;
  sku: string;
  quantity: string;
  minThreshold: string;
  batchNumber: string;
  expirationDate: string;
}

const EMPTY_FORM: FormState = {
  name: '',
  category: 'Composite Resins',
  sku: '',
  quantity: '',
  minThreshold: '',
  batchNumber: '',
  expirationDate: '',
};

export function ItemDialog({
  open,
  onOpenChange,
  editingItem,
  onSubmit,
}: ItemDialogProps) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  useEffect(() => {
    if (open) {
      if (editingItem) {
        setForm({
          name: editingItem.name,
          category: editingItem.category,
          sku: editingItem.sku,
          quantity: String(editingItem.quantity),
          minThreshold: String(editingItem.minThreshold),
          batchNumber: editingItem.batchNumber,
          expirationDate: editingItem.expirationDate,
        });
      } else {
        setForm(EMPTY_FORM);
      }
      setErrors({});
    }
  }, [open, editingItem]);

  function validate(): boolean {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) next.name = 'Item name is required';
    if (!form.sku.trim()) next.sku = 'SKU is required';
    if (!form.batchNumber.trim()) next.batchNumber = 'Batch number is required';
    if (!form.expirationDate) next.expirationDate = 'Expiration date is required';
    const qty = Number(form.quantity);
    if (form.quantity === '' || Number.isNaN(qty) || qty < 0)
      next.quantity = 'Enter a valid quantity (0 or more)';
    const min = Number(form.minThreshold);
    if (form.minThreshold === '' || Number.isNaN(min) || min < 0)
      next.minThreshold = 'Enter a valid threshold (0 or more)';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      name: form.name.trim(),
      category: form.category,
      sku: form.sku.trim(),
      quantity: Number(form.quantity),
      minThreshold: Number(form.minThreshold),
      batchNumber: form.batchNumber.trim(),
      expirationDate: form.expirationDate,
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{editingItem ? 'Edit Item' : 'Add New Item'}</DialogTitle>
          <DialogDescription>
            {editingItem
              ? 'Update the details of this inventory item.'
              : 'Enter the details for the new inventory item.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Item Name</Label>
            <Input
              id="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Filtek Supreme Ultra A2"
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select
              value={form.category}
              onValueChange={(v) => setForm({ ...form, category: v as Category })}
            >
              <SelectTrigger id="category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="sku">SKU</Label>
              <Input
                id="sku"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="CMP-FIL-A2"
              />
              {errors.sku && (
                <p className="text-xs text-destructive">{errors.sku}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="batchNumber">Batch Number</Label>
              <Input
                id="batchNumber"
                value={form.batchNumber}
                onChange={(e) =>
                  setForm({ ...form, batchNumber: e.target.value })
                }
                placeholder="CMP2401-A2"
              />
              {errors.batchNumber && (
                <p className="text-xs text-destructive">{errors.batchNumber}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="quantity">Stock Quantity</Label>
              <Input
                id="quantity"
                type="number"
                min={0}
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                placeholder="24"
              />
              {errors.quantity && (
                <p className="text-xs text-destructive">{errors.quantity}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="minThreshold">Minimum Threshold</Label>
              <Input
                id="minThreshold"
                type="number"
                min={0}
                value={form.minThreshold}
                onChange={(e) =>
                  setForm({ ...form, minThreshold: e.target.value })
                }
                placeholder="10"
              />
              {errors.minThreshold && (
                <p className="text-xs text-destructive">{errors.minThreshold}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="expirationDate">Expiration Date</Label>
            <Input
              id="expirationDate"
              type="date"
              value={form.expirationDate}
              onChange={(e) =>
                setForm({ ...form, expirationDate: e.target.value })
              }
            />
            {errors.expirationDate && (
              <p className="text-xs text-destructive">{errors.expirationDate}</p>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/90">
              {editingItem ? 'Save Changes' : 'Add Item'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
