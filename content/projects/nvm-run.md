---
order: 11
title: "NVM Run Ticketing"
subtitle: "Online registration and automated digital ticketing web application built for the NVM RUN half-marathon."
category: "Event Platform"
filterGroup: "Full-Stack & Web3"
role: "Full-Stack Engineer"
timeline: "Production Event System"
highlight: "Production"
summary: "End-to-end registration and digital ticketing platform for the NVM RUN half-marathon, handling race category selection, participant verification, and automated ticket issuance."
tags:
  - Next.js
  - TypeScript
  - Ticketing
  - Full-Stack
hasFullCaseStudy: false
metrics:
  - label: "Deployment"
    value: "Production Event"
  - label: "Core Flow"
    value: "Reg → Verify → Ticket"
  - label: "Architecture"
    value: "Next.js + TypeScript"
links:
  - label: "Live"
    href: "https://nvm-ticketing.vercel.app/"
gallery: []
---

## 1. Project Context

Running events deal with high bursts of participant registrations across multiple race categories, followed by strict check-in deadlines on race day. I built **NVM Run Ticketing** to handle the full registration workflow for the **NVM RUN** half-marathon without relying on manual form exports and email follow-ups.

## 2. Implementation Notes

- **Guided Registration Flow:** Handles race category selection, participant input validation, and clear error states in Next.js and TypeScript.
- **Automated Ticket Issuance:** Generates verifiable digital tickets immediately after verification, cutting down manual verification queues during race-pack collection.
