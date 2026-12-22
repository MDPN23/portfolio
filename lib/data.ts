export interface CapabilityItem {
  index: string;
  title: string;
  description: string;
  proof: string;
  proofHref: string;
  tag: string;
}

export interface StackGroup {
  title: string;
  items: string[];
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
  { label: "Capabilities", href: "/#capabilities" },
  { label: "Case Studies", href: "/projects" },
  { label: "Research", href: "/#research" },
  { label: "Contact", href: "/#contact" },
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
    proofHref: "/projects",
    tag: "Architecture",
  },
  {
    index: "02",
    title: "Adversarial Analysis",
    description:
      "Auditing smart contracts and web applications for accounting desyncs, MEV vectors, replay flaws, and OWASP Top 10 vulnerabilities with reproducible PoCs.",
    proof: "KiloLend Security PR · MSc Bridge Research",
    proofHref: "/projects",
    tag: "Audit & PoC",
  },
  {
    index: "03",
    title: "Full-Stack Execution",
    description:
      "Shipping fast, maintainable production systems end-to-end with Next.js, TypeScript, and PostgreSQL — strict schema validation and clean, reliable UX.",
    proof: "Accellabs ERP · Tirta Siaga GIS · NVM Run",
    proofHref: "/projects",
    tag: "Systems",
  },
];

export const engineeringStackGroups: StackGroup[] = [
  {
    title: "Back-End",
    items: [
      "Node.js",
      "TypeScript",
      "Express/Next.js API",
      "GraphQL (Apollo Federation v2, DataLoader)",
      "gRPC",
      "WebSockets",
      "NextAuth v5",
      "Zod",
    ],
  },
  {
    title: "Front-End",
    items: [
      "React",
      "Next.js (App Router)",
      "Tailwind CSS",
      "TanStack Query",
      "Framer Motion",
    ],
  },
  {
    title: "Database & Storage",
    items: [
      "PostgreSQL",
      "Prisma",
      "Supabase",
      "Redis",
      "Cloudflare R2 / AWS S3 (Presigned URLs)",
    ],
  },
  {
    title: "Infra & Security",
    items: [
      "Docker",
      "Caddy",
      "PM2",
      "Cloudflare",
      "Keycloak",
      "Open Policy Agent (OPA)",
      "Linux",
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
