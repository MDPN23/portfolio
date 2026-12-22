"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  PROJECT_FILTER_GROUPS,
  type ProjectFilterGroup,
  type ProjectSummary,
} from "@/lib/project-types";
import { ArrowRight, ArrowUpRight, FileText, Lock, Network } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type FilterOption = "All" | "Newest" | ProjectFilterGroup;

const HOMEPAGE_MAX_PER_TAB = 6;

const EASE = [0.22, 1, 0.36, 1] as const;

interface ProjectsProps {
  projects: ProjectSummary[];
  standalone?: boolean;
}

export function Projects({ projects, standalone = false }: ProjectsProps) {
  const defaultTab: FilterOption = standalone ? "All" : "Newest";
  const filterTabs: FilterOption[] = useMemo(
    () => [defaultTab, ...PROJECT_FILTER_GROUPS],
    [defaultTab]
  );
  const [activeFilter, setActiveFilter] = useState<FilterOption>(defaultTab);

  // On standalone /projects: group by category then order, showing all matches.
  // On homepage: "Newest" shows the 6 newest/top projects overall, and each
  // category tab shows up to 6 projects from that category.
  const filteredProjects = useMemo(() => {
    if (standalone) {
      const sorted = [...projects].sort((a, b) => {
        const groupDiff =
          PROJECT_FILTER_GROUPS.indexOf(a.filterGroup) -
          PROJECT_FILTER_GROUPS.indexOf(b.filterGroup);
        return groupDiff !== 0 ? groupDiff : a.order - b.order;
      });
      return activeFilter === "All"
        ? sorted
        : sorted.filter((p) => p.filterGroup === activeFilter);
    }

    if (activeFilter === "Newest") {
      return projects.slice(0, HOMEPAGE_MAX_PER_TAB);
    }

    return projects
      .filter((p) => p.filterGroup === activeFilter)
      .slice(0, HOMEPAGE_MAX_PER_TAB);
  }, [projects, standalone, activeFilter]);

  const hasMoreProjects = !standalone && projects.length > filteredProjects.length;

  return (
    <section
      id="projects"
      className="bg-[#FFFFFF] border-b border-[#E2E8F0]"
    >
      <div className="max-w-[1200px] mx-auto border-x border-transparent xl:border-[#E2E8F0]">
        {/* Header + Segmented Hairline Filter Bar */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.4, ease: EASE }}
          className="px-5 sm:px-8 lg:px-12 py-10 sm:py-12 border-b border-[#E2E8F0] flex flex-col gap-6"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB] mb-2">
                {standalone
                  ? "Portfolio Archive · Case Studies & Systems"
                  : "02 / Proof of Work"}
              </p>
              {standalone ? (
                <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#0F172A]">
                  Engineering Case Studies &amp; Platforms
                </h1>
              ) : (
                <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#0F172A]">
                  Case Studies, Security &amp; Full-Stack Systems
                </h2>
              )}
              <p className="mt-2 text-sm text-[#475569] max-w-2xl leading-relaxed">
                Selected full-stack platforms, security architectures, and engineering tools — each with its own dedicated case study page, interactive diagrams, and proof artifacts.
              </p>
            </div>

            {hasMoreProjects && (
              <Link
                href="/projects"
                className="group/all inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition-colors self-start lg:self-end shrink-0"
              >
                <span>Explore All Work</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover/all:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            )}
          </div>

          {/* Crisp Segmented Filter Control (Categories Only, No Counts) */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="inline-flex flex-wrap items-center border border-[#E2E8F0] rounded-md bg-[#F8FAFC] p-0.5 self-start"
          >
            {filterTabs.map((tab) => {
              const isActive = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(tab)}
                  className={`relative inline-flex items-center px-3.5 py-2 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                    isActive
                      ? "text-white"
                      : "text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeProjectFilter"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 bg-[#2563EB] rounded-[4px]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* 1px Hairline Editorial Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[#E2E8F0]"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, idx) => {
              const isSecurity =
                project.filterGroup === "Security & Zero Trust";

              return (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{
                    duration: 0.3,
                    delay: idx * 0.03,
                    ease: EASE,
                  }}
                  className="group bg-[#FFFFFF] hover:bg-[#F8FAFC] transition-colors duration-200 p-6 sm:p-8 flex flex-col justify-between"
                >
                  <div>
                    {/* Index + Category Row */}
                    <div className="flex items-center justify-between gap-2 mb-4 font-mono text-[11px]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[#64748B] tabular-nums shrink-0">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="text-[#CBD5E1]" aria-hidden="true">
                          /
                        </span>
                        <span
                          className={`uppercase tracking-[0.08em] font-semibold truncate ${
                            isSecurity ? "text-[#2563EB]" : "text-[#475569]"
                          }`}
                        >
                          {project.category}
                        </span>
                      </div>
                      <span className="text-[#475569] shrink-0 text-[10.5px]">
                        {project.highlight}
                      </span>
                    </div>

                    {/* Case Study, Diagram & Visibility Signal Pills */}
                    {(project.hasFullCaseStudy || project.privateRepo) && (
                      <div className="flex flex-wrap items-center gap-1.5 mb-3">
                        {project.hasFullCaseStudy && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-[#EFF6FF] border border-[#BFDBFE] font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#2563EB]">
                            <FileText className="w-3 h-3" aria-hidden="true" />
                            <span>Case Study</span>
                          </span>
                        )}
                        {project.diagramCount > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-[#F8FAFC] border border-[#E2E8F0] font-mono text-[10px] font-medium text-[#475569]">
                            <Network className="w-3 h-3" aria-hidden="true" />
                            <span>
                              {project.diagramCount}{" "}
                              {project.diagramCount === 1
                                ? "Diagram"
                                : "Diagrams"}
                            </span>
                          </span>
                        )}
                        {project.privateRepo && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-[#F8FAFC] border border-[#CBD5E1] font-mono text-[10px] font-medium text-[#334155]">
                            <Lock className="w-3 h-3" aria-hidden="true" />
                            <span>Private repo</span>
                          </span>
                        )}
                      </div>
                    )}

                    {/* Title (Links to Dedicated Page) */}
                    <h3 className="font-heading text-xl font-bold text-[#0F172A] tracking-[-0.02em] mb-3">
                      <Link
                        href={`/projects/${project.id}`}
                        className="hover:text-[#2563EB] transition-colors focus-visible:outline-none focus-visible:underline"
                      >
                        {project.title}
                      </Link>
                    </h3>

                    {/* Technical Summary */}
                    <p className="text-sm text-[#475569] leading-[1.7] mb-6">
                      {project.summary}
                    </p>
                  </div>

                  <div>
                    {/* Inline Mono Tech Stack */}
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {project.tags.slice(0, 5).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 bg-[#F1F5F9] text-[#334155] font-mono text-[11px] rounded-sm"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Crisp Action Links */}
                    <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                      <Link
                        href={`/projects/${project.id}`}
                        className="group/cta inline-flex items-center gap-1.5 text-xs font-semibold tracking-tight text-[#2563EB] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                      >
                        <span>
                          {project.hasFullCaseStudy
                            ? "Read Case Study"
                            : "View Overview"}
                        </span>
                        <ArrowRight
                          className="w-3.5 h-3.5 transition-transform duration-200 group-hover/cta:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>

                      <div className="flex items-center gap-3.5">
                        {project.links.slice(0, 2).map((action) => (
                          <a
                            key={`${project.id}-${action.label}-${action.href}`}
                            href={action.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group/link inline-flex items-center gap-0.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
                          >
                            <span>
                              {action.name ||
                                (action.label === "PoC"
                                  ? "PoC"
                                  : action.label === "Live"
                                  ? "Live"
                                  : "GitHub")}
                            </span>
                            <ArrowUpRight
                              className="w-3 h-3 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
