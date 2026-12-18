---
order: 3
title: "Swiffly: Multi-Chain Web3 Wallet Platform"
subtitle: "Initiating and leading the frontend architecture for a multi-chain Web3 wallet, covering EVM RPC gas estimation, real-time WebSocket history, and a 4-layer OAuth, OTP, PIN, and TOTP security flow."
category: "Web3 Wallet & Auth"
filterGroup: "Full-Stack & Web3"
role: "Frontend Engineer (Core Initiator & Wallet Lead)"
timeline: "Dec 2025 – Apr 2026 (~5 Months)"
highlight: "55 Commits · +15.8k LoC"
summary: "Multi-chain Web3 crypto wallet pairing Web2 fintech usability with EVM transactional flows, TanStack Query caching, exponential-backoff WebSockets, ReDoS-hardened address validation, and mandatory PIN + TOTP 2FA signing."
tags:
  - Next.js 16
  - TypeScript
  - TanStack Query
  - Zustand
  - Viem & EVM RPC
  - WebSocket
hasFullCaseStudy: true
metrics:
  - label: "Verified Commits"
    value: "55 Commits"
  - label: "Code Contributed"
    value: "+15,841 Lines"
  - label: "Auth Security Layers"
    value: "4-Layer (OAuth→TOTP)"
  - label: "Settings Modules"
    value: "12+ Modular Views"
links:
  - label: "Live"
    name: "Open Live Prototype"
    href: "https://dev-fe-swiffly.mdpn.my.id/receive"
  - label: "GitHub"
    href: "https://github.com/MDPN23"
gallery: []
---

## 1. Project Overview

**Swiffly** is a multi-chain Web3 crypto wallet web application built to bring the clarity of modern fintech apps into EVM and multi-network crypto transactions.

I initiated the codebase from scratch (**first commit `da58113` on December 3, 2025**), setting up the Next.js foundation and design system, designing the multi-layer authentication flow (Google OAuth, Email OTP, PIN, and TOTP), and leading the implementation of the core wallet experience: **Portfolio Dashboard, Multi-Network Asset Filtering, Send & Receive Flows, EVM RPC Gas Estimation, Real-Time Transaction History (WebSocket), Address Book, Multi-Currency Conversion, and a Modular Settings Suite**.

All contribution figures below come directly from `git log` across both repositories (`Swiffly-Frontend` and `dev-fe-swiffly`). In the live portfolio prototype (`dev-fe-swiffly`), I intentionally decoupled the backend auth gate so reviewers can explore the interface freely, while documenting the full production authentication architecture in Section 5.

## 2. Verified Proof of Work & Contribution Metrics

| Metric | `Swiffly-Frontend` (Team Repo) | `dev-fe-swiffly` (R&D / Staging Repo) |
| :--- | :--- | :--- |
| **Author Identity** | `MDPN23` / `Muhammad Dzikri Pandu Nareswara` | `MDPN23` / `Muhammad Dzikri Pandu Nareswara` |
| **Active Period** | Dec 3, 2025 – Apr 23, 2026 | Dec 3, 2025 – Dec 30, 2025 |
| **Total Commits** | **34 commits** | **21 commits** |
| **Lines Added (excl. lockfile)** | **+11,360 lines** | **+4,481 lines** |
| **Lines Deleted (excl. lockfile)** | **-3,509 lines** | **-2,183 lines** |
| **Latest Milestone Commit** | `536cc8a` (Apr 23, 2026) | `fad36ab` (Dec 30, 2025) |

### Development Timeline by Phase

```mermaid
flowchart LR
    P1["Phase 1: Foundation & Auth R&D<br/>(Dec 2025)<br/>Init Next.js, shadcn/ui, Login, OTP, PIN, CORS Proxy"] --> P2["Phase 2: Core Wallet Flows<br/>(Jan 2026)<br/>Currency Converter, Send/Receive UI, QR Scanner, Address Book, History UI"]
    P2 --> P3["Phase 3: API, EVM RPC & Perf<br/>(Feb 2026)<br/>TanStack Query, EVM RPC Gas Est, Tx Status, Anti-Waterfall, ReDoS Fix"]
    P3 --> P4["Phase 4: Modular UI, Security & RT<br/>(Apr 2026)<br/>Dashboard Refactor, Settings Suite, TOTP Enforcement, Network Filter, WebSocket"]
```

## 3. System & Frontend Architecture

```mermaid
flowchart TD
    UI["Presentation Layer<br/>Next.js 16 App Router + Tailwind v4 + shadcn/ui + Framer Motion"]
    STATE["Client State Layer<br/>Zustand (Persisted User Settings, Wallet Selection)"]
    QUERY["Server State & Caching Layer<br/>TanStack Query v5 (staleTime Tuning, Optimistic Cache Update)"]
    RT["Real-Time Layer<br/>Singleton TransactionWebSocket (Exponential Backoff)"]
    SERVICES["Service & RPC Layer<br/>Wallet API, EVM RPC (eth_estimateGas, eth_sendTransaction, eth_sendToken)"]

    UI --> STATE
    UI --> QUERY
    RT -->|Invalidate & Push Updates| QUERY
    QUERY --> SERVICES
```

Key architectural decisions I made as the codebase grew:
- **Single Source of Truth (`631ffbf`, `bba0832`):** Consolidated scattered client-side wallet state into a dedicated service layer backed by TanStack Query so UI balances stayed strictly consistent with backend responses.
- **Persistent Client Preferences (`536cc8a`):** Added `useUserSettingsStore` (Zustand with `persist` middleware synced to `localStorage`) to share preferences across routes (`showTestnet`, `darkMode`, `hideBalances`, `privacyMode`, `analytics`).
- **Component Modularization (`e23fe96`, `d003527`):** Broke a monolithic 300+ line dashboard page into focused modules (`BalanceCard`, `AssetList`, `DAppList`, `RecentTransactions`).

## 4. Core Features Built

### 4.1 Project Initialization & Design System
- **Commits:** `da58113`, `064e270`, `08b01e3`, `37f2226`, `0f7c0c6`
- Bootstrapped Next.js 16, React 19, Tailwind CSS v4, and shadcn/ui primitives (`button`, `card`, `input`, `dialog`, `sheet`, `badge`, `skeleton`, `input-otp`).
- Built the animated **Splash Screen**, semantic design tokens (primary `#2E69CB`, positive/negative indicators, tabular-nums `.font-data`), and a responsive **Desktop Sidebar + Mobile Bottom Navigation** shell.

### 4.2 Dashboard, Multi-Currency & Network-Filtered Asset List
- **Commits:** `f57e01e`, `d003527`, `536cc8a`
- **BalanceCard:** Displays total portfolio value in the user's preferred currency (USD, IDR, EUR, SGD, GBP), 24h P&L delta, balance privacy toggle (`Eye`/`EyeOff`), and quick actions (*Send, Receive, Buy, Sell*).
- **Currency Selector Modal:** Live fiat conversion across portfolio holdings and transaction amounts.
- **AssetList with Network Filtering:** Dynamic network filter pills (*All, Ethereum, Base, Polygon, Arbitrum, Bitcoin, Testnets*) paired with a *Hide Zero Balances* toggle.

### 4.3 End-to-End Send Crypto Flow & EVM RPC Integration
- **Commits:** `73326c9`, `40f61ad`, `49186c8`, `76b9835`, `1234e74`, `536cc8a`
- **Token Selection Drawer & Address Book Modal:** Searchable asset selector showing available balances alongside saved multi-chain contacts.
- **QR Code Scanner (`@yudiel/react-qr-scanner`):** Camera-based wallet address scanning for recipient input.
- **EVM RPC Integration:** Wired `eth_estimateGas`, `eth_sendTransaction`, and `eth_sendToken` endpoints with live gas estimation and network fee breakdowns.
- **Transaction Status Page (`76b9835`, `d6228a0`):** Post-broadcast confirmation screen with transaction hash parsing and backend-provided block explorer links.

### 4.4 Receive Flow with Animated Network Transitions
- **Commits:** `73326c9`, `119b9a2`
- Interactive deposit screen featuring animated network transitions in Framer Motion, dynamic QR code generation (`react-qr-code`), network compatibility warnings, and one-click address copying.

### 4.5 Real-Time Transaction History & WebSocket Client
- **Commits:** `cd7ea55`, `6ba79b2`, `d6228a0`, `1234e74`, `536cc8a`
- **API-Driven History & Detail Sheet:** Replaced mock history with live API queries, type/status filters, TypeScript `enum` normalization (`completed`, `pending`, `failed`), and an interactive `TransactionDetailSheet`.
- **Transaction WebSocket Service (`src/services/transaction/transaction.websocket.ts` & `src/hooks/use-transaction-websocket.ts`):** Built a singleton WebSocket client for real-time per-wallet updates with duplicate-connection guards, event pub-sub routing, and **automatic reconnection using Exponential Backoff** (3s initial delay capped at 30s).

### 4.6 Modular Settings Suite
- **Commits:** `e23fe96`, `536cc8a`
- Scaffolded 12+ Settings pages (*Security, PIN Management, Authenticator, Backup & Recovery, Address Book, Active Sessions, Biometrics, Currency, Language, Notifications, Privacy, Transaction Display, Help, Support, About, Terms*) on top of shared primitives (`SettingsSection`, `SettingsCard`, `SettingsToggle`).

## 5. Authentication & Security Architecture

### 5.1 Multi-Layer Authentication Flow
A consumer Web3 wallet needs defense-in-depth without turning onboarding into a wall of friction. I designed a 4-layer authentication and transaction signing flow:

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Next.js Frontend
    participant Proxy as Next.js Rewrite / Proxy
    participant BE as Swiffly Backend API

    U->>FE: Login (Email / Google OAuth)
    FE->>Proxy: Auth Request / OAuth Callback
    Proxy->>BE: Forward with Session Cookies
    BE-->>FE: Session Token + User State (hasPin, totpEnabled)
    FE->>U: Email OTP Verification (6-digit InputOTP)
    alt First-time User (No PIN)
        FE->>U: Mandatory Set PIN (/setPin + Custom Numpad)
    else Returning User
        FE->>U: Enter PIN (/enterPin)
    end
    U->>FE: Access Dashboard (Protected by AuthGuard)
    Note over U,FE: Sensitive Action (Send Crypto)
    U->>FE: Initiate Transaction
    FE->>U: usePinTotpFlow (PIN Verification + Mandatory TOTP 2FA)
```

### 5.2 Auth Challenges Resolved in Production

1. **CORS Blocking & Cross-Domain Session Cookies (`dev-fe-swiffly`: `5199da4` → `8e48382` → `754fd8f`; `Swiffly-Frontend`: `d2e1bf2`, `0db0eed`):** During early integration, browsers blocked cross-origin auth calls and dropped *HttpOnly session cookies* across Vercel/local origins and the backend API, complicated further by Google OAuth callback handoffs. I configured proxy rewrites in `next.config.ts` and `vercel.json`, aligned `/google-callback` with backend session issuance, and tuned cookie attributes so auth behaved identically locally and in staging.
2. **Mandatory PIN & Session Guard Enforcement (`38d0687`, `f57e01e`, `76b9835`):** Users could bypass `/setPin` by navigating directly to `/dashboard` or keep interacting after session expiry. I built `AuthGuard` and `SessionGuard` to enforce both session validity and completed PIN setup before rendering any `(loggedIn)` route, and stabilized PIN modal state (`1234e74`).
3. **Mandatory TOTP 2FA on Transactions (`f87fb19`, `536cc8a`):** Earlier versions allowed bypassing TOTP authenticator setup via a warning dialog. I removed the bypass path from `TotpWarningDialog`, wrote the `usePinTotpFlow` hook to enforce sequential PIN and TOTP checks before RPC signing, and routed unverified users straight into Authenticator setup.

## 6. Performance & Security Optimizations

| Area | Commit | Problem Discovered | Solution Implemented | Impact |
| :--- | :--- | :--- | :--- | :--- |
| **Portfolio Waterfall Load** | `b5d99fa` | `usePortfolioData` triggered waterfall fetches and failed to cleanly combine Swiffly default tokens with user-owned tokens. | Deduplicated and merged both token arrays using a `Map` keyed by `${tokenAddress}-${networkId}` inside `useMemo`. | Eliminated duplicate tokens and removed sequential waterfall delays. |
| **Redundant API Refetches** | `b5d99fa` | Component mounts and route transitions triggered redundant balance and history refetches. | Tuned TanStack Query caching with `staleTime: 60_000` (60s) for portfolio balances and `staleTime: 10_000` (10s) for real-time history. | Faster route transitions and lower backend API load. |
| **Security: ReDoS Vulnerability** | `b5d99fa` | Separate Bitcoin address regex patterns in `isValidBtcAddress` risked Regular Expression Denial of Service (ReDoS) on crafted inputs. | Consolidated and hardened the validator to `/^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/` alongside a bounded Bech32 check. | Eliminated potential client-side UI freezes from malicious address inputs. |
| **Cache Consistency** | `d6228a0` | Newly broadcast transactions did not appear in the history list without a manual refresh. | Added TanStack Query cache updates and invalidations immediately on RPC send mutation success. | Instant post-transaction feedback. |

## 7. Frontend Portfolio Prototype (`dev-fe-swiffly`)

To let reviewers interact with the wallet directly without needing backend credentials, I adapted the latest UI and interactive flows from `Swiffly-Frontend` (`536cc8a`) into a standalone prototype deployed at **[dev-fe-swiffly.mdpn.my.id/receive](https://dev-fe-swiffly.mdpn.my.id/receive)**:

- **Zero Backend Dependency:** Multi-chain balances, exchange rates, address book entries, and transaction history run on a client-side Zustand store.
- **Interactive Flows Available:** Dashboard (`/dashboard`), Send Flow (`/transaction/send`) with ReDoS-safe EVM/BTC validation and simulated Gas Estimation, Receive Flow (`/receive`) with Framer Motion network switching and live QR codes, Transaction History (`/transaction/history`), and persistent Settings (`/settings`).

## 8. Key Commit Evidence Reference

<details>
<summary>View Selected Commit Log (Swiffly-Frontend & dev-fe-swiffly)</summary>

| Date | Repo | Hash | Summary |
| :--- | :--- | :--- | :--- |
| 2025-12-03 | Both | `da58113` | Init project Next.js 16, setup shadcn/ui, landing page |
| 2025-12-09 | Both | `064e270` | Implement authentication flow, initial UI, app restructuring |
| 2025-12-12 | Both | `37f2226` | Login Page UI & brand assets integration |
| 2025-12-13 | Both | `5a23b11` | Complete auth UI system & initialize wallet dashboard |
| 2025-12-16 | Both | `9f71377` | UI PIN Utility, SetPin, EnterPin, custom Numpad |
| 2025-12-19 | `dev-fe` | `8e48382` | Proxy fix CORS & Vercel deployment config (`9940aef`) |
| 2025-12-30 | `Swiffly` | `d2e1bf2` | Tune session cookies, fix token bug & cleanup |
| 2026-01-06 | `Swiffly` | `f57e01e` | Auth Guard, mandatory PIN, Currency Selector real-time conversion |
| 2026-01-27 | `Swiffly` | `73326c9` | Send & Receive flows, Address Book, Token Drawer, QR Scanner |
| 2026-01-28 | `Swiffly` | `cd7ea55` | Transaction History UI & query hooks |
| 2026-02-04 | `Swiffly` | `bba0832` | Wallet API integration with TanStack Query |
| 2026-02-12 | `Swiffly` | `40f61ad` | EVM Wallet RPC (`eth_sendTransaction`, `eth_sendToken`, `eth_estimateGas`) |
| 2026-02-16 | `Swiffly` | `76b9835` | Transaction Status page, hash parsing, explorer URL logic |
| 2026-02-27 | `Swiffly` | `b5d99fa` | Anti-waterfall portfolio merge, `staleTime` caching, **ReDoS security fix** |
| 2026-04-11 | `Swiffly` | `d003527` | Modular Dashboard (`BalanceCard`, `AssetList`, `DAppList`) & `RecentTransactions` |
| 2026-04-11 | `Swiffly` | `e23fe96` | Scaffold 12+ Settings pages & standardize UI primitives |
| 2026-04-15 | `Swiffly` | `d6228a0` | Backend explorer URLs, status normalization, mutation cache updates |
| 2026-04-16 | `Swiffly` | `119b9a2` | Animated transitions for network selection & address display in Receive page |
| 2026-04-16 | `Swiffly` | `f87fb19` | Enforce mandatory TOTP setup for transactions (remove bypass) |
| 2026-04-18 | `Swiffly` | `1234e74` | Standardize transaction types with enum & PIN modal stability |
| 2026-04-23 | `Swiffly` | `536cc8a` | Network filtering on AssetList, Transaction WebSocket hooks, Zustand UserSettingsStore |

</details>
