---
order: 3
title: "SID Wareng: Full-Stack Village Governance & E-Office Platform"
subtitle: "Architecting a full-stack municipal information system with Next.js App Router, PostgreSQL, NextAuth v5, WAHA WhatsApp webhook automation, and Cloudflare R2 S3-compatible presigned object storage."
category: "Full-Stack GovTech"
filterGroup: "Full-Stack & Web3"
role: "Full-Stack Backend & Systems Engineer"
timeline: "Production · Municipal Platform"
highlight: "14 PG Tables · WAHA + S3 API"
summary: "Full-stack municipal governance and e-office platform built with Next.js 16, TypeScript, raw PostgreSQL (postgres.js), NextAuth v5 RBAC, Dockerized WAHA WhatsApp attendance webhooks with cron reminders, and Cloudflare R2 storage powered by the AWS S3 API and presigned URLs."
tags:
  - Next.js 16
  - TypeScript
  - PostgreSQL
  - NextAuth v5
  - AWS S3 API (R2)
  - WAHA Webhook
hasFullCaseStudy: true
metrics:
  - label: "PostgreSQL Schema"
    value: "14 Normalized Tables"
  - label: "Auth & Session TTL"
    value: "NextAuth v5 · 5h JWT"
  - label: "Object Storage"
    value: "AWS S3 Presigned URLs"
  - label: "Automation Engine"
    value: "WAHA Webhook + Cron"
links: []
gallery: []
---

## Overview

**SID Wareng (Sistem Informasi Desa)** is a production full-stack municipal governance and e-office platform built to digitize village administration, resident civil services, staff attendance, asset governance, and public transparency.

From a backend engineering perspective, the platform unifies a public civic portal and a role-gated administrative workspace inside a single **Next.js (App Router) + TypeScript** codebase backed by **PostgreSQL**, **NextAuth v5**, a self-hosted **WAHA (WhatsApp HTTP API)** container for conversational staff attendance, and **Cloudflare R2** accessed via the **AWS S3 API (`@aws-sdk/client-s3`)** for direct-to-object-storage document and media uploads.

> **Data Privacy Note:** All schema examples, identifiers, and flow illustrations in this case study use 100% synthetic dummy data. No real resident records, personal identification numbers (NIK), phone numbers, or operational credentials are disclosed.

## 1. System Architecture

The application separates public civic pages, authenticated citizen/admin routes, and internal automation endpoints behind a single Next.js API boundary, offloading persistence to PostgreSQL, asynchronous messaging to a Dockerized WAHA gateway, and binary assets to S3-compatible object storage.

```mermaid
flowchart LR
    Client["Client Browser<br/>(Public Portal · Resident · Admin)"] -->|"HTTPS / Session Cookie"| NextApp["Next.js 16 App Router & API<br/>(Auth Guard · Route Handlers · Services)"]
    Cron["Scheduled Cron Jobs<br/>(08:00 & 09:00 Bearer Secret)"] -->|"POST /api/cron/*"| NextApp
    NextApp -->|"Parameterized SQL (postgres.js)"| PG[("PostgreSQL<br/>14 Relational Tables")]
    NextApp -->|"REST POST /api/sendText<br/>(X-Api-Key)"| WAHA["WAHA WhatsApp Gateway<br/>(Docker :6780)"]
    WAHA -->|"POST /api/webhook/waha<br/>(Inbound Commands)"| NextApp
    NextApp -->|"AWS S3 API (@aws-sdk/client-s3)<br/>PutObject & Presigned URL"| R2[("Cloudflare R2<br/>S3-Compatible Object Storage")]
    Client -.->|"Direct HTTP PUT<br/>(Presigned S3 URL)"| R2
```

Key architectural boundaries:
* **Zero-ORM Parameterized SQL:** Instead of a heavy runtime abstraction, database queries use `postgres.js` tagged template literals (`sql\`...\``) inside a dedicated `dbService` layer that maps `snake_case` PostgreSQL columns to strict `camelCase` TypeScript interfaces.
* **Stateless Edge Guarding + Role Enforcement:** `proxy.ts` intercepts `/admin/*` and `/warga/*` routes using NextAuth v5's `auth()` wrapper before page rendering, while keeping `/api/auth/*` and public transparency pages reachable.
* **Offloaded Binary & Messaging Planes:** Heavy PDFs (draft and electronically signed letters) and compressed attendance photos bypass PostgreSQL completely via S3 presigned URLs, while WhatsApp I/O runs out-of-process in an isolated WAHA container.

## 2. PostgreSQL Schema Design

The relational database (`scripts/schema.sql`) models **14 normalized PostgreSQL tables** grouped into three clear domain boundaries, with explicit foreign-key cascades and B-tree indexes tuned for common VPS lookup patterns:

| Domain | Core Tables | Key Columns & Relationships |
| :--- | :--- | :--- |
| **Core Identity & Civic Registry** | `penduduk`, `pegawai_desa`, `akun` | `penduduk.nik` (`VARCHAR(16) PK`) serves as the civil registry anchor; `akun` stores `username (UNIQUE)`, `password_hash` (bcrypt), `role`, and polymorphic `referensi_id` linking to either resident `nik` or `pegawai_desa.id`. |
| **Transactional E-Office & Ops** | `pengajuan_surat`, `absensi`, `aset_desa`, `riwayat_pemeliharaan`, `pengaduan` | `pengajuan_surat.nik` references `penduduk(nik) ON DELETE CASCADE` and tracks `status`, `file_draft_url`, and `file_ttd_url`; `riwayat_pemeliharaan.aset_id` references `aset_desa(id) ON DELETE CASCADE` with `NUMERIC(15, 2)` financial precision for asset valuation and maintenance costs. |
| **Public Transparency CMS** | `produk_desa`, `organisasi_desa`, `unggulan_desa`, `berita_desa`, `agenda_desa`, `kontak_tokoh` | Loose-coupled public catalog tables supporting local UMKM listings (`NUMERIC(12, 2)` pricing), village organizations, announcements, event schedules, and directory contacts. |

### Indexing & Data Integrity Highlights
* **Targeted B-Tree Indexes:** `idx_penduduk_nik`, `idx_surat_nik`, and `idx_absensi_tanggal` accelerate the highest-frequency operational queries (resident lookup, per-resident letter history, and daily attendance sheets).
* **Exact Financial Types:** Asset valuations (`aset_desa.nilai_aset`), maintenance expenses (`riwayat_pemeliharaan.biaya`), and UMKM catalog prices (`produk_desa.harga`) use PostgreSQL `NUMERIC` columns rather than floating-point types to prevent rounding errors in municipal reports.
* **Multi-Stage E-Office State Machine:** Letter requests transition cleanly across `menunggu_persetujuan` (resident submission) → administrative verification → secretary draft approval (`menunggu_ttd` with generated PDF draft) → external certified electronic signature (TTE) → `selesai` (signed PDF uploaded and downloadable by the resident).

## 3. Authentication & RBAC with NextAuth v5

Authentication is built on **NextAuth v5 (`next-auth@5.0.0-beta.32`)** using a custom `CredentialsProvider` backed directly by the PostgreSQL `akun` table:

1. **Credential Verification & Password Hygiene:** Account registration (`POST /api/auth/register`) enforces minimum input constraints, checks username uniqueness (`409 Conflict` on duplicate), and hashes passwords with **bcrypt (`saltRounds: 10`)**. During sign-in, `authorize()` fetches the account via parameterized `postgres.js` SQL and verifies the password via `bcrypt.compare()`.
2. **Scoped JWT Sessions:** Sessions run on a stateless `"jwt"` strategy with a strict **5-hour TTL** (`maxAge: 5 * 60 * 60` on both `session` and `jwt`) and `trustHost: true` for reverse-proxy deployments behind Caddy/Cloudflare.
3. **Role & Reference Propagation:** The `jwt` and `session` callbacks inject `id`, `role`, and `referensiId` into the signed token and session payload so downstream handlers can enforce 5-tier municipal RBAC (`Super_Admin`, `Semi_Super_Admin`, `Admin`, `Mini_Admin`, and `Warga`) without extra database round-trips on every page view.
4. **Centralized Route Protection:** `proxy.ts` wraps Next.js request handling with NextAuth's `auth()` helper, redirecting unauthenticated access to `/admin/*` and `/warga/*` directly to `/login`, while redirecting already-authenticated users away from `/login` into `/admin/e-office`.

## 4. WhatsApp Automation: WAHA Webhook & Cron Pipeline

To eliminate manual paper attendance sheets for village staff without forcing officials to install a custom mobile app, I integrated a Dockerized **WAHA (WhatsApp HTTP API)** gateway (`devlikeapro/waha` on port `6780`) with two scheduled cron endpoints and a bidirectional webhook handler.

### Scheduled Attendance Reminders (Cron → WAHA)
* **`POST /api/cron/reminder` (08:00):** Verifies `Authorization: Bearer <CRON_SECRET>` (rejecting unauthorized callers with `401`), identifies staff who have not yet checked in, and dispatches morning check-in prompts via `sendWahaText()`.
* **`POST /api/cron/late-reminder` (09:00):** Runs the same bearer-authenticated check one hour later and sends escalation reminders to staff without a recorded daily entry.
* **Authenticated Outbound Client (`lib/waha/send.ts`):** Sends JSON payloads (`{ session, chatId, text }`) to `${WAHA_URL}/api/sendText` with `X-Api-Key` header authentication and structured error handling.

### Inbound Command Webhook (`POST /api/webhook/waha`)
When a message arrives on the village WhatsApp number, WAHA posts the event payload to `/api/webhook/waha`:
1. **Event Filtering & Loop Prevention:** Non-`message` events and messages where `payload.fromMe === true` are dropped immediately with `200 OK`, preventing infinite bot self-reply loops.
2. **Sender Resolution & Command Parsing:** The sender's JID (`6280000000001@c.us` dummy example) is normalized and matched against the registered staff directory. Staff messages are parsed for explicit bang-prefixed commands:
   * `hadir!` — records check-in timestamp (`jam_masuk`) and marks daily status as `hadir`.
   * `pulang!` — updates `jam_keluar` on the existing daily attendance record.
   * `izin! <reason>` / `sakit! <reason>` — records leave or sick status along with the parsed trailing explanation.
3. **Hotline Fallback:** Messages from unregistered citizen numbers are logged as public hotline inquiries and receive an automated reply directing them to the official public portal.

## 5. S3-Compatible Object Storage: Cloudflare R2 & AWS S3 Presigned URLs

Storing signed PDF letters, resident attachments, and attendance photos inside PostgreSQL or local VPS disk creates backup bloat and horizontal scaling bottlenecks. SID Wareng uses **Cloudflare R2** accessed through the **official AWS S3 SDK v3 (`@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner`)**, giving the backend full **AWS S3 API compatibility** with zero egress fees.

```mermaid
sequenceDiagram
    participant Browser as Client Browser
    participant API as Next.js Backend (lib/r2.ts)
    participant S3 as Cloudflare R2 (AWS S3 API)
    participant DB as PostgreSQL

    Browser->>API: 1. Request upload slot (fileName, contentType)
    API->>API: Verify NextAuth v5 session & construct PutObjectCommand
    API->>S3: Sign PutObjectCommand via @aws-sdk/s3-request-presigner (TTL 3600s)
    API-->>Browser: 2. Return short-lived S3 Presigned PUT URL
    Browser->>S3: 3. Direct HTTP PUT (binary PDF / image)
    S3-->>Browser: 200 OK (Object stored at bucket key)
    Browser->>API: 4. Submit metadata & object key
    API->>DB: Persist file_ttd_url / media URL in PostgreSQL
```

### Dual Upload Patterns in `lib/r2.ts`
* **Browser Direct Upload (`getUploadPresignedUrl`):** Initializes `S3Client` against the S3-compatible endpoint (`https://<account_id>.r2.cloudflarestorage.com`, `region: "auto"`), builds a `PutObjectCommand` scoped to the target `Bucket`, `Key`, and `ContentType`, and signs it with `getSignedUrl(s3Client, command, { expiresIn: 3600 })`. The client uploads directly to object storage without streaming large files through Next.js API memory.
* **Server/Bot Buffer Upload (`uploadBufferToR2`):** For server-generated PDFs or WhatsApp bot media, images are first compressed through `lib/image-processing.ts` (`sharp`, capped at `1080px` width and `80%` JPEG quality) before executing `s3Client.send(new PutObjectCommand(...))` and returning the public CDN URL (`https://cdn.example-village.id/<key>`).
* **Drop-In AWS S3 Portability:** Because the storage layer strictly targets the standard **AWS S3 API** (`S3Client`, `PutObjectCommand`, `getSignedUrl`) rather than a vendor-proprietary SDK, migrating the deployment between Cloudflare R2, MinIO, and native **AWS S3** requires only updating environment variables (`endpoint`, `region`, and credentials) with zero application code changes.

## 6. Key Engineering Takeaways

1. **Right-Sized Data Access:** Using parameterized `postgres.js` queries over 14 well-indexed tables keeps cold starts fast and SQL execution transparent, while `dbService` preserves strict TypeScript contracts between `snake_case` SQL and `camelCase` UI state.
2. **Meet Users Where They Already Are:** Pairing `CRON_SECRET`-protected scheduled reminders with a loop-safe WAHA webhook turned daily staff attendance into a zero-friction WhatsApp workflow instead of another unused dashboard form.
3. **Standardize on the S3 API Early:** Implementing presigned `PUT` URLs and server buffer uploads with `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner` decouples binary storage from the web server and keeps the storage layer portable across Cloudflare R2 and AWS S3.

## 7. Technology Stack

* **Application & API:** Next.js 16 (App Router), React 19, TypeScript (Strict Mode), Bun, Zustand, Tailwind CSS, Shadcn UI
* **Database & Auth:** PostgreSQL (14 tables, `postgres.js`), NextAuth v5 (`CredentialsProvider`, 5h JWT sessions), `bcryptjs`
* **Object Storage & Media:** Cloudflare R2 via AWS S3 API (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`), `sharp`, `jsPDF`
* **Messaging & Infrastructure:** WAHA (WhatsApp HTTP API in Docker), Bearer-authenticated Cron endpoints, Cloudflare DNS/WAF, Linux VPS
