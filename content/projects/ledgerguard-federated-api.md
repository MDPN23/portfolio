---
order: 4
title: "LedgerGuard: Multi-Tenant Fintech GraphQL Federation API"
subtitle: "Designing a multi-tenant fintech ledger and immutable compliance audit trail with Apollo Federation v2, field-level RBAC, exact decimal accounting, and DataLoader N+1 elimination."
category: "Fintech API & Security"
filterGroup: "Full-Stack & Web3"
role: "Backend & Security Architect"
timeline: "Open Source · Federation v2"
highlight: "-91.9% SQL · 22/22 Tests"
summary: "Multi-tenant fintech ledger and compliance audit API built with Apollo Federation v2 (Gateway + Ledger & Audit Subgraphs), DataLoader N+1 mitigation (-91.9% SQL), Cursor Pagination, Field-Level RBAC (ADMIN/AUDITOR vs VIEWER), and Query Depth Limit (5)."
tags:
  - Apollo Federation v2
  - TypeScript
  - Prisma 6
  - PostgreSQL 16
  - DataLoader
  - Docker Compose
hasFullCaseStudy: true
metrics:
  - label: "SQL Query Reduction"
    value: "-91.9% (62 → 5)"
  - label: "Automated Test Suite"
    value: "22 / 22 Passed"
  - label: "Monetary Precision"
    value: "Decimal(19, 4)"
  - label: "Query Depth Guard"
    value: "Max Depth 5"
links:
  - label: "GitHub"
    name: "ledgerguard"
    href: "https://github.com/MDPN23/ledgerguard"
gallery: []
---

## Overview

**LedgerGuard** is a multi-tenant fintech ledger and compliance audit trail platform built with **Apollo Federation v2**, **TypeScript**, **Prisma 6**, and **PostgreSQL 16**. It separates high-read financial ledger operations from immutable security/compliance audit logs into independent subgraphs and PostgreSQL schemas while exposing a single, hardened GraphQL supergraph to clients.

Instead of pushing cross-service joins onto clients or maintaining brittle, role-duplicated BFF serializers, LedgerGuard composes `Transaction` and `AuditLog` declaratively at the Gateway while enforcing strict authentication, mandatory tenant isolation, field-level RBAC, and N+1 query batching end to end.

## 1. Problem Context

In regulated multi-tenant financial systems—such as treasury, clearing, and settlement platforms—**ledger operations** and **compliance audit trails** evolve at different cadences, carry distinct access policies, and scale independently:

* **Ledger Domain (`ledger` schema):** High-read transactional queries across `Tenant`, `User`, and `Transaction`, requiring exact decimal accounting and deterministic cursor pagination.
* **Audit Domain (`audit` schema):** Immutable compliance events (`AuditLog`) containing sensitive forensic metadata (`ipAddress`, `userAgent`, `metadata`) that must be hidden from `VIEWER` roles while remaining accessible to `ADMIN` and `AUDITOR`.

With a traditional REST architecture, serving a single dashboard view (such as *"last 20 transactions with user, tenant, and compliance audit trail"*) forces one of two compromises:
1. **Client-side waterfalls:** The client fetches `GET /transactions`, collects IDs, and then calls `GET /audit-logs?transactionIds=...`, repeating auth and tenant plumbing on every hop.
2. **Custom BFF stitching:** A dedicated Backend-for-Frontend manually joins payloads across services and duplicates role-specific DTOs (`ViewerAuditDto` vs `AuditorAuditDto`), creating tight coupling whenever either domain changes.

## 2. Architecture: Federated GraphQL vs REST

LedgerGuard exposes a single public entrypoint (`POST /graphql` on `:4000`) through the **Apollo Gateway**, while isolating both subgraphs and PostgreSQL on loopback (`127.0.0.1`). The Audit subgraph extends the Ledger subgraph's `Transaction` entity declaratively via `@key(fields: "id")`.

```mermaid
flowchart LR
    Client["Client (Web / CLI / Service)"] -->|"1 POST /graphql (JWT or Dev Headers)"| GW["Apollo Gateway :4000<br/>Public 0.0.0.0 · Auth + Depth Limit (5)"]
    GW -->|"Query Plan + Auth Headers"| Ledger["Ledger Subgraph :4001<br/>Loopback 127.0.0.1 · Cursor Pagination + DataLoader"]
    GW -->|"Entity Lookup by Transaction.id"| Audit["Audit Subgraph :4002<br/>Loopback 127.0.0.1 · Field-Level RBAC + DataLoader"]
    Ledger -->|"ledger schema"| PG[("PostgreSQL 16<br/>Loopback 127.0.0.1")]
    Audit -->|"audit schema"| PG
```

| Dimension | Traditional REST | LedgerGuard (Apollo Federation v2) |
| :--- | :--- | :--- |
| **Transport & Entry** | Multiple resource endpoints (`GET /transactions`, `GET /audit-logs`) | Single `POST /graphql` entry at the Apollo Gateway (`:4000`) |
| **Cross-Service Joins** | Client waterfall or hand-written BFF | Declarative entity extension (`@key(fields: "id")`); Gateway plans and stitches automatically |
| **Role-Based Shaping** | Separate endpoints or per-role serializers | Field-level RBAC on one schema (`ipAddress`, `userAgent`, `metadata` return `FORBIDDEN` for `VIEWER`) |
| **Schema Isolation** | Separate services/DBs, manual API contracts | Isolated Postgres schemas (`ledger`, `audit`) and independent deploys under one supergraph |
| **Operational Trade-Offs** | Simple HTTP/CDN `GET` caching; fixed response shapes | Requires explicit N+1 batching (`DataLoader`), query depth limiting, and strict gateway auth |

> **Engineering Trade-Off:** For a small single-database CRUD app owned by one team, plain REST is simpler and benefits from native HTTP `GET` caching. Federation pays off when domains genuinely separate storage, security policy, and deployment cadence.

## 3. End-to-End Request Lifecycle

The sequence below traces a single federated query fetching 20 transactions alongside their `user`, `tenant`, and `auditLogs`—from edge validation through batched SQL execution:

```mermaid
sequenceDiagram
    participant C as Client
    participant G as Apollo Gateway (:4000)
    participant L as Ledger Subgraph (:4001)
    participant A as Audit Subgraph (:4002)
    participant DB as PostgreSQL 16

    C->>G: POST /graphql (transactions(first: 20) + auditLogs)
    G->>G: Enforce 1 MB body cap, JWT auth, depthLimit(5)
    G->>L: Forward query + x-user-id, x-user-role, x-tenant-id
    L->>L: Require tenantId (else UNAUTHENTICATED)
    L->>DB: 1. SELECT transactions + 2. COUNT(*) (ledger schema)
    L->>DB: 3. SELECT users WHERE id IN (...) (DataLoader)
    L->>DB: 4. SELECT tenants WHERE id IN (...) (DataLoader)
    L-->>G: 20 transactions + x-sql-query-count: 4
    G->>A: _entities(Transaction ids) + auth headers
    A->>A: Require tenantId + check RBAC on ipAddress/userAgent/metadata
    A->>DB: 1. SELECT audit_logs WHERE transactionId IN (...) (DataLoader)
    A-->>G: Grouped auditLogs + x-sql-query-count: 1
    G-->>C: Single stitched JSON response (5 SQL queries total)
```

## 4. Key Security & Engineering Decisions

### 4.1 Defense-in-Depth Auth & Tenant Isolation
* **Strict JWT Anti-Spoofing Mode:** When `JWT_SECRET` is configured, the Gateway requires a valid `Authorization: Bearer <token>` and ignores raw `x-user-*` and `x-tenant-id` headers so clients cannot spoof roles or tenants. Mock header auth is only active when `JWT_SECRET` is unset for local development.
* **Mandatory Tenant Scoping:** Both the Ledger and Audit subgraphs reject any request missing `tenantId` with `UNAUTHENTICATED` rather than falling back to unfiltered queries.
* **Field-Level RBAC:** `VIEWER` sessions can resolve non-sensitive audit fields (`id`, `action`, `actorId`, `createdAt`), while requesting forensic fields (`ipAddress`, `userAgent`, `metadata`) returns `FORBIDDEN` without breaking partial non-sensitive resolution. Only `ADMIN` and `AUDITOR` roles can read forensic metadata.
* **Network & Payload Boundaries:** Subgraph ports (`4001`, `4002`) and PostgreSQL (`5432`) bind exclusively to `127.0.0.1` in Docker Compose so only the Gateway (`:4000`) is publicly reachable. All three HTTP servers enforce a **1 MB request body cap** (`413 Payload Too Large`), and the Gateway enforces `depthLimit(5)` to block nested-query DoS before any subgraph is invoked, alongside production error redaction.

### 4.2 Exact Monetary Precision
Financial amounts are stored as `Decimal @db.Decimal(19, 4)` in PostgreSQL and serialized as `String!` over GraphQL rather than IEEE 754 `Float`. This eliminates binary floating-point rounding drift during accounting and reconciliation.

### 4.3 N+1 Elimination & Request-Scoped SQL Instrumentation
GraphQL resolvers execute per field, which naively causes an N+1 query explosion (42 SQL queries on Ledger plus 20 on Audit for just 20 transactions).

* **Per-Request `DataLoader`:** Both subgraphs instantiate fresh request-scoped loaders to batch `User`, `Tenant`, and `AuditLog` lookups into `WHERE ... IN (...)` queries.
* **Prisma `$extends` over `$on('query')`:** Prisma's `$on('query')` event emitter runs outside Node's `AsyncLocalStorage` context, causing per-request counters to report `0` at runtime. Switching to a Prisma `$extends` query hook keeps SQL counting inside the active request's async context and exposes accurate per-request counts via the `x-sql-query-count` header.

### 4.4 Container & Build Reliability
* **Dual-Stack Binding on Alpine:** Binding an HTTP server exclusively to `0.0.0.0` causes Alpine's `wget http://localhost:<port>/health` (which resolves `localhost` to IPv6 `::1` first) to fail container health checks. All three services use dual-stack `httpServer.listen(PORT)`.
* **Uniform Zero-Bloat Toolchain:** All three workspaces rely on Node's built-in `node:test` runner (no extra test framework dependencies) and identical `corepack enable` + `--frozen-lockfile` Dockerfiles.

## 5. Verified Benchmarks & Test Results

Measured against the running Docker Compose stack (`postgres` + `ledger` + `audit` + `gateway`) seeded with **2 tenants** (`Acme Treasury Corp`, `Vanguard Clearing Ltd`), **5 users** (`ADMIN`, `AUDITOR`, `VIEWER`), **50 transactions**, and **100 audit logs**:

| Metric | Before DataLoader (Naive Resolvers) | After DataLoader (Batched) | Improvement |
| :--- | :---: | :---: | :---: |
| Ledger SQL Queries (20 txns + count + user + tenant) | 42 (`1 + 1 + 20 + 20`) | 4 (`1 + 1 + 1 + 1`) | **-90.5%** |
| Audit SQL Queries (20 txns → `auditLogs`) | 20 (`1 per txn`) | 1 (`WHERE transactionId IN (...)`) | **-95.0%** |
| **Total SQL Queries per Request** | **62** | **5** | **-91.9%** |

Additional end-to-end security and quality checks verified across the stack:
* **Missing `x-tenant-id` header:** Rejected with `UNAUTHENTICATED` at the subgraph boundary.
* **`VIEWER` requesting forensic fields (`ipAddress`, `userAgent`, `metadata`):** Blocked with `FORBIDDEN`; non-sensitive fields continue resolving cleanly.
* **Nested query depth > 5:** Rejected at Gateway validation (`GRAPHQL_VALIDATION_FAILED`) before touching subgraphs.
* **Automated test suite (`pnpm test`):** **22 / 22 passing** across `gateway` (11), `ledger` (6), and `audit` (5).

## 6. Technology Stack

* **Federation & API Layer:** Apollo Federation v2, Apollo Gateway, GraphQL, `graphql-depth-limit`, `DataLoader`
* **Backend & Data Layer:** TypeScript, Node.js (`node:test`), Prisma 6 (`$extends` instrumentation), PostgreSQL 16 (`ledger` & `audit` schemas)
* **Infrastructure & Packaging:** Docker Compose (loopback-isolated subgraphs & database), pnpm workspaces, Corepack
