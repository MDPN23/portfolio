---
order: 9
title: "ERP Warkop"
subtitle: "Multi-store Point of Sale (POS) and inventory management ERP for hybrid retail and F&B operations, built with Next.js 16, Supabase RLS, and atomic PL/pgSQL transactions."
category: "Full-Stack ERP & POS"
filterGroup: "Full-Stack & Web3"
role: "Full-Stack & Security Engineer"
timeline: "Production · Multi-Store UMKM"
highlight: "Atomic PL/pgSQL & RLS"
summary: "Integrated multi-store POS and inventory ERP unifying three hybrid retail and F&B outlets with database-enforced RBAC (PostgreSQL RLS), row-locked atomic checkout and inter-store stock transfers, ledger-based audit trails, and a zero-setup hybrid storage mode."
tags:
  - Next.js 16
  - React 19
  - TypeScript
  - Supabase RLS
  - PL/pgSQL RPC
  - Tailwind CSS v4
hasFullCaseStudy: true
metrics:
  - label: "Store Units"
    value: "3 Integrated Outlets"
  - label: "Database Authz"
    value: "PostgreSQL RLS"
  - label: "Checkout Integrity"
    value: "FOR UPDATE RPC"
  - label: "Storage Mode"
    value: "Hybrid Cloud / Local"
links:
  - label: "Live"
    name: "Open Live App"
    href: "https://warkop.accellabs.works"
gallery: []
---

## 1. Executive Summary

**ERP Warkop (POSWarkop)** ([warkop.accellabs.works](https://warkop.accellabs.works)) is a web-based Point of Sale (POS) and multi-store inventory management system engineered for a hybrid Indonesian MSME (*UMKM*) ecosystem spanning three integrated outlets: **Toko Mas Budi** (grocery/sembako retail), **Warkop Ngombeku**, and **Warkop Kakak**.

| Aspect | Detail |
| :--- | :--- |
| **Project Name** | ERP Warkop (POSWarkop) — Multi-Store POS & Inventory Management System |
| **Business Scope** | 3 integrated business units: **Toko Mas Budi** (Grocery), **Warkop Ngombeku**, and **Warkop Kakak** |
| **Primary Goal** | Unify fast cashier checkout, per-branch inventory control, internal stock transfers, role-based access control (RBAC), and revenue analytics in one web platform usable by non-technical staff |
| **Tech Stack** | Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS v4, Supabase (PostgreSQL, Auth, RLS, PL/pgSQL RPC), Zod, Lucide React, Bun |
| **Storage Mode** | Hybrid: **Supabase Cloud Database** (production) & **LocalStorage Mock Service** (instant demo/testing without cloud setup) |

---

## 2. Business Context & Operational Problems

As retail and F&B MSMEs expand into multiple branches, inventory flows become non-linear. **Toko Mas Budi** frequently supplies daily consumables (bottled water, sachet coffee, sugar, snacks) to **Warkop Ngombeku** and **Warkop Kakak**, while both coffee shops also carry their own standalone SKUs and purchase directly from external suppliers.

Four concrete operational problems emerged from this reality:

1. **Cross-Branch Stock Discrepancies:** Pooling inventory into a single global count hides real shelf availability per store, while manual tracking during internal transfers from the grocery store to the coffee shops routinely introduces stock drift.
2. **Overselling & Inconsistent Transactions:** During peak café hours, updating inventory separately from recording sales creates race conditions, negative stock balances, or sales logged without corresponding inventory deductions.
3. **Missing Access Control & Auditability:** Branch cashiers must be restricted to their assigned store and prevented from viewing cost prices or data from other outlets. Owners also require an immutable audit trail to trace every stock adjustment and sale.
4. **Fragmented Performance Visibility:** Without centralized reporting, owners struggle to monitor daily/monthly revenue per branch, identify top-selling items, and catch low-stock alerts in real time.

---

## 3. System Architecture & Engineering Approach

The core architectural principle of ERP Warkop is **"Global Product Catalog, Store-Isolated Inventory, and Atomic Database-Level Mutations."** Rather than forcing Toko Mas Budi into a rigid central-warehouse hierarchy, every store maintains its own inventory ledger, sales history, and stock movement records.

```mermaid
flowchart LR
    subgraph Client["Frontend (Next.js 16 App Router + React 19)"]
        UI["POS, Inventory, Products, Sales, Users, Dashboard"]
        Ctx["AuthContext & StoreContext"]
        Export["CSV Export & Thermal Receipt Print"]
    end

    subgraph DataLayer["Hybrid Data Layer"]
        Mock["StorageService (LocalStorage Demo Mode)"]
        SupaClient["Supabase SSR / Browser Client & Server Actions"]
    end

    subgraph Backend["Supabase PostgreSQL"]
        Auth["Supabase Auth + Auto-Profile Trigger"]
        RLS["Row Level Security (Owner / Manager / Cashier)"]
        RPC["Atomic PL/pgSQL RPC Functions"]
        Views["Analytics Views & Audit Logs"]
    end

    UI --> Ctx
    UI --> Export
    Ctx --> Mock
    Ctx --> SupaClient
    SupaClient --> Auth
    SupaClient --> RLS
    RLS --> RPC
    RLS --> Views
```

### Stack Rationale

- **Next.js 16 (App Router) & React 19:** Clean client/server boundaries, secure Server Actions for user management, and responsive performance across desktop and tablet POS terminals.
- **Supabase PostgreSQL (PL/pgSQL + RLS):** Enforces multi-store authorization directly at the database layer (*Row Level Security*) and executes checkout and transfer mutations inside ACID-compliant database transactions.
- **Tailwind CSS v4 & Lucide React:** High-contrast, low-friction cashier UI optimized for speed during peak hours.
- **Zod & TypeScript 5:** End-to-end schema validation across UI forms, Server Actions, and PostgreSQL RPC contracts.

---

## 4. Core Features & Design Decisions

### 4.1. Global Product Catalog & Per-Store Inventory Isolation

- Master product definitions (`products`: name, SKU, barcode, category, unit, default purchase cost, selling price, and `minimum_stock`) are managed centrally.
- Inventory balances (`inventory`) are strictly partitioned by `(store_id, product_id)`. For example, *Aqua 600ml* can hold 100 units at Toko Mas Budi, 20 at Warkop Ngombeku, and 15 at Warkop Kakak simultaneously.
- Stock statuses are computed deterministically: `IN_STOCK`, `LOW_STOCK` (`quantity <= minimum_stock`), and `OUT_OF_STOCK` (`quantity = 0`, automatically blocked from POS checkout).

### 4.2. Atomic POS Fast-Checkout Engine

- Supports instant product search, category filtering, an interactive Cart Drawer, quantity controls, and **CASH**, **QRIS**, **TRANSFER**, and other payment methods.
- The entire checkout executes inside a single PostgreSQL RPC (`process_sale_transaction()`) that atomically performs:
  1. Store, cashier, and cart item validation.
  2. Explicit row-level locking (`FOR UPDATE`) on affected inventory rows to eliminate concurrent overselling.
  3. Cash tender validation (including exact change calculation) and non-cash payment verification.
  4. Unique transaction ID generation (`TRX-YYYYMMDD-HHMMSS-RAND`), inserts into `sales`, `sale_items`, and `payments`, inventory deduction, `stock_movements` (`SALE`) logging, and `audit_logs` (`CREATE_SALE`) recording.
- Receipts are fetched via an optimized `get_receipt_details()` RPC and rendered directly to the thermal Receipt Print component.

### 4.3. Inter-Store Stock Transfers

- Models internal supply flows (e.g., **Toko Mas Budi → Warkop Ngombeku**) with an explicit **transfer price** for internal cost accounting.
- Executed via the atomic `transfer_store_stock()` RPC, which:
  - Validates `source_store_id != destination_store_id` and sufficient stock under a row-level lock.
  - Decrements source store inventory and upserts destination store inventory.
  - Writes **paired ledger entries** in `stock_movements`: `TRANSFER_OUT` (`-qty`) on the source store and `TRANSFER_IN` (`+qty`) on the destination store, linked by document reference `TRF-YYYYMMDD-XXXXXX`.

### 4.4. Database-Enforced RBAC (PostgreSQL RLS)

Three operational roles are enforced at both the UI and PostgreSQL Row Level Security layers:

- **Owner:** Full cross-store visibility (*All Stores*), multi-branch revenue analytics, user & branch assignment management, and global audit log inspection.
- **Manager:** Manages daily operations, inventory, stock transfers, and audit logs strictly within assigned branches.
- **Cashier:** Scoped to POS checkout, branch transaction history, and receipt printing without access to sensitive configuration or cost margins.

### 4.5. Owner Analytics, Audit Trail & CSV Export

- **Owner Dashboard:** Aggregates daily/monthly revenue and transaction counts per branch (`view_store_revenue_summary` & `get_store_revenue_summary`), sales trend charts (`get_sales_chart_data`), top-selling products (`get_top_selling_products`), and low-stock alerts.
- **Audit Trail:** Automatically records critical actions (`CREATE_SALE`, `TRANSFER_STOCK`, inventory adjustments) queryable via `get_audit_logs()`.
- **CSV Export:** Built-in export utility for transaction and inventory reports to support external bookkeeping reconciliation.

---

## 5. Core Transactional Flows

### Atomic POS Checkout Sequence

```mermaid
sequenceDiagram
    actor Cashier
    participant POS as POS UI (Next.js)
    participant RPC as process_sale_transaction()
    participant DB as PostgreSQL Tables

    Cashier->>POS: Select items, payment method & click Pay
    POS->>RPC: Send store_id, cashier_id, payment, items[]
    RPC->>DB: SELECT quantity FROM inventory FOR UPDATE
    alt Insufficient Stock or Cash
        RPC-->>POS: RAISE EXCEPTION (Automatic Rollback)
        POS-->>Cashier: Display validation error
    else Validation Passed
        RPC->>DB: INSERT sales, sale_items, payments
        RPC->>DB: UPDATE inventory (-qty)
        RPC->>DB: INSERT stock_movements (SALE) & audit_logs
        RPC-->>POS: Return sale_id, trx_number, change
        POS-->>Cashier: Render & print Receipt (get_receipt_details)
    end
```

### Inter-Store Stock Transfer Flow

```mermaid
flowchart LR
    A["Toko Mas Budi (Source)"] -->|"transfer_store_stock()"| B{"Check & Lock Stock (FOR UPDATE)"}
    B -->|Sufficient| C["Decrement Source Inventory (-qty)"]
    C --> D["Log TRANSFER_OUT"]
    D --> E["Upsert Destination Inventory (+qty)"]
    E --> F["Log TRANSFER_IN"]
    F --> G["Warkop Ngombeku / Kakak (Destination)"]
    B -->|Insufficient| H["Rollback & Reject Transfer"]
```

---

## 6. Technical Challenges & Security Hardening

| Technical Challenge | Risk if Unaddressed | Implemented Solution |
| :--- | :--- | :--- |
| **Concurrent Checkout Race Conditions** | Two cashiers selling the last remaining item simultaneously causes negative stock (*overselling*). | Enforced `SELECT ... FROM inventory ... FOR UPDATE` inside PL/pgSQL functions `process_sale_transaction()` and `transfer_store_stock()` so validation and mutation are strictly atomic. |
| **Multi-Store Isolation & Privilege Escalation** | A malicious user tampers with API requests to read another branch's data or escalate their own role to `owner`. | Enabled RLS on all core tables, implemented `auth_user_role()` and `user_has_store_access()` helpers, blocked self-modification of the `role` column in the `profiles_update_self` policy, and configured analytics views with `WITH (security_invoker = true)` so views respect caller RLS. |
| **Unexplained Inventory Drift** | Direct `UPDATE inventory SET quantity = ...` mutations erase the history behind stock discrepancies. | Enforced ledger-based accounting: every sale, manual adjustment, and transfer writes an immutable `stock_movements` entry with `type`, `reference_id`, and `user_id`. |
| **Demo & Onboarding Friction** | Evaluators or stakeholders cannot test the platform without provisioning a Supabase instance first. | Built a hybrid storage layer: `StorageService` backed by `localStorage` automatically seeds all 3 outlets when `.env.local` is absent, switching seamlessly to Supabase when credentials are provided. |

---

## 7. Phased Database Migration Strategy

Development was structured across five reproducible SQL migration phases:

1. **Phase 1 — Baseline Schema:** Core relational tables (`stores`, `profiles`, `categories`, `products`, `inventory`, `stock_movements`, `sales`, `sale_items`, `payments`, `audit_logs`) and initial seed data for the 3 outlets.
2. **Phase 2 — RBAC & Authentication:** `handle_new_user()` trigger for automatic profile provisioning on Supabase Auth signup, plus role- and store-scoped RLS policies.
3. **Phase 3 — Multi-Store Inventory & Transfers:** `stock_transfers` and `stock_transfer_items` tables, atomic `transfer_store_stock()` RPC, paired `TRANSFER_OUT`/`TRANSFER_IN` logging, and low-stock alert queries.
4. **Phase 4 — POS Checkout & Receipt Engine:** Row-locked `process_sale_transaction()` RPC with payment validation and optimized `get_receipt_details()` receipt queries.
5. **Phase 5 — Owner Analytics, User Management & Audit Hardening:** Revenue aggregation views and RPCs, sales trend charts, top-selling product analytics, user management Server Actions, and hardened `audit_logs` RLS policies.

---

## 8. Business Impact & Post-MVP Roadmap

### Delivered Business Value

- **For Owners:** Unified visibility across all 3 outlets from one dashboard, transparent internal supply transfers, and early low-stock detection.
- **For Branch Managers:** Faster inbound/outbound stock control, inter-store transfers, and daily reconciliation backed by an immutable audit trail.
- **For Cashiers:** High-speed checkout, automatic change calculation, zero-stock guardrails, and instant thermal receipt printing.

### Post-MVP Expansion Paths

- **Automated Payment Gateway Integration:** The `payments` schema is structured for dynamic QRIS / Midtrans / Xendit webhooks.
- **Cash Shift Management (`Cash Sessions`):** Opening/closing register reconciliation and daily operational petty-cash tracking per shift.
- **Purchase Orders & Supplier Ledger:** External supplier procurement linked to historical unit cost tracking.
- **Hardware Acceleration:** Dedicated USB barcode scanner and Bluetooth thermal printer profiles for high-volume grocery checkout.
