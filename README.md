# HearthOS — Smart Restaurant Operating System

A complete, responsive, real-time frontend prototype of a **Smart Restaurant Operating System**, showcased with **Kesar & Ember — Modern Indian Kitchen & Bar**.

## Four Connected Interfaces

1. **Guest QR Web App (`/guest` & `/guest/[tableId]`)** — Mobile-first warm dining experience (`#FAF9F6`, terracotta accents) featuring table QR entry, rich food photography, categories, search & dietary filters, Half/Full portion & spice customization, shared table cart grouped by diner, live order tracking (`Ordered → Cooking → Ready`) with cooking countdown timer, Call Waiter modal (`Water`, `Napkins`, `Bill`, `Help`), WiFi copy card, loyalty points & rewards, multiplayer table trivia arcade, Equal/Custom bill splitting, tips (`5%`, `10%`, `15%`), UPI/Card/Wallet/Cash checkout, digital receipts, and 5-star reviews.
2. **Staff & Floor Dashboard (`/staff`)** — Dark-mode (`#111315`) tablet command center with incoming guest order verification (`Accept & Send to Kitchen`), Ready-at-Pass serve alerts, interactive restaurant floor map across zones (`Available`, `Ordering`, `Eating`, `Bill Requested`, `Help Needed`), waiter assignments, real-time service call notifications, order history, and Web Audio sound alerts.
3. **Kitchen Display System (`/kds`)** — High-contrast pure dark (`#090A0C`) Kanban board for **Tandoor**, **Curry & Dum Pass**, and **Bar & Dessert Pass** stations with automatic ticket routing, all-day active item counts, color-coded preparation timers (`Green` 0–5 min, `Amber` 5–10 min, `Red` 10+ min), dish-level Ready toggles, station bump, and Undo stack.
4. **Manager Executive Dashboard (`/manager`)** — Desktop analytics command center with nightly sales, occupancy %, live orders, average turnaround time, Recharts visualizations (hourly revenue area chart, station mix donut, weekly revenue bar chart), live floor overview, Menu & Staff management CRUD, order & review history, and loyalty insights.

Plus:
- **QR Launch Hub (`/`)** — Scannable table standee QR codes for Tables `T1`–`T12` and live operational overview.
- **Live Sync Split-View (`/demo`)** — Side-by-side sandbox pairing the mobile Guest app with live Staff and Kitchen views on one screen.

## Real-Time Synchronization

All interfaces share state backed by `localStorage` (`hearthos_kesar_ember_v1`) and broadcast updates across browser tabs using `BroadcastChannel("hearthos_sync_channel")` plus `storage` events — no backend required.

## Tech Stack

- **Next.js 16** (App Router, Turbopack) + **React 19** + **TypeScript**
- **Tailwind CSS v4**
- **Framer Motion**
- **Lucide React**
- **Recharts**
- **qrcode.react**

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to launch the QR Hub and explore all interfaces.

```bash
# Production build
npm run build
npm start
```
