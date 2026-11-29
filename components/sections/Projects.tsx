"use client";

import { useState } from "react";
import { projects, type ProjectFilterGroup } from "@/lib/data";
import { ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type FilterOption = "All" | ProjectFilterGroup;

const FILTER_TABS: FilterOption[] = [
  "All",
  "Full-Stack Systems",
  "Security & PoC",
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function Projects() {
  const [activeFilter, setActiveFilter] = useState<FilterOption>("All");

  const filteredProjects =
    activeFilter === "All"
      ? projects
      : projects.filter((p) => p.filterGroup === activeFilter);

  const getCount = (tab: FilterOption) =>
    tab === "All"
      ? projects.length
      : projects.filter((p) => p.filterGroup === tab).length;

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
          className="px-5 sm:px-8 lg:px-12 py-10 sm:py-12 border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB] mb-2">
              02 / Proof of Work
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#0F172A]">
              Featured Projects &amp; PoC Showcase
            </h2>
          </div>

          {/* Crisp Segmented Filter Control with Sliding Active Pill */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="inline-flex flex-wrap items-center border border-[#E2E8F0] rounded-md bg-[#F8FAFC] p-0.5 self-start lg:self-auto"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(tab)}
                  className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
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
                  <span
                    className={`relative z-10 font-mono text-[10px] tabular-nums ${
                      isActive ? "text-white/80" : "text-[#64748B]"
                    }`}
                  >
                    {getCount(tab)}
                  </span>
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
              const isSecurity = project.filterGroup === "Security & PoC";

              return (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{
                    duration: 0.3,
                    delay: idx * 0.04,
                    ease: EASE,
                  }}
                  className="group bg-[#FFFFFF] hover:bg-[#F8FAFC] transition-colors duration-200 p-6 sm:p-8 flex flex-col justify-between"
                >
                  <div>
                    {/* Index + Category Row */}
                    <div className="flex items-center justify-between gap-2 mb-5 font-mono text-[11px]">
                      <div className="flex items-center gap-2">
                        <span className="text-[#64748B] tabular-nums">
                          {project.index}
                        </span>
                        <span className="text-[#CBD5E1]" aria-hidden="true">
                          /
                        </span>
                        <span
                          className={`uppercase tracking-[0.08em] font-semibold ${
                            isSecurity ? "text-[#2563EB]" : "text-[#475569]"
                          }`}
                        >
                          {project.category}
                        </span>
                      </div>
                      <span className="text-[#475569]">
                        {project.highlight}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="font-heading text-xl font-bold text-[#0F172A] tracking-[-0.02em] mb-3">
                      {project.title}
                    </h3>

                    {/* Technical Summary */}
                    <p className="text-sm text-[#475569] leading-[1.7] mb-6">
                      {project.summary}
                    </p>
                  </div>

                  <div>
                    {/* Inline Mono Tech Stack */}
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 bg-[#F1F5F9] text-[#334155] font-mono text-[11px] rounded-sm"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Crisp Action Links */}
                    <div className="pt-4 border-t border-[#E2E8F0] flex items-center gap-5">
                      {project.links.map((action) => (
                        <a
                          key={`${project.id}-${action.label}`}
                          href={action.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`group/link inline-flex items-center gap-1 text-xs font-semibold tracking-tight transition-colors cursor-pointer ${
                            action.label === "PoC" || action.label === "Live"
                              ? "text-[#2563EB] hover:text-[#1D4ED8]"
                              : "text-[#0F172A] hover:text-[#2563EB]"
                          }`}
                        >
                          <span>
                            {action.label === "PoC"
                              ? "Inspect PoC"
                              : action.label === "Live"
                              ? "Live System"
                              : "GitHub"}
                          </span>
                          <ArrowUpRight
                            className="w-3.5 h-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </a>
                      ))}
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
