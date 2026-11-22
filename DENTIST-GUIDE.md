# Dental Supply Inventory — User Guide

A simple guide for dental practice staff to manage supply inventory using this app.

---

## What This App Does

This app helps your dental practice keep track of supplies so you never run out of essential materials or accidentally use expired products. It shows you what you have, what's running low, and what's about to expire — all in one dashboard.

---

## Getting Started

When you open the app, you'll see the main dashboard with four sections:

1. **Alerts banner** (top) — warns you about items that need attention
2. **Metric cards** — quick numbers showing total items, low stock, expiring soon, and expired
3. **Analytics charts** — visual breakdowns of your inventory
4. **Inventory table** — the full list of your supplies

---

## Understanding the Alerts Banner

The colored banner at the top appears when items need your attention. It shows three types of alerts:

- **Expired** (red) — items past their expiration date. These should be disposed of immediately.
- **Expiring Soon** (orange) — items expiring within 30 days. Plan to use these first.
- **Low Stock** (amber) — items at or below their minimum threshold. Order more soon.

### Dismissing Alerts

- Click the **X** button to hide the banner temporarily.
- If there are expired items, a **"Mark expired as disposed"** button appears. Click it to remove all expired items from your inventory at once.
- One batch can appear in two groups. For example, pouches with 5 boxes left that expire in 12 days appear under both **Low Stock** and **Expiring Soon**, so neither problem is hidden.

---

## Reading the Metric Cards

The four cards show:

| Card | What It Means |
|---|---|
| **Total Items** | How many different supply items are in your inventory |
| **Low Stock** | Items at or below their minimum threshold — order more |
| **Expiring Soon** | Items expiring within 30 days — use these first |
| **Expired** | Items past their expiration date — dispose of these |

The colored bar on the left of each card matches its urgency level. A thin progress bar under each card shows what percentage of your total inventory it represents.

**Click any card** to jump to the inventory table filtered to that work list. Low-stock items are sorted by quantity (fewest first); expiring and expired items are sorted by date (soonest first). The counts can add up to more than the total because one batch can have two problems at once.

---

## Using the Summary Strip

Below the metric cards, a horizontal strip shows all four status counts in one row with colored dots. This gives you a quick snapshot of your inventory health without scrolling.

---

## Understanding the Charts

### Items by Category
A horizontal bar chart showing how many items you have in each supply category (Composite Resins, Anesthetics, Sterilization Pouches, Instruments). The number at the end of each bar shows the exact count.

### Expiry Timeline
A bar chart grouping your items by when they expire:
- **Expired** — already past expiration
- **0–30d** — expiring within 30 days
- **31–60d** — expiring in 1–2 months
- **61–90d** — expiring in 2–3 months
- **90+d** — more than 3 months remaining

### Stock Health
A donut chart showing the breakdown of your inventory by status. The number in the center shows your total item count. Click any item in the legend below the chart to show or hide that status.

---

## Managing Your Inventory Table

### Searching
Type in the search box to find items by name, SKU, or batch number. The list updates as you type.

### Filtering
Use the two dropdown menus to filter by:
- **Category** — show only items in a specific category
- **Status** — show only items with a specific status

Each filter option shows a count badge so you can see how many items match before selecting.

### Sorting
Click any column header with a sort icon to sort by that column. Click again to reverse the order. Sortable columns: Item Name, Category, Stock, and Expiration.

### Understanding Row Colors
Each row has a colored strip on the left edge for its most urgent status:
- **Green** — In Stock (healthy)
- **Amber** — Low Stock (order soon)
- **Orange** — Expiring Soon (use first)
- **Red** — Expired (dispose now)

If a batch has another problem too, you will see smaller extra labels next to the main badge — for example "Expiring Soon" plus "Low Stock".

### Reading the Stock Bar
In the Stock column, a small progress bar shows your current quantity relative to the minimum threshold. The thin vertical line on the bar marks where your minimum threshold sits. If the bar is amber, the item is at or below its minimum.

### Changing Row Spacing
Click the grid icon button in the toolbar to switch between comfortable and compact spacing. Compact mode shows more rows on screen at once.

### Clearing Filters
When filters are active, a "Clear filters" link appears at the bottom of the table. Click it to reset everything and see all items.

---

## Adding a New Item

1. Click the **Add Item** button (floating button on mobile, inline button on desktop).
2. Fill in the form:
   - **Item Name** — the product name (e.g., "Filtek Supreme Ultra A2")
   - **Category** — choose from the dropdown
   - **SKU** — your stock keeping unit code
   - **Batch Number** — the batch ID from the packaging
   - **Stock Quantity** — how many units you currently have
   - **Minimum Threshold** — the lowest quantity before a low-stock alert triggers
   - **Expiration Date** — the expiry date printed on the package
3. Click **Add Item** to save.

The app validates your input and shows an error message if any field is missing or invalid.

---

## Editing an Item

1. Find the item in the table.
2. Click the **pencil icon** on the right side of the row.
3. Update any fields in the dialog.
4. Click **Save Changes**.

---

## Using Stock

Click **Use** on an item's row, enter how many units were used, and confirm. The quantity cannot go below zero, and the change is recorded in the activity log. This is better than editing the number directly because you can later see what was used and when.

---

## Receiving a Delivery

Click **Receive** on an item's row and enter the quantity from the delivery note. Choose:

- **Add to this batch** — the delivery has the same batch number and expiry; the quantity simply increases.
- **Create a new batch** — enter the new batch number and expiry date. A separate row is created, so the new expiry is tracked correctly instead of being mixed with older stock.

---

## Marking Items as Ordered

When a low-stock item has been ordered but not yet delivered, click **Mark ordered** under its status badge. It changes to a green **Ordered** label so nobody orders it a second time. The mark is cleared automatically when stock is received into that batch.

---

## Deleting Items

### Deleting a Single Item
1. Click the **trash icon** on the item's row.
2. A confirmation dialog asks you to confirm.
3. Click **Delete** to permanently remove the item.

### Deleting Multiple Items
1. Check the boxes next to the items you want to delete (use the "select all" checkbox at the top to select everything in the current filter).
2. A bulk action bar appears showing how many items are selected.
3. Click **Delete Selected** and confirm.

---

## Exporting Data

Click the **Export CSV** button in the toolbar to download your filtered inventory as a CSV file. This exports only the items currently visible after any search or filter is applied. You can open this file in Excel, Google Sheets, or any spreadsheet program.

---

## Checking Stock Activity

Click **Activity** in the header to see a time-stamped list of every change: items added, stock used, deliveries received, disposals, edits, and deletions. If a quantity looks wrong, this log shows how it got that way.

In the Activity dialog you can also **Clear activity** (empties the log) or **Reset demo data** (restores the original sample items).

---

## Where Your Data Is Saved

Your inventory and activity log are saved in this browser on this device. They survive closing the tab or restarting the computer, but they are **not shared** with other computers or browsers. A shared, multi-device setup needs a backend service.

---

## Switching Between Light and Dark Mode

Click the sun/moon icon in the top-right corner of the header to switch between light and dark themes. Your preference is saved automatically.

---

## Tips for Dental Practices

1. **Check the alerts banner daily** — deal with expired items first, then plan around items expiring soon.
2. **Set realistic minimum thresholds** — if you use 5 anesthetic cartridges per week, set the threshold at 10 so you have time to reorder.
3. **Use first-in, first-out (FIFO)** — items expiring soon should be used before newer stock. The Expiry Timeline chart helps you identify these.
4. **Export before audits** — use the CSV export to share inventory data with practice managers or during compliance checks.
5. **Dispose of expired items promptly** — using expired dental materials can compromise patient safety and treatment outcomes.
6. **Log deliveries with Receive** — enter the new batch and expiry from the box so old and new stock do not get mixed.
7. **Use the Use button during the day** — the running activity log makes discrepancies easy to trace.
8. **Mark low items as Ordered** — the green Ordered label prevents duplicate purchase orders.
