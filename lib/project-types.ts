export const PROJECT_FILTER_GROUPS = [
  "Full-Stack & Web3",
  "Security & Zero Trust",
  "AI & Engineering Tools",
] as const;

export type ProjectFilterGroup = (typeof PROJECT_FILTER_GROUPS)[number];

export type ProjectActionLabel = "PoC" | "GitHub" | "Live" | "Repo";

export interface ProjectActionLink {
  label: ProjectActionLabel;
  href: string;
  name?: string;
}

export interface CaseStudyMetric {
  label: string;
  value: string;
}

export interface CaseStudyMedia {
  src: string;
  alt: string;
  caption: string;
  tag?: string;
}

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface ProjectSummary {
  id: string;
  index: string;
  order: number;
  title: string;
  subtitle?: string;
  category: string;
  filterGroup: ProjectFilterGroup;
  role?: string;
  timeline?: string;
  summary: string;
  tags: string[];
  highlight: string;
  hasFullCaseStudy: boolean;
  privateRepo?: boolean;
  diagramCount: number;
  metrics: CaseStudyMetric[];
  gallery: CaseStudyMedia[];
  links: ProjectActionLink[];
}

export interface ProjectDetail extends ProjectSummary {
  content: string;
  toc: TocItem[];
}

/**
 * Deterministic heading slugifier shared by the server TOC extractor
 * and the client Markdown heading renderer.
 */
export function slugifyHeading(raw: string): string {
  return raw
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_~]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
