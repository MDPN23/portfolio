import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import {
  PROJECT_FILTER_GROUPS,
  slugifyHeading,
  type CaseStudyMedia,
  type CaseStudyMetric,
  type ProjectActionLabel,
  type ProjectActionLink,
  type ProjectDetail,
  type ProjectFilterGroup,
  type ProjectSummary,
  type TocItem,
} from "./project-types";

const PROJECTS_DIR = path.join(process.cwd(), "content", "projects");

const VALID_FILTER_GROUPS = new Set<string>(PROJECT_FILTER_GROUPS);
const VALID_LINK_LABELS = new Set<string>(["PoC", "GitHub", "Live", "Repo"]);

function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/")
  );
}

function stripLeadingH1(markdown: string): string {
  return markdown.replace(/^\s*#\s+[^\n]+\n+/, "").trimStart();
}

function countMermaidDiagrams(markdown: string): number {
  const matches = markdown.match(/```mermaid[\t ]*\r?\n/g);
  return matches ? matches.length : 0;
}

function extractToc(markdown: string): TocItem[] {
  const lines = markdown.split(/\r?\n/);
  const toc: TocItem[] = [];
  const usedIds = new Map<string, number>();
  let inCodeFence = false;

  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;

    const match = /^(#{2,3})\s+(.+)$/.exec(line.trim());
    if (!match) continue;

    const level = match[1].length as 2 | 3;
    const rawText = match[2]
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/[*_~]/g, "")
      .trim();

    const baseId = slugifyHeading(rawText);
    if (!baseId) continue;

    const count = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;

    toc.push({ id, text: rawText, level });
  }

  return toc;
}

function parseProjectFile(filename: string): ProjectDetail {
  const slug = filename.replace(/\.md$/, "");
  const fullPath = path.join(PROJECTS_DIR, filename);
  const raw = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(raw);

  const title = typeof data.title === "string" ? data.title.trim() : "";
  const category = typeof data.category === "string" ? data.category.trim() : "";
  const filterGroup =
    typeof data.filterGroup === "string" ? data.filterGroup.trim() : "";
  const summary = typeof data.summary === "string" ? data.summary.trim() : "";
  const highlight =
    typeof data.highlight === "string" ? data.highlight.trim() : "";

  if (!title || !category || !summary || !highlight) {
    throw new Error(
      `Invalid frontmatter in content/projects/${filename}: title, category, summary, and highlight are required.`
    );
  }

  if (!VALID_FILTER_GROUPS.has(filterGroup)) {
    throw new Error(
      `Invalid filterGroup "${filterGroup}" in content/projects/${filename}. Expected one of: ${PROJECT_FILTER_GROUPS.join(", ")}.`
    );
  }

  const order = typeof data.order === "number" ? data.order : 999;
  const tags: string[] = Array.isArray(data.tags)
    ? data.tags.map((t) => String(t).trim()).filter(Boolean)
    : [];

  const metrics: CaseStudyMetric[] = Array.isArray(data.metrics)
    ? data.metrics
        .filter(
          (m): m is { label: unknown; value: unknown } =>
            Boolean(m) && typeof m === "object"
        )
        .map((m) => ({
          label: String(m.label ?? "").trim(),
          value: String(m.value ?? "").trim(),
        }))
        .filter((m) => m.label && m.value)
    : [];

  const links: ProjectActionLink[] = Array.isArray(data.links)
    ? data.links
        .filter(
          (l): l is { label: unknown; href: unknown; name?: unknown } =>
            Boolean(l) && typeof l === "object"
        )
        .map((l) => {
          const label = String(l.label ?? "GitHub").trim();
          const href = String(l.href ?? "").trim();
          const name =
            typeof l.name === "string" && l.name.trim()
              ? l.name.trim()
              : undefined;
          return {
            label: (VALID_LINK_LABELS.has(label)
              ? label
              : "GitHub") as ProjectActionLabel,
            href,
            name,
          };
        })
        .filter((l) => l.href && isSafeUrl(l.href))
    : [];

  const gallery: CaseStudyMedia[] = Array.isArray(data.gallery)
    ? data.gallery
        .filter(
          (g): g is { src: unknown; alt: unknown; caption: unknown; tag?: unknown } =>
            Boolean(g) && typeof g === "object"
        )
        .map((g) => ({
          src: String(g.src ?? "").trim(),
          alt: String(g.alt ?? "").trim(),
          caption: String(g.caption ?? "").trim(),
          tag:
            typeof g.tag === "string" && g.tag.trim()
              ? g.tag.trim()
              : undefined,
        }))
        .filter((g) => g.src && g.src.startsWith("/") && g.alt)
    : [];

  const cleanContent = stripLeadingH1(content);
  const diagramCount = countMermaidDiagrams(cleanContent);
  const toc = extractToc(cleanContent);

  return {
    id: slug,
    index: "00",
    order,
    title,
    subtitle:
      typeof data.subtitle === "string" ? data.subtitle.trim() : undefined,
    category,
    filterGroup: filterGroup as ProjectFilterGroup,
    role: typeof data.role === "string" ? data.role.trim() : undefined,
    timeline:
      typeof data.timeline === "string" ? data.timeline.trim() : undefined,
    summary,
    tags,
    highlight,
    hasFullCaseStudy: Boolean(data.hasFullCaseStudy),
    privateRepo: Boolean(data.privateRepo),
    diagramCount,
    metrics,
    gallery,
    links,
    content: cleanContent,
    toc,
  };
}

function readAllProjectDetails(): ProjectDetail[] {
  if (!fs.existsSync(PROJECTS_DIR)) {
    return [];
  }

  const files = fs
    .readdirSync(PROJECTS_DIR)
    .filter(
      (file) =>
        file.endsWith(".md") &&
        !file.startsWith("_") &&
        file.toLowerCase() !== "readme.md"
    );

  const parsed = files.map(parseProjectFile);
  parsed.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));

  return parsed.map((item, idx) => ({
    ...item,
    index: String(idx + 1).padStart(2, "0"),
  }));
}

export function getAllProjects(): ProjectSummary[] {
  return readAllProjectDetails().map((detail) => ({
    id: detail.id,
    index: detail.index,
    order: detail.order,
    title: detail.title,
    subtitle: detail.subtitle,
    category: detail.category,
    filterGroup: detail.filterGroup,
    role: detail.role,
    timeline: detail.timeline,
    summary: detail.summary,
    tags: detail.tags,
    highlight: detail.highlight,
    hasFullCaseStudy: detail.hasFullCaseStudy,
    privateRepo: detail.privateRepo,
    diagramCount: detail.diagramCount,
    metrics: detail.metrics,
    gallery: detail.gallery,
    links: detail.links,
  }));
}

export function getProjectSlugs(): string[] {
  return readAllProjectDetails().map((p) => p.id);
}

export function getProjectBySlug(slug: string): ProjectDetail | null {
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return null;
  }
  const all = readAllProjectDetails();
  return all.find((p) => p.id === slug) ?? null;
}

export function getAdjacentProjects(slug: string): {
  prev: ProjectSummary | null;
  next: ProjectSummary | null;
} {
  const all = getAllProjects();
  const idx = all.findIndex((p) => p.id === slug);
  if (idx === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: idx > 0 ? all[idx - 1] : null,
    next: idx < all.length - 1 ? all[idx + 1] : null,
  };
}
