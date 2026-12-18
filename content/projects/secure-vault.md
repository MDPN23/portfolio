---
order: 8
title: "Secure Vault"
subtitle: "Zero-knowledge credential vault where AES-256 encryption and key derivation run strictly inside the browser via the Web Crypto API."
category: "Cryptography PoC"
filterGroup: "Security & Zero Trust"
role: "Security & Full-Stack Engineer"
timeline: "Applied Cryptography PoC"
highlight: "Zero-Knowledge"
summary: "Client-side zero-knowledge credential vault built with the Web Crypto API and AES-256 so plaintext secrets never leave the browser, even under full backend compromise."
tags:
  - TypeScript
  - Zero-Knowledge
  - AES-256
  - Web Crypto
hasFullCaseStudy: false
metrics:
  - label: "Cipher Standard"
    value: "AES-256 Client-Side"
  - label: "Server Plaintext"
    value: "Zero Exposure"
  - label: "Crypto Primitive"
    value: "Web Crypto API"
links:
  - label: "Live"
    href: "https://securevault-mdpn.vercel.app/"
  - label: "GitHub"
    href: "https://github.com/MDPN23"
gallery: []
---

## 1. Threat Model

Most web-based credential managers decrypt or re-encrypt secrets on the application server. Under that model, a compromised database, leaked service key, or misconfigured logging pipeline exposes stored credentials immediately. I built **Secure Vault** as a practical proof of concept around a stricter assumption: treat the server and storage layer as untrusted from the start.

## 2. Cryptographic Design

Drawing from my IEEE-awarded research on AES-256 encryption pipelines, I moved the entire cryptographic boundary into the client runtime:

- **Browser-Only Key Derivation:** The user's master secret never leaves the device. Encryption keys are derived locally using native **Web Crypto API** primitives.
- **Client-Side AES-256 Encryption:** Every credential record is encrypted before the request is sent, so the backend only stores opaque ciphertext and non-sensitive metadata.
- **Breach Containment:** Even if an attacker dumps the entire backend database, the exfiltrated records remain unreadable without the user's local master key.
