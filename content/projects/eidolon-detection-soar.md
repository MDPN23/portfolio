---
order: 2
title: "Eidolon: Detection-as-Code & Guardrailed SOAR Engine"
subtitle: "Building an offline-first security detection, telemetry coverage monitoring, and guardrailed SOAR engine for modern APIs, AI runtimes, and regulated sectors."
category: "Detection Engineering & SOAR"
filterGroup: "Security & Zero Trust"
role: "Security Engineer / Solo Builder"
timeline: "Open Source · MIT"
highlight: "14,355 events/sec"
summary: "Offline-first security detection and guardrailed SOAR engine running on in-memory DuckDB and Pydantic v2 YAML rules, with telemetry drift monitoring, clinical/fintech containment safeguards, and a SHA-256 hash-chained audit trail."
tags:
  - Python 3.12+
  - DuckDB
  - Pydantic v2
  - Detection-as-Code
  - SOAR
  - MITRE ATT&CK
hasFullCaseStudy: true
metrics:
  - label: "CI Precision & Recall"
    value: "100% / 100%"
  - label: "End-to-End Throughput"
    value: "14,355 ev/s"
  - label: "Declarative YAML Rules"
    value: "11 Rules · 4 Verticals"
  - label: "False Positive Rate"
    value: "0.000000"
links:
  - label: "GitHub"
    name: "Eidolon Repo"
    href: "https://github.com/MDPN23/Eidolon"
gallery: []
---

## Overview

I built **Eidolon** as an offline-first security detection and guardrailed SOAR engine targeting **Web APIs**, **Linux infrastructure**, **LLM and autonomous agent runtimes**, and regulated sectors (**Fintech**, **Healthcare**, and **Government**). The entire core pipeline runs deterministically on a local machine with zero external databases and no mandatory third-party API keys.

## 1. Problems I Wanted to Fix

Working around SIEM and SOAR tooling, I kept seeing the same four failure modes across both legacy platforms and newer AI-heavy security products:

1. **Silent Blindness from Telemetry Drift:** A small upstream logging change, such as a microservice dropping `user_id` or `jti` after a deploy, quietly breaks detection rules without alerting anyone.
2. **LLMs Inside the Critical Path:** Putting generative AI directly in charge of detection or containment introduces hallucinations, unpredictable latency, API spend, and complete failure in air-gapped environments.
3. **Operational Friendly Fire in Automated SOAR:** Auto-remediation without business context causes self-inflicted outages, from blocking internal infrastructure IPs and halting financial clearing rails (*BI-FAST/RTGS*) to killing active sessions in hospital **ICU/ER** units.
4. **Ad-Hoc Detection Rules:** Too many SIEM rules are still edited by hand in web UIs without version control, CI regression testing, or measurable Precision and Recall gates before rollout.

## 2. Design Principle: Deterministic Core, Optional AI Enrichment

Eidolon separates deterministic security enforcement from optional LLM assistance:

- **100% Deterministic Core:** Elastic Common Schema (ECS) log normalization, telemetry completeness auditing, contextual enrichment, DuckDB in-memory time-bucket SQL correlation, and guardrailed SOAR containment all execute locally with reproducible results.
- **Detection-as-Code (DaC):** Detection logic lives in version-controlled YAML validated by Pydantic v2 and mapped to **MITRE ATT&CK**, **OWASP Top 10 (API & LLM)**, and regulatory controls (**PCI-DSS**, **OJK POJK 11**, **HIPAA**, **UU-PDP**, **NIST SP 800-53**, **BSSN-SPBE**).
- **Operational-Aware SOAR Guardrails:** Every containment action passes through protected allowlists, Human-in-the-Loop (HITL) gates, per-run circuit breakers, and dry-run checks before being written to a **SHA-256 hash-chained audit log**.
- **Isolated AI Enrichment:** Optional LLM triage (`--with-ai`) sits strictly at the tail of the pipeline after alerts are already validated, producing structured incident briefs with automatic fallback to deterministic templates if the API fails.

## 3. Architecture & Data Flow

```mermaid
flowchart LR
    A["Raw Telemetry<br/>HTTP JSON · Linux Syslog · AI Gateway"] --> B["Multi-Source Parsers<br/>ECS NormalizedEvent"]
    B --> C{"Coverage Monitor<br/>≥95% completeness"}
    C -- "<95% field drift" --> C1["CoverageGap Warnings"]
    B --> D["Context Enricher<br/>Asset Tier · IOC · WIB Off-Hours<br/>PCI / HIPAA / BSSN Tags"]
    D --> E["DuckDB Correlator<br/>11 YAML Rules → time_bucket SQL"]
    E --> F["Validated Alerts"]
    F --> G["Triage Summarizer<br/>Deterministic / Optional --with-ai"]
    F --> H{"Guardrailed SOAR"}
    H -- "Protected IP / Core Clearing" --> H1["blocked_by_safeguard"]
    H -- "Healthcare ICU/ER or HITL" --> H2["pending_approval"]
    H -- "Limit > max_actions" --> H3["circuit_breaker_tripped"]
    H -- "Allowed / Dry-Run" --> H4["executed / dry_run"]
    H1 & H2 & H3 & H4 --> I["SHA-256 Hash-Chained<br/>audit.jsonl"]
```

## 4. Engineering Deep Dive

### A. In-Memory DuckDB Correlation Engine
Rather than requiring a heavy distributed cluster, Eidolon loads normalized events into **in-memory DuckDB** using columnar batch ingestion (`UNNEST`) and compiles declarative YAML rules into `time_bucket(INTERVAL '<N> minutes', ts)` SQL queries.

To prevent **SQL injection** from malformed or untrusted YAML rules, every column identifier and aggregation expression (`count(*)`, `count_distinct(...)`, `sum(...)`) is checked against a strict Pydantic allowlist, while all filter and threshold values are bound as parameterized SQL arguments.

### B. Telemetry Coverage Monitor
Before any correlation runs, `CoverageMonitor` checks required field completeness per ECS dataset (`http.access`, `system.auth`, `ai.gateway`), including conditional fields such as requiring `tool_risk_tier` whenever `event_action == "tool_call"`. If any required field drops below **95% completeness**, Eidolon immediately emits a `CoverageGap` warning.

### C. Sector-Specific SOAR Safeguards
The `SafeguardPolicy` module enforces domain-specific safety rules so automated containment never takes down critical operations:

| Guardrail Mechanism | Trigger Condition | Decision / Operational Outcome |
| :--- | :--- | :--- |
| **Protected Allowlist** | Loopback/RFC1918 (`127.0.0.0/8`, `10.0.0.0/8`), `admin`/`root`/`system` principals, and core clearing rails (`core_clearing`, `bi_fast_clearing`, `rtgs_core`) | `blocked_by_safeguard` (never auto-contained) |
| **Clinical-Safety Override** | `sector == "healthcare"` and `department_or_unit == "icu_er"` | `pending_approval` (downgraded to human review to protect clinical care) |
| **Fintech Settlement Circuit Breaker** | Rule `FIN-VEL-001` (outbound transfers ≥ IDR 500M / 5m) | Isolates the offending client's outbound settlement queue while keeping core clearing allowlisted |
| **Government Portal Write-Lock** | Rule `GOV-INFRA-001` (CMS webshell upload precursor) | Revokes the compromised admin session and locks write paths while keeping public read-only endpoints online |
| **Per-Run Circuit Breaker** | Automated actions exceed `--max-actions` (default `10`) | `circuit_breaker_tripped` (halts runaway automation) |

### D. Tamper-Evident Audit Chain (SHA-256)
Every SOAR verdict, whether executed, blocked by a safeguard, or queued for approval, is appended to `audit.jsonl` with a cryptographic hash chain:

```text
record_hash = SHA-256(timestamp | alert_id | rule_id | target | action | status | reason | prev_hash)
```

Running `eidolon verify-audit` verifies the entire chain from the `GENESIS` anchor to the latest entry, making post-incident log tampering immediately detectable.

## 5. Detection Catalog & Compliance Coverage (11 Rules / 4 Verticals)

Eidolon ships with **11 YAML detection rules**, each paired with an Incident Response Runbook:

- **Core (AppSec, Infrastructure & AI Runtime):**
  - `API-AUTH-001`: BOLA / Object ID Enumeration (`T1087`, `OWASP API1:2023`)
  - `API-AUTH-002`: JWT Session Anomaly / Token Replay (`T1550.001`, `OWASP API2:2023`)
  - `INFRA-SSH-001`: SSH Brute Force Followed by Success (`T1110`, `OWASP A07:2021`)
  - `AI-AGENT-002`: Autonomous Agent Excessive High-Risk Tool Calls (`T1059`, `OWASP LLM06:2025`, *HITL*)
  - `AI-LLM-003`: LLM Denial of Wallet / Token Drain (`T1499`, `OWASP LLM10:2025`)
- **Fintech (`PCI-DSS 10.2`, `OJK-POJK11`):**
  - `FIN-VEL-001`: Outbound Transfer Velocity Drain (≥ IDR 500M / 5m)
  - `FIN-TPRM-002`: Third-Party Vendor Webhook Replay (*HITL*)
- **Healthcare (`HIPAA`, `UU-PDP`):**
  - `HLTH-PHI-001`: Bulk PHI / EHR Enumeration (≥ 25 MRNs / 5m, *ER/ICU → HITL*)
  - `HLTH-PRIV-002`: Off-Hours Bulk Clinical Export (WIB 20:00–07:00, *HITL*)
- **Government (`NIST SP 800-53`, `BSSN-SPBE`, `UU-PDP`):**
  - `GOV-PII-002`: Citizen NIK Bulk Lookup (≥ 30 NIKs / 3m)
  - `GOV-INFRA-001`: CMS Webshell Upload Precursor (`T1505.003`)

## 6. Purple-Team Validation & Benchmarks

To test detection quality continuously, I built a multi-sector **Attack Simulator** (generating benign traffic plus 11 ground-truth attack campaigns), an **18-test Pytest suite**, an offline AI triage harness (`eval_ai_triage.py`), and a **CI Validation Gate** (`eidolon validate`).

### CI Validation Gate (`eidolon validate` — 5,000 Events)
| Metric | Result |
| :--- | :--- |
| **True Positives / False Positives / False Negatives** | `11` / `0` / `0` |
| **Alert Precision** | **`1.0000` (100%)** |
| **Recall** | **`1.0000` (100%)** |
| **False Positive Rate (FPR)** | **`0.000000`** |
| **MTTD (Correlation Latency)** | **`532.78 ms`** |

### Large-Scale Benchmark (`eidolon benchmark --events 100000`)
Measured locally on Python 3.13 with in-memory DuckDB (`seed=42`, 100,000 events across all 4 verticals, 11 YAML rules, **11 alerts fired**, **0 coverage gaps**, **0 false positives**):

| Pipeline Stage | Duration | Throughput |
| :--- | ---: | ---: |
| Parse & ECS Normalize | 2.455 s | 40,740 events/sec |
| Coverage Monitor | 0.258 s | 387,946 events/sec |
| Context Enrichment | 0.377 s | 265,077 events/sec |
| DuckDB Rule Evaluation (11 rules) | 3.876 s | 25,797 events/sec |
| **End-to-End Pipeline** | **6.966 s** | **14,355 events/sec** |

## 7. Architectural Trade-Offs

1. **In-Memory DuckDB vs. Distributed Streaming (Kafka/Flink):** Running DuckDB in micro-batches removes infrastructure overhead and delivers high throughput for CI detection gates and forensic replay. For multi-node live streaming at enterprise scale, this engine would sit downstream of a message broker.
2. **Tumbling `time_bucket` vs. Sliding Windows:** Fixed tumbling buckets guarantee deterministic deduplication and bounded memory. The trade-off is boundary-straddling evasion, which can be closed later with overlapping sliding windows.
3. **AI as Co-Pilot, Never Gatekeeper:** Keeping LLM enrichment outside detection and containment leaves the security control plane 100% auditable, resilient to API outages, and immune to model hallucinations.

## 8. Quickstart Demo

```bash
# 1. Generate 50,000 multi-source events (benign noise + 11 ground-truth attack campaigns)
eidolon simulate --events 50000 --seed 42 --sector all --out data/traffic.jsonl

# 2. Run the full pipeline in dry-run mode and emit a hash-chained audit trail
eidolon run --input data/traffic.jsonl --dry-run --audit-out data/audit.jsonl

# 3. Verify cryptographic SHA-256 hash-chain integrity
eidolon verify-audit --audit-log data/audit.jsonl
```
