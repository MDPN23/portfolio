---
order: 9
title: "Accellabs ERP"
subtitle: "Multi-module enterprise web application unifying finance, inventory, HR, and POS with AES-256 protection on sensitive records."
category: "Full-Stack Web App"
filterGroup: "Full-Stack & Web3"
role: "Full-Stack & Security Engineer"
timeline: "Enterprise Web Platform"
highlight: "ISO/IEC 27001 Ready"
summary: "Multi-module Next.js and PostgreSQL ERP bringing finance, inventory, HR, and POS into one type-safe codebase with AES-256 encryption for sensitive operational records."
tags:
  - Next.js
  - TypeScript
  - PostgreSQL
  - AES-256
hasFullCaseStudy: false
metrics:
  - label: "Core Modules"
    value: "Finance · Inv · HR · POS"
  - label: "Data Protection"
    value: "AES-256 Encrypted"
  - label: "Security Alignment"
    value: "ISO/IEC 27001 Ready"
links:
  - label: "Live"
    href: "https://erp-dummy.vercel.app/"
gallery: []
---

## 1. Why I Built It

Growing businesses often outgrow spreadsheets long before they are ready to adopt heavy legacy ERPs. Finance lives in one file, inventory in another, and POS transactions have to be reconciled manually at the end of every week. I built **Accellabs ERP** to bring **Finance, Inventory, HR, and Point of Sale (POS)** into a single Next.js and PostgreSQL application with clear data boundaries.

## 2. Engineering & Security Decisions

- **Strict Type Safety Across Modules:** Shared TypeScript schemas keep database queries, API handlers, and frontend state aligned so changes in inventory or POS totals propagate cleanly into financial ledgers.
- **Field-Level AES-256 Protection:** Sensitive payroll and financial fields are encrypted with **AES-256**, structured around **ISO/IEC 27001** access control principles.
- **Unified Reporting:** Consolidating all four modules under one relational schema removes manual spreadsheet reconciliation and gives managers an accurate operational view in real time.
