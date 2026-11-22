'use client';

import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  Label,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '@/components/ui/card';
import { CATEGORIES, type InventoryItem, type ItemStatus } from '@/lib/types';
import { getItemStatus } from '@/hooks/use-inventory';
import { cn } from '@/lib/utils';

interface ChartsProps {
  items: InventoryItem[];
}

const STATUS_COLORS: Record<ItemStatus, string> = {
  'In Stock': 'hsl(var(--success))',
  'Low Stock': 'hsl(var(--warning))',
  'Expiring Soon': 'hsl(25 90% 50%)',
  Expired: 'hsl(var(--destructive))',
};

const CATEGORY_COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
];

function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + 'T00:00:00');
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

function ChartCard({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn('p-4 transition-shadow duration-200 hover:shadow-md sm:p-5 animate-slide-up', className)}>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <p className="mb-4 text-xs text-muted-foreground">{description}</p>
      {children}
    </Card>
  );
}

interface TooltipPayload {
  value: number;
  payload: { name?: string; range?: string };
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const displayLabel = label ?? payload[0].payload.name;
  const value = payload[0].value;
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-lg">
      <p className="font-medium text-popover-foreground">{displayLabel}</p>
      <p className="text-muted-foreground">
        {value} item{value === 1 ? '' : 's'}
      </p>
    </div>
  );
}

function NoDataState() {
  return (
    <div className="flex h-[180px] flex-col items-center justify-center gap-2 text-muted-foreground">
      <p className="text-xs font-medium">No data to display</p>
      <p className="text-xs">Add items or adjust filters to see charts.</p>
    </div>
  );
}

export function Charts({ items }: ChartsProps) {
  const [hiddenStatuses, setHiddenStatuses] = useState<Set<ItemStatus>>(new Set());

  const categoryData = useMemo(
    () =>
      CATEGORIES.map((category, i) => ({
        name: category,
        items: items.filter((it) => it.category === category).length,
        fill: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
      })),
    [items]
  );

  const statusData = useMemo(() => {
    const counts: Record<string, number> = {
      'In Stock': 0,
      'Low Stock': 0,
      'Expiring Soon': 0,
      Expired: 0,
    };
    for (const item of items) {
      counts[getItemStatus(item)] += 1;
    }
    return (Object.keys(counts) as Array<keyof typeof counts>).map((name) => ({
      name: name as ItemStatus,
      value: counts[name],
    }));
  }, [items]);

  const visibleStatusData = useMemo(
    () => statusData.filter((d) => !hiddenStatuses.has(d.name)),
    [statusData, hiddenStatuses]
  );

  const totalItems = items.length;
  const visibleTotal = visibleStatusData.reduce((sum, d) => sum + d.value, 0);

  const expiryData = useMemo(() => {
    const buckets = [
      { range: 'Expired', count: 0 },
      { range: '0-30d', count: 0 },
      { range: '31-60d', count: 0 },
      { range: '61-90d', count: 0 },
      { range: '90+d', count: 0 },
    ];
    for (const item of items) {
      const days = daysUntil(item.expirationDate);
      if (days < 0) buckets[0].count += 1;
      else if (days <= 30) buckets[1].count += 1;
      else if (days <= 60) buckets[2].count += 1;
      else if (days <= 90) buckets[3].count += 1;
      else buckets[4].count += 1;
    }
    return buckets;
  }, [items]);

  const expiryColors: string[] = [
    STATUS_COLORS.Expired,
    STATUS_COLORS['Expiring Soon'],
    STATUS_COLORS['Low Stock'],
    STATUS_COLORS['In Stock'],
    'hsl(var(--chart-1))',
  ];

  function toggleStatus(status: ItemStatus) {
    setHiddenStatuses((prev) => {
      const next = new Set(prev);
      if (next.has(status)) next.delete(status);
      else next.add(status);
      return next;
    });
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      <ChartCard
        title="Items by Category"
        description="Distribution across supply categories"
      >
        {totalItems === 0 ? (
          <NoDataState />
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={categoryData}
              layout="vertical"
              margin={{ top: 0, right: 24, bottom: 0, left: 0 }}
            >
              <XAxis
                type="number"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={130}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
              <Bar
                dataKey="items"
                radius={[0, 6, 6, 0]}
                maxBarSize={36}
                animationDuration={600}
                label={{ position: 'right', fill: 'hsl(var(--foreground))', fontSize: 11, fontWeight: 500 }}
              >
                {categoryData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      <ChartCard
        title="Expiry Timeline"
        description="Items expiring within 30/60/90 days"
      >
        {totalItems === 0 ? (
          <NoDataState />
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={expiryData} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
              <XAxis
                dataKey="range"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
              <Bar
                dataKey="count"
                radius={[6, 6, 0, 0]}
                maxBarSize={48}
                animationDuration={600}
                label={{ position: 'top', fill: 'hsl(var(--foreground))', fontSize: 11, fontWeight: 500 }}
              >
                {expiryData.map((_, i) => (
                  <Cell key={i} fill={expiryColors[i]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      <ChartCard
        title="Stock Health"
        description="Primary status of each item (expiry takes priority)"
      >
        {totalItems === 0 ? (
          <NoDataState />
        ) : (
          <>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={visibleStatusData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  stroke="hsl(var(--background))"
                  strokeWidth={2}
                  animationDuration={600}
                >
                  {visibleStatusData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                  ))}
                  <Label
                    content={({ viewBox }) => {
                      if (!viewBox || !('cx' in viewBox)) return null;
                      const { cx, cy } = viewBox as { cx: number; cy: number };
                      return (
                        <text
                          x={cx}
                          y={cy}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          className="fill-foreground"
                        >
                          <tspan x={cx} y={cy - 6} className="text-2xl font-bold">
                            {visibleTotal}
                          </tspan>
                          <tspan x={cx} y={cy + 12} className="text-xs fill-muted-foreground">
                            items
                          </tspan>
                        </text>
                      );
                    }}
                  />
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1.5">
              {statusData.map((entry) => {
                const isHidden = hiddenStatuses.has(entry.name);
                return (
                  <button
                    key={entry.name}
                    onClick={() => toggleStatus(entry.name)}
                    className={cn(
                      'flex min-h-8 items-center gap-1.5 rounded px-1 text-xs transition-opacity hover:opacity-80',
                      isHidden && 'opacity-40'
                    )}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: STATUS_COLORS[entry.name] }}
                    />
                    <span className="text-muted-foreground">{entry.name}</span>
                    <span className="font-medium text-foreground">{entry.value}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </ChartCard>
    </div>
  );
}
