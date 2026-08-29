# Dental Supply Inventory

A modern inventory management dashboard for dental practices. Track supplies, monitor expiration dates, and get alerts before stock runs low or items expire.

## Features

### Dashboard Overview
- **Metric cards** showing total items, low stock, expiring soon, and expired counts at a glance
- **Summary strip** with a compact breakdown of all stock statuses
- **Alerts banner** with a pulsing indicator for expired items, grouped by severity (Expired, Expiring Soon, Low Stock)

### Analytics
- **Items by Category** — horizontal bar chart showing distribution across supply categories
- **Expiry Timeline** — bar chart grouping items by expiration window (expired, 0–30 days, 31–60 days, 61–90 days, 90+ days)
- **Stock Health** — donut chart with total count in the center and an interactive legend (click a legend item to toggle that status slice)

### Inventory Table
- Search by name, SKU, or batch number
- Filter by category and status, with item counts shown in each filter option
- Sortable columns (name, category, stock, expiration date)
- Color-coded left edge on each row matching its status
- Mini stock-level bar showing current quantity vs. minimum threshold
- Zebra striping for easier scanning
- Density toggle (comfortable / compact)
- Sticky toolbar that stays visible while scrolling
- Bulk select and delete
- CSV export of filtered results
- Responsive: desktop table with mobile card layout

### Item Management
- Add new items via a dialog form with validation
- Edit existing items
- Restock low items with one click (+10 units)
- Mark all expired items as disposed
- Delete individual or multiple items with confirmation prompts

### Design
- Light and dark mode with a teal primary color palette
- Smooth entrance animations and micro-interactions
- Fully responsive from mobile to desktop
- Accessible with keyboard navigation and ARIA labels

## Tech Stack

- **Framework**: Next.js 13 (App Router)
- **UI**: React 18, Tailwind CSS, shadcn/ui components
- **Charts**: Recharts
- **Icons**: Lucide React
- **Notifications**: Sonner toasts
- **Theming**: next-themes

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

## Project Structure

```
app/
  layout.tsx          # Root layout with theme provider
  page.tsx            # Main dashboard page
  globals.css         # Theme tokens and global styles
components/
  alerts-banner.tsx   # Alert notifications banner
  charts.tsx          # Analytics charts
  inventory-table.tsx # Inventory table with filters
  item-dialog.tsx     # Add/edit item form dialog
  metric-cards.tsx    # Summary metric cards
  status-badge.tsx    # Status badge component
  theme-toggle.tsx    # Light/dark mode toggle
  ui/                 # shadcn/ui primitives
hooks/
  use-inventory.ts    # Inventory state management
lib/
  types.ts            # TypeScript types and constants
  mock-data.ts        # Seed data
  utils.ts            # Shared utilities
```

## Data Model

Each inventory item has:

| Field | Type | Description |
|---|---|---|
| `id` | string | Unique identifier |
| `name` | string | Item name |
| `category` | enum | Composite Resins, Anesthetics, Sterilization Pouches, Instruments |
| `sku` | string | Stock keeping unit |
| `quantity` | number | Current stock count |
| `minThreshold` | number | Minimum stock before "Low Stock" alert |
| `batchNumber` | string | Batch identifier |
| `expirationDate` | string | ISO date (YYYY-MM-DD) |

### Status Logic

- **Expired** — expiration date has passed
- **Expiring Soon** — expires within 30 days
- **Low Stock** — quantity at or below minimum threshold
- **In Stock** — all other items

## Build

```bash
npm run build
```
