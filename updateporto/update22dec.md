# Portfolio Update Execution Plan (`mdpn.my.id`)

Target: Posisi Node.js / Full-Stack Backend (relevan dengan standar kepatuhan fintech & healthtech).

---

## 1. Fix Links, Labels & Project Cards (Estimasi: 30 menit)
- [ ] **Eidolon:** Arahkan link langsung ke repo asli (`https://github.com/MDPN23/Eidolon`). Tetap posisikan di bagian depan (highlight safeguard fintech & klinis).
- [ ] **Aetheris:** Pisahkan label link menjadi **`IAM Repo`** dan **`gRPC Repo`**. Tetap posisikan di bagian depan.
- [ ] **LedgerGuard (Baru):** Tambahkan kartu singkat dengan link repo `https://github.com/MDPN23/ledgerguard`.
  - *Highlight:* Apollo Federation v2 (Gateway + Ledger & Audit Subgraphs), DataLoader (N+1 mitigation), Cursor Pagination, Field-Level RBAC (`ADMIN`/`AUDITOR` vs `VIEWER`), Query Depth Limit.
- [ ] **Swiffly:** Tambahkan badge **`Private repo`**.
- [ ] **Konsistensi Penamaan:** Samakan penulisan **`KiloLend`** dan **`Accellabs`** di seluruh halaman.
- [ ] **Link "Proof:":** Arahkan semua CTA/link `Proof:` ke `/projects`.
- [ ] **ZaCreative:**
  - Tambahkan 1 kalimat backend: *Admin CMS, Zod validation, signed session*.
  - Untuk fitur Instagram scraper tanpa API token: tulis konteks jelas bahwa itu **akun milik klien sendiri**.
---

## 2. Rapikan Engineering Stack (Estimasi: 30 menit)
Kelompokkan stack menjadi 4 kategori (hanya cantumkan yang benar-benar ada di kode/repo):

- **Back-End:** Node.js, TypeScript, Express/Next.js API, GraphQL (Apollo Federation v2, DataLoader), gRPC, WebSockets, NextAuth v5, Zod.
- **Front-End:** React, Next.js (App Router), Tailwind CSS, TanStack Query, Framer Motion.
- **Database & Storage:** PostgreSQL, Prisma, Supabase, Redis, Cloudflare R2 / AWS S3 (Presigned URLs).
- **Infra & Security:** Docker, Caddy, PM2, Cloudflare, Keycloak, Open Policy Agent (OPA), Linux.

---

## 3. Case Study: SID Wareng (Estimasi: 2–3 jam)
- **Posisi:** Taruh di urutan **#2 atau #3**.
- **Sumber Referensi:** Adaptasi dari case study yang sudah ada di `/home/xynerva/Downloads/sid-wareng-main`, lalu perdalam sisi full stack developernya. Kamu mendapatkan semua akses dan ini aman karena portfolio lokal.
- **Wajib Dicantumkan:**
  - [ ] **Database:** Ringkasan skema PostgreSQL (relasi inti).
  - [ ] **Automation & Messaging:** Alur WAHA WhatsApp webhook + cron job.
  - [ ] **Auth:** Implementasi NextAuth v5.
  - [ ] **Object Storage:** Alur R2/S3 presigned URL — **tulis eksplisit bagian S3-compatible / AWS S3 API** sebagai bukti pengalaman S3.
  - [ ] **Visual:** 1 diagram arsitektur (Client → Next.js/API → PostgreSQL / WAHA / R2-S3).
  - [ ] **Sanitasi Data:** Gunakan 100% data dummy; pastikan tidak ada data penduduk/sensitif yang terlihat di screenshot atau diagram.

---

## 4. Urutan Eksekusi
1. Selesaikan **Bagian 1** (Fix Links & Tambah LedgerGuard) dan **Bagian 2** (Engineering Stack) terlebih dahulu (~1 jam).
2. Lanjut **Bagian 3** (Adaptasi & pendalaman Case Study SID Wareng dari `accellabs.works`).
3. Setelah semua live, lanjut **Update CV** (geser fokus ke Node.js, PostgreSQL, Backend, dengan SID Wareng sebagai bullet pertama).
