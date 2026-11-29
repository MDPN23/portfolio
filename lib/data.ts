export type ProjectFilterGroup = "Full-Stack Systems" | "Security & PoC";

export interface ProjectActionLink {
  label: "PoC" | "GitHub" | "Live";
  href: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: string;
  filterGroup: ProjectFilterGroup;
  summary: string;
  tags: string[];
  highlight: string;
  links: ProjectActionLink[];
}

export interface CapabilityItem {
  index: string;
  title: string;
  description: string;
  proof: string;
  proofHref: string;
  tag: string;
}

export interface ResearchItem {
  index: string;
  title: string;
  status: "In Progress" | "Published";
  type: string;
  description: string;
  year: string;
  institution: string;
  award?: string;
  link?: string;
}

export const personalInfo = {
  monogram: "MDPN",
  name: "Muhammad Dzikri Pandu Nareswara",
  nickname: "Nares",
  role: "Full-Stack & Security Engineer",
  headline: "Full-Stack & Security Engineer.",
  valueProposition:
    "I engineer production TypeScript systems and test them adversarially — grounded in smart contract hardening, zero-knowledge architecture, and IEEE-awarded cryptographic research.",
  email: "mdpnnareswara@gmail.com",
  linkedin: "https://www.linkedin.com/in/muhammad-dzikri-pandu-nareswara/",
  github: "https://github.com/MDPN23",
  githubHandle: "MDPN23",
  resume: "/docs/resume.pdf",
};

export const navigationLinks = [
  { label: "Capabilities", href: "#capabilities" },
  { label: "PoC & Projects", href: "#projects" },
  { label: "Research", href: "#research" },
  { label: "Contact", href: "#contact" },
];

export const heroMetadata = [
  {
    number: "01",
    label: "Core Expertise",
    title: "Full-Stack & AppSec",
  },
  {
    number: "02",
    label: "Research Focus",
    title: "DeFi & Cryptography",
  },
  {
    number: "03",
    label: "Portfolio Focus",
    title: "Web Systems & Security PoCs",
  },
  {
    number: "04",
    label: "Academic Level",
    title: "MSc Cybersecurity · IEEE Award",
  },
];

export const coreCapabilities: CapabilityItem[] = [
  {
    index: "01",
    title: "Security Architecture",
    description:
      "Designing defense-in-depth web and data architectures with client-side AES-256 zero-knowledge encryption, least-privilege RBAC, and ISO/IEC 27001-aligned controls.",
    proof: "Secure Vault · IEEE AES-256 Paper",
    proofHref: "#projects",
    tag: "Architecture",
  },
  {
    index: "02",
    title: "Adversarial Analysis",
    description:
      "Auditing smart contracts and web applications for accounting desyncs, MEV vectors, replay flaws, and OWASP Top 10 vulnerabilities with reproducible PoCs.",
    proof: "KiloVault Security PR · MSc Bridge Research",
    proofHref: "#projects",
    tag: "Audit & PoC",
  },
  {
    index: "03",
    title: "Full-Stack Execution",
    description:
      "Shipping fast, maintainable production systems end-to-end with Next.js, TypeScript, and PostgreSQL — strict schema validation and clean, reliable UX.",
    proof: "Accellabs ERP · Tirta Siaga GIS · NVM Run",
    proofHref: "#projects",
    tag: "Systems",
  },
];

export const skillGroups = {
  engineering: [
    "TypeScript",
    "Next.js",
    "React",
    "Node.js",
    "Python",
    "PostgreSQL",
    "Solidity",
    "Tailwind CSS",
    "REST APIs",
    "Docker",
  ],
  security: [
    "OWASP Top 10",
    "Threat Modeling",
    "Smart Contract Auditing",
    "AES-256 Cryptography",
    "Zero-Knowledge Design",
    "Adversarial PoC Testing",
    "MEV & Replay Mitigation",
    "Access Control Hardening",
  ],
};

export const projects: ProjectItem[] = [
  {
    id: "kilo-land-vault",
    index: "01",
    title: "Kilo Land Vault Hardening",
    category: "DeFi Security & PoC",
    filterGroup: "Security & PoC",
    summary:
      "Hardened an AI-powered DeFi vault against withdrawal accounting desyncs and bot/MEV abuse. Implemented proportional withdrawal math, ERC-20 liquidity checks, cooldown rate-limiting, and NAV synchronization verified by PoC tests.",
    tags: ["Solidity", "DeFi", "Smart Contract Audit", "MEV Mitigation"],
    highlight: "Merged PR #8",
    links: [
      {
        label: "PoC",
        href: "https://github.com/tamago-labs/kilolend-xyz/pull/8",
      },
      {
        label: "GitHub",
        href: "https://github.com/tamago-labs/kilolend-xyz/pull/8",
      },
    ],
  },
  {
    id: "secure-vault",
    index: "02",
    title: "Secure Vault",
    category: "Cryptography PoC",
    filterGroup: "Security & PoC",
    summary:
      "Zero-knowledge credential vault where all AES-256 encryption and key derivation execute strictly client-side via Web Crypto. Eliminates server-side plaintext exposure even under full backend compromise.",
    tags: ["TypeScript", "Zero-Knowledge", "AES-256", "Web Crypto"],
    highlight: "Zero-Knowledge",
    links: [
      {
        label: "Live",
        href: "https://securevault-mdpn.vercel.app/",
      },
      {
        label: "GitHub",
        href: "https://github.com/MDPN23",
      },
    ],
  },
  {
    id: "accellabs-erp",
    index: "03",
    title: "Accellabs ERP",
    category: "Full-Stack Web App",
    filterGroup: "Full-Stack Systems",
    summary:
      "Unified multi-module ERP consolidating finance, inventory, HR, and POS into a single type-safe Next.js & PostgreSQL platform, with AES-256 protection on sensitive records.",
    tags: ["Next.js", "TypeScript", "PostgreSQL", "AES-256"],
    highlight: "ISO/IEC 27001 Ready",
    links: [
      {
        label: "Live",
        href: "https://erp-dummy.vercel.app/",
      },
    ],
  },
  {
    id: "tirta-siaga-bantul",
    index: "04",
    title: "Tirta Siaga Bantul",
    category: "Geospatial Web App",
    filterGroup: "Full-Stack Systems",
    summary:
      "Interactive GIS platform mapping and monitoring water springs across Bantul Regency, pairing Leaflet spatial visualization with regional environmental distribution analytics.",
    tags: ["React", "TypeScript", "Leaflet", "GIS"],
    highlight: "Spatial GIS",
    links: [
      {
        label: "Live",
        href: "https://tirtasiagabantul.vercel.app/",
      },
    ],
  },
  {
    id: "nvm-run",
    index: "05",
    title: "NVM Run Ticketing",
    category: "Event Platform",
    filterGroup: "Full-Stack Systems",
    summary:
      "End-to-end registration and digital ticketing platform for the NVM RUN half-marathon — handling race category selection, participant verification, and automated ticket issuance.",
    tags: ["Next.js", "TypeScript", "Ticketing", "Full-Stack"],
    highlight: "Production",
    links: [
      {
        label: "Live",
        href: "https://nvm-ticketing.vercel.app/",
      },
    ],
  },
  {
    id: "caritaalam-web",
    index: "06",
    title: "Caritaalam Web Platform",
    category: "Web Architecture",
    filterGroup: "Full-Stack Systems",
    summary:
      "Re-engineered web platform built with React and TypeScript, focusing on clean semantic document structure, fast Core Web Vitals, and structured SEO discoverability.",
    tags: ["React", "TypeScript", "SEO", "Performance"],
    highlight: "Web Performance",
    links: [
      {
        label: "Live",
        href: "https://www.caritaalam.com/",
      },
    ],
  },
];

export const research: ResearchItem[] = [
  {
    index: "01",
    title: "Mitigating Double Spending & Replay Attacks in DeFi Bridges",
    status: "In Progress",
    type: "MSc Thesis",
    description:
      "Investigating cross-chain message verification and cryptographic state proofs to prevent double-spending and replay exploits across decentralized liquidity bridges.",
    year: "2025 — Present",
    institution: "Telkom University",
  },
  {
    index: "02",
    title: "Secure Implementation of Population Data Encryption Using AES-256",
    status: "Published",
    type: "IEEE Conference Paper",
    description:
      "Designed and benchmarked a high-throughput AES-256 encryption pipeline for sensitive population datasets, preserving cryptographic integrity without degrading production query latency.",
    year: "2024",
    institution: "IEEE SCOReD",
    award: "IEEE Best Paper Award",
  },
];
