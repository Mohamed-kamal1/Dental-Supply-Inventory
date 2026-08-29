import { AlertTriangle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { ItemStatus } from '@/lib/types';

const STATUS_CONFIG: Record<
  ItemStatus,
  {
    className: string;
    icon: React.ComponentType<{ className?: string }>;
    label: string;
  }
> = {
  'In Stock': {
    className:
      'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25',
    icon: CheckCircle2,
    label: 'In Stock',
  },
  'Low Stock': {
    className:
      'bg-amber-500/10 text-amber-700 border-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25',
    icon: AlertTriangle,
    label: 'Low Stock',
  },
  'Expiring Soon': {
    className:
      'bg-orange-500/10 text-orange-700 border-orange-500/20 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/25',
    icon: Clock,
    label: 'Expiring Soon',
  },
  Expired: {
    className:
      'bg-red-500/10 text-red-700 border-red-500/20 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/25',
    icon: XCircle,
    label: 'Expired',
  },
};

export function StatusBadge({ status }: { status: ItemStatus }) {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.icon;
  return (
    <Badge variant="outline" className={cn('gap-1 font-medium', cfg.className)}>
      <Icon className="h-3 w-3" />
      {cfg.label}
    </Badge>
  );
}
