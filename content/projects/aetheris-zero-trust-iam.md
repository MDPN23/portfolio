---
order: 1
title: "Aetheris: Zero Trust IAM & mTLS gRPC Gateway"
subtitle: "How I built and evolved a Zero Trust microservices security stack across three repositories, moving from an Envoy mTLS gRPC gateway to a multi-tenant IDaaS platform and a 5-minute interactive MVP."
category: "Zero Trust IAM"
filterGroup: "Security & Zero Trust"
role: "Security Architect & Full-Stack Engineer"
timeline: "3-Stage Architecture"
highlight: "3 Repos · <3ms Overhead"
summary: "Three-stage Zero Trust microservices security architecture progressing from Envoy mTLS transport isolation to multi-tenant Keycloak, Ory Oathkeeper, and OPA Rego enforcement with Redis revocation, CARA risk-based Step-Up MFA, and a 5-minute interactive visualizer."
tags:
  - Zero Trust
  - Envoy & mTLS
  - Keycloak
  - Ory Oathkeeper
  - OPA Rego
  - Kubernetes
hasFullCaseStudy: true
metrics:
  - label: "Proxy Latency Overhead"
    value: "< 3 ms"
  - label: "Automated Security Tests"
    value: "8 / 8 Passed"
  - label: "Progressive Repositories"
    value: "3 Stages"
  - label: "Revocation Cache TTL"
    value: "10s Fail-Closed"
links:
  - label: "GitHub"
    name: "aetheris-iam"
    href: "https://github.com/MDPN23/aetheris-iam"
  - label: "Repo"
    name: "secure-grpc-gateway"
    href: "https://github.com/MDPN23/secure-grpc-gateway"
  - label: "Repo"
    name: "aetheris-mvp"
    href: "https://github.com/MDPN23/aeetheris-mvp"
gallery: []
---

## Overview

Aetheris started as a focused experiment in transport-layer isolation and grew into a three-stage Zero Trust security architecture across three repositories: **[`secure-grpc-gateway`](https://github.com/MDPN23/secure-grpc-gateway)**, **[`aetheris-iam`](https://github.com/MDPN23/aetheris-iam)**, and **[`aetheris-mvp`](https://github.com/MDPN23/aeetheris-mvp)**.

I began at Layer 4 and Layer 7 with **Mutual TLS (mTLS)** and **Envoy Proxy** to lock down gRPC traffic. From there, I expanded the design into a multi-tenant **Zero Trust IAM** platform with Policy-as-Code, real-time session revocation, and risk-based Step-Up MFA. Finally, I distilled the core pipeline into a 5-minute developer MVP paired with an interactive 5-stage visualizer so engineers and stakeholders could inspect every decision hop live.

| Stage | Repository | Core Focus |
| :--- | :--- | :--- |
| **Stage 1** | [github.com/MDPN23/secure-grpc-gateway](https://github.com/MDPN23/secure-grpc-gateway) | Transport-Layer Zero Trust (Envoy Proxy + mTLS X.509 + Isolated gRPC Banking Service) |
| **Stage 2** | [github.com/MDPN23/aetheris-iam](https://github.com/MDPN23/aetheris-iam) | Full-Stack Multi-Tenant Zero Trust IAM (Keycloak, Oathkeeper, OPA, Redis, CARA, Kubernetes) |
| **Stage 3** | [github.com/MDPN23/aeetheris-mvp](https://github.com/MDPN23/aeetheris-mvp) | 5-Minute Lightweight Zero Trust PoC & Interactive Next.js + Bun Flow Visualizer |

## 1. Why I Built This Architecture

### 1.1 The Limits of Perimeter-Only Security
In monolithic systems, guarding the outer perimeter with a firewall used to cover most operational risk. Once an application is split into microservices, that model breaks down. If a single credential leaks or one internal container is compromised, implicit trust inside the private network lets an attacker move laterally across East-West traffic.

Several operational and regulatory realities shaped my design constraints:
* **Long breach dwell times:** According to the *IBM Cost of a Data Breach Report (2024)*, breaches involving stolen credentials take an average of **292 days** to identify and contain.
* **High financial exposure:** The average data breach costs **$4.88M globally** and **$3.23M in ASEAN**, with **68% involving the human element** (*Verizon DBIR*).
* **Regional compliance requirements:** In Indonesia, **UU PDP** carries administrative fines up to **2% of annual revenue**, while financial institutions operate under **POJK 11/2022** and **ISO 27001** access governance rules.

### 1.2 Engineering Trade-Offs I Wanted to Solve
Mid-sized fintech, SaaS, and e-commerce teams usually run into three recurring problems:
1. **Duplicated auth logic:** Backend engineers hand-code JWT checks and RBAC rules inside every service. Updating an access policy means touching multiple repos and redeploying.
2. **Stateless tokens that cannot be revoked:** Offline-verified JWTs remain valid until `exp` passes, even after a user logs out or reports a compromised session.
3. **Build-vs-Buy friction:** Building a custom IAM stack from scratch takes 4 to 6 months of senior engineering time, while USD-priced global IDaaS vendors often raise data residency concerns for regulated local workloads.

### 1.3 Why Three Progressive Stages?
Instead of building an over-scoped IAM platform on day one, I iterated in three stages. The concrete gap exposed at the end of each stage became the exact design requirement for the next.

```mermaid
flowchart LR
    A["Stage 1: secure-grpc-gateway<br/>(Transport-Layer Zero Trust)<br/>Envoy + mTLS + gRPC"] -->|"Gap: Authenticates machines only;<br/>no User Identity, Granular RBAC,<br/>Revocation, or Risk Scoring"| B["Stage 2: aetheris-iam<br/>(Full-Stack Zero Trust IDaaS)<br/>Keycloak + Oathkeeper + OPA +<br/>Redis + CARA + K8s"]
    B -->|"Gap: High operational overhead<br/>for quick 5-minute developer<br/>onboarding & live PoC demos"| C["Stage 3: aetheris-mvp<br/>(5-Minute Zero Trust PoC)<br/>Single-Tenant Stack +<br/>Next.js Flow Visualizer"]
```

| Dimension | Stage 1: `secure-grpc-gateway` | Stage 2: `aetheris-iam` | Stage 3: `aetheris-mvp` |
| :--- | :--- | :--- | :--- |
| **Primary Objective** | Network isolation & machine-to-machine identity verification | Full multi-tenant Zero Trust IAM platform, adaptive & K8s-ready | Developer-friendly PoC proving zero-code protection & pipeline visibility |
| **Security Layers** | L4 / L7 Transport (mTLS X.509) | Identity (OIDC JWT), AuthZ (OPA Rego), Risk (CARA), Real-Time Revocation | Identity (OIDC JWT), Static Least-Privilege RBAC (OPA Rego), Fail-Closed |
| **Gateway / Proxy** | Envoy Proxy (`:8080`) | Ory Oathkeeper IAP (`:4455`) + OPA Adapter (`:8182`) | Ory Oathkeeper IAP (`:4455`) + Next.js `/opa-shim` (`:8000`) |
| **Protected Target** | Node.js + TypeScript gRPC (`BankService`) | Python Microservices (`Service A` & `Service B`) | Zero-Auth `traefik/whoami` (proves upstream identity header injection) |
| **Orchestration** | Docker Compose | Docker Compose & Kubernetes (`k3d` manifests) | Docker Compose (single command, ready in < 60s) |
| **Verification & UX** | CLI Client (`ts-node`) & `curl` | `test-phases.sh`, `opa test`, Next.js Dashboard & `demo.html` | Next.js + Bun 5-Stage Visualizer (`Live` & `Simulated` modes) + 8 Automated Tests |

## 2. Stage 1: `secure-grpc-gateway` (Transport-Layer Foundation)

### 2.1 The Problem
In a core banking microservices setup, internal services talk over **gRPC (HTTP/2 + Protocol Buffers)** for low latency. Exposing the gRPC backend port (`:50051`) directly, or relying on one-way TLS, leaves the service open to unauthorized callers and network-level spoofing.

### 2.2 Implementation
Working under an **Assume Breach** posture, I placed the gRPC backend inside an isolated internal Docker network with zero host port exposure. Every external request has to terminate at **Envoy Proxy**, which requires a valid client X.509 certificate (**mTLS**) before forwarding any HTTP/2 frame upstream.

```mermaid
sequenceDiagram
    participant Client as Partner gRPC Client
    participant Envoy as Envoy Proxy (:8080)
    participant Bank as gRPC BankService (:50051 - Internal)

    Client->>Envoy: gRPC TransferFunds + client.crt (mTLS Handshake)
    Note over Envoy: Verify client.crt against Root CA (ca.crt)<br/>require_client_certificate: true
    alt Missing or Invalid Certificate
        Envoy--xClient: Connection Reset / TLS Handshake Rejected
    else Valid Client Certificate
        Envoy->>Bank: Forward HTTP/2 gRPC via Internal Docker Network
        Bank-->>Envoy: TransferResponse (TXN-XXXXXX)
        Envoy-->>Client: 200 OK (Encrypted mTLS Response)
    end
```

Key implementation details:
* **Local PKI Provisioning (OpenSSL):** `certs/generate.sh` bootstraps a local Root CA and signs X.509 key pairs for both server and client, with all `.crt` and `.key` files ignored in Git to enforce credential hygiene.
* **Strict mTLS in Envoy (`gateway/envoy.yaml`):**
  ```yaml
  transport_socket:
    name: envoy.transport_sockets.tls
    typed_config:
      "@type": type.googleapis.com/envoy.extensions.transport_sockets.tls.v3.DownstreamTlsContext
      require_client_certificate: true
      common_tls_context:
        tls_certificates:
        - certificate_chain: { filename: "/etc/ssl/certs/server.crt" }
          private_key: { filename: "/etc/ssl/certs/server.key" }
        validation_context:
          trusted_ca:
            filename: "/etc/ssl/certs/ca.crt"
  ```
* **Service Contract (`proto/bank.proto`):** Defines `BankService.TransferFunds(TransferRequest) returns (TransferResponse)`, implemented in Node.js and TypeScript.

### 2.3 What Worked and What Was Missing
Authenticated clients presenting `client.crt` invoke `TransferFunds` cleanly, while unauthenticated probes (`curl http://localhost:8080`) get dropped at the TLS handshake layer before ever touching application code.

However, Stage 1 also made the ceiling of mTLS clear. Certificates only prove **workload identity**. Production microservices also need end-user identity federation (OIDC/JWT), per-service and per-method authorization (RBAC/ABAC), instant session revocation, and adaptive risk checks for Step-Up MFA.

## 3. Stage 2: `aetheris-iam` (Multi-Tenant Zero Trust IAM)

### 3.1 Separating Control Plane and Data Plane
To address Stage 1's gaps while respecting **UU PDP data residency** and B2B multi-tenancy, I split `aetheris-iam` into two planes:
* **Data Plane (Client Infrastructure):** Ory Oathkeeper (Identity-Aware Proxy), OPA Adapter, OPA Policy Engine, and Redis Cache. Business payloads stay strictly inside the client's own network.
* **Control Plane (Management Layer):** Next.js Admin Portal, Express/Bun Policy Bundle Control Plane (`:8183`) with per-tenant PostgreSQL schema isolation, Keycloak Realm Management, and the CARA Risk Engine.

```mermaid
flowchart TB
    Client["Client / User"] -->|"1. Bearer OIDC JWT"| IAP["Ory Oathkeeper IAP (:4455)<br/>JWKS Verification & Routing"]
    IAP -->|"2. AuthZ Check"| Adapter["OPA Adapter (:8182)<br/>Orchestrator & Fail-Closed"]

    subgraph Verification ["4 Real-Time Verification Gates"]
        Adapter -->|"3a. Token Introspect<br/>(Cached 10s)"| Redis["Redis Cache"]
        Redis -.->|"Cache Miss"| KC["Keycloak IdP (:8080)<br/>/token/introspect"]
        Adapter -->|"3b. Risk Score"| CARA["CARA Risk Engine (:5002)<br/>Anomaly Scoring"]
        Adapter -->|"3c. Policy Eval"| OPA["Open Policy Agent (:8181)<br/>Rego (default allow := false)"]
    end

    IAP -->|"4a. Authorized +<br/>Mutated Headers"| SvcA["Microservice A (:5000)"]
    IAP -->|"4b. Authorized +<br/>Mutated Headers"| SvcB["Microservice B (:5001)"]
    CP["Control Plane (:8183)<br/>Multi-Tenant Policy Bundles"] -.->|"Signed Bundles"| OPA
```

### 3.2 Four Security Pillars

1. **OIDC Federation & Zero-Code Proxy (Keycloak + Ory Oathkeeper):**
   Keycloak issues RS256-signed OIDC JWTs. Ory Oathkeeper intercepts every inbound request, verifies signatures against Keycloak's JWKS endpoint, and removes auth boilerplate from downstream microservices.
2. **Policy-as-Code & Multi-Tenant Isolation (OPA Rego):**
   Authorization rules live in `policies/authz.rego` under a strict **Default-Deny** posture (`default allow := false`). Every decision checks four invariants: `token_valid`, `tenant_authorized` (matching `X-Tenant-Id` against the token's `iss` realm), `role_permitted` (a `service × HTTP method → required roles` matrix), and `mfa_satisfied`.
   ```rego
   default allow := false

   allow if {
       token_valid
       tenant_authorized
       role_permitted
       mfa_satisfied
   }

   is_high_risk if { risk_score >= 0.6 }
   mfa_satisfied if { not is_high_risk }
   mfa_satisfied if { is_high_risk; input.token_claims.acr == "mfa" }
   ```
   The Control Plane (`control-plane/index.ts`) rewrites policy packages into isolated tenant namespaces (`package tenants.<tenant_id>.aetheris.authz`) before bundling.
3. **Adaptive Risk-Based Step-Up MFA (CARA Risk Engine):**
   When CARA assigns a session an elevated risk score (`≥ 0.6`, such as anomalous geolocation or request bursts), OPA denies the request with `step_up_mfa_required` unless the JWT carries `acr: "mfa"`.
4. **Fail-Closed Session Revocation & Kubernetes (`k3d`):**
   To close the stateless JWT revocation gap, `opa_adapter.py` introspects tokens against Keycloak's `/token/introspect` endpoint and caches results in **Redis** (`SHA-256` token hash key, 10s TTL) to keep latency low. If an upstream dependency times out or fails, the adapter defaults to **fail-closed** (`False` / HTTP `403`). Every service is also packaged into Kubernetes manifests (`k8s/manifests/`) with rollout automation via `scripts/deploy-k8s.sh` on `k3d`.

### 3.3 STRIDE Threat Modeling & Verified Scenarios
I modeled the architecture against **STRIDE**:
* **Spoofing:** Blocked at the Oathkeeper edge via JWKS signature verification (`401 Unauthorized`).
* **Tampering:** Mitigated with cryptographically signed OPA policy bundles distributed from the Control Plane.
* **Repudiation:** Mitigated with centralized, append-only audit logs recording explicit `deny_reason` verdicts.
* **Information Disclosure:** Mitigated through mTLS encryption across East-West traffic.
* **Denial of Service:** Mitigated via Redis introspection caching and fail-closed degradation boundaries.
* **Elevation of Privilege:** Enforced through granular `service × method` RBAC matrices in OPA Rego.

In end-to-end attack-defense testing, three key scenarios were verified:
* **Active Token Hijacking:** Once a victim logs out, Keycloak marks the session inactive and the stolen JWT is blocked immediately (`403`) on the next request even before `exp` expires.
* **East-West Lateral Movement:** A `service-a-only` token reads Service A (`200`), but pivoting to Service B is rejected immediately (`403`).
* **Compromised Credentials:** Anomalous login signals push CARA's risk score to `0.85 (>= 0.6)`, enforcing a Step-Up MFA requirement (`acr: mfa`) that stops automated scripts.

## 4. Stage 3: `aetheris-mvp` (5-Minute Stack & Visualizer)

### 4.1 Why I Built a Lighter Stage
Stage 2 proved the enterprise architecture, but it also highlighted an adoption barrier. Spinning up Kubernetes, Redis, CARA, and a multi-tenant Control Plane is too heavy for an engineer or CTO who wants to test Zero Trust enforcement in five minutes. I also wanted a visual way to inspect each hop of a request and contrast a protected proxy path directly against an unprotected backend.

### 4.2 Streamlined Stack & `demo-app` (Next.js + Bun)
`aetheris-mvp` condenses the core stack into 5 containers launched with a single `docker compose up -d --build`:
1. **Keycloak (`:8080`)** + PostgreSQL, auto-importing the `aetheris` realm with 3 test personas (`admin-user`, `reader-user`, `service-a-only`).
2. **Ory Oathkeeper (`:4455`)** validating JWTs, querying the `remote_json` authorizer, and injecting verified identity headers (`X-Aetheris-Subject`, `X-Aetheris-Roles`).
3. **Open Policy Agent (`:8181`)** evaluating static least-privilege RBAC rules (`opa/authz.rego`, `default allow := false`).
4. **Zero-Auth Backend (`traefik/whoami`, `:5000`)** intentionally carrying zero auth code and exposed directly on `:5000` so reviewers can compare direct access against Oathkeeper-proxied access (`:4455`) with injected identity headers.
5. **MVP Visualizer & OPA Shim (`demo-app`, `:8000`)**, rebuilt from Flask into **Next.js (App Router) + TypeScript + Tailwind CSS + Bun** (`oven/bun:1-alpine`), serving two roles:
   * **`POST /opa-shim`:** Bridges Oathkeeper's `remote_json` contract to OPA with a `2000ms` timeout and strict **fail-closed (`503 Service Unavailable`)** handling when OPA is unreachable or when the *Simulate OPA Outage* toggle is enabled.
   * **5-Stage Pipeline Visualizer:** Supports both **`Live Docker Stack`** mode (real inter-container traffic) and **`Simulated Offline`** mode (deterministic TypeScript mirror of Oathkeeper and Rego), complete with a *Decoded JWT Inspector*, *OPA Payload & Verdict viewer*, *Reproduce via curl* generator, and an **8-case Automated Verification Suite (`TC-01` – `TC-08`)**.

```mermaid
flowchart LR
    U["1. Client / Visualizer"] -->|"OIDC Token"| KC["2. Keycloak (:8080)"]
    U -->|"HTTP Request + JWT"| OK["3. Oathkeeper (:4455)<br/>JWKS Verify + Header Mutator"]
    OK -->|"remote_json"| SHIM["4. /opa-shim (:8000)<br/>+ OPA Engine (:8181)"]
    SHIM -->|"200 Allow / 403 Deny /<br/>503 Fail-Closed"| OK
    OK -->|"X-Aetheris-Subject &<br/>X-Aetheris-Roles"| BE["5. traefik/whoami<br/>(Zero-Code Backend)"]
```

## 5. Verification & Test Results

Validation ran across unit policy tests (`opa test`), shell integration suites (`test-phases.sh`), and the automated visualizer suite (`TC-01` – `TC-08`) with a **100% pass rate**:

| Test ID | Scenario | Expected Outcome | Security Property Proven |
| :--- | :--- | :--- | :--- |
| **TC-01** | Anonymous request without token to `GET /api/service-a` | `401 Unauthorized` | Rejected at Oathkeeper edge; backend never touched |
| **TC-02** | `admin-user` `GET` & `DELETE` on Service A & B | `200 OK` | Full authorized access per RBAC matrix |
| **TC-03** | `service-a-only` accessing Service A vs Service B | `200 OK` (A) / `403 Forbidden` (B) | **Lateral movement blocked** across services |
| **TC-04** | `reader-user` `GET` vs `POST`/`DELETE` on Service A | `200 OK` (GET) / `403 Forbidden` (Write) | **Least-privilege RBAC** enforced per HTTP verb |
| **TC-05** | Anonymous request to public `GET /health` route | `200 OK` | Infrastructure health probe availability preserved |
| **TC-06** | Request with an *Expired JWT* (`exp` in the past) | `401` / `403` | Defense-in-depth across Oathkeeper & OPA Rego |
| **TC-07** | Inspect `whoami` response (via Proxy vs Direct `:5000`) | `X-Aetheris-Subject` & `X-Aetheris-Roles` present only via Proxy | **Zero-code identity propagation** verified |
| **TC-08** | Trigger *OPA Outage* (`simulateOpaOutage`) for `admin-user` | `503 Service Unavailable` / `403` | **Fail-closed resilience** verified; zero upstream leak |
| **Perf** | 100 concurrent requests through the proxy pipeline | **< 3 ms** latency overhead | Viable for low-latency East-West microservices traffic |

## 6. Key Engineering Lessons

1. **Keep Security Out of Application Code:** Moving authentication and authorization into an Identity-Aware Proxy (Envoy / Oathkeeper) and declarative Policy Engine (OPA) removes duplicated auth code and lets teams roll out policy changes without redeploying microservices.
2. **Pair Stateless JWT Speed with Stateful Revocation:** Purely stateless JWTs are fast, but dangerous once stolen. Putting a **10-second Redis cache** in front of **Keycloak Token Introspection** gives real-time revocation without sacrificing throughput.
3. **Fail-Closed Is Non-Negotiable:** Both `/opa-shim` and `opa_adapter.py` turn network timeouts or policy engine errors into HTTP `503`/`403`. Availability should never quietly degrade into an open bypass.
4. **Developer Experience Drives Adoption:** Packaging `aetheris-mvp` as a 5-minute Docker Compose stack with a live visualizer built far more confidence during reviews than static architecture diagrams alone.

## 7. Technology Stack & Roadmap

* **Gateway & Network Security:** Envoy Proxy (mTLS, HTTP/2, L4/L7 filtering), Ory Oathkeeper (IAP), OpenSSL (X.509 PKI)
* **Identity & Policy Engine:** Keycloak (OIDC/OAuth2, JWKS, Token Introspection), Open Policy Agent (OPA & Rego)
* **Backend & Control Plane:** Node.js, TypeScript, Bun, Express, Python (Flask), gRPC (Protocol Buffers), PostgreSQL, Redis
* **Frontend & Visualizer:** Next.js (App Router), React, Tailwind CSS
* **Infrastructure & DevOps:** Docker, Docker Compose, Kubernetes (`k3d`), Shell Automation (`bash`, `jq`, `curl`)

Next planned iterations include a **14-day Shadow Mode** for non-blocking policy onboarding, **eBPF runtime telemetry** feeding the CARA Risk Engine to trigger automatic Kubernetes `NetworkPolicy` quarantine on anomalous container syscalls, and **signed policy bundles paired with hash-chained audit logs** for UU PDP and POJK 11/2022 exports.
