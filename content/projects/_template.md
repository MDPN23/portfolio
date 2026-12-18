---
# Copy this file to content/projects/<your-slug>.md (files starting with "_" are ignored).
# Next.js will automatically generate /projects/<your-slug> and list it on / and /projects.

order: 99
title: "Your Project Title"
subtitle: "One-line architectural or business value proposition."
category: "Short Category Label"
# Must be one of:
# - "Full-Stack & Web3"
# - "Security & Zero Trust"
# - "AI & Engineering Tools"
filterGroup: "Full-Stack & Web3"
role: "Full-Stack & Security Engineer"
timeline: "2026"
highlight: "Key Metric / Badge"
summary: "Concise 1-2 sentence summary shown on portfolio cards."
tags:
  - TypeScript
  - Next.js
hasFullCaseStudy: true
metrics:
  - label: "Metric Label 1"
    value: "100%"
  - label: "Metric Label 2"
    value: "< 5 ms"
links:
  - label: "Live" # "Live" | "GitHub" | "PoC" | "Repo"
    name: "Open Live Project"
    href: "https://example.com"
  - label: "GitHub"
    href: "https://github.com/MDPN23/your-repo"

# Visual Proof & Screenshots (optional):
# Leave as [] to cleanly hide the Proof Gallery until screenshots are ready.
# To add images:
#   1. Drop images into public/images/case-studies/<your-slug>/
#   2. Add entries below:
gallery: []
# gallery:
#   - src: "/images/case-studies/your-slug/01-dashboard.png"
#     alt: "Main dashboard interface"
#     caption: "Production admin dashboard showing real-time status and audit logs."
#     tag: "Live UI"
---

## 1. Context & Goal

Write your case study in natural, first-person engineering prose. Avoid horizontal `---` dividers in the body; section headings (`##`) already provide clean visual separation.

## 2. Architecture

Fenced `mermaid` blocks automatically render as interactive, zoomable diagrams with fullscreen inspection:

```mermaid
flowchart LR
    A["Client"] --> B["API Gateway"]
    B --> C["Service"]
```

## 3. Outcomes & Lessons Learned

Summarize concrete technical results and trade-offs.
