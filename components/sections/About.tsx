"use client";

import Link from "next/link";
import { coreCapabilities, skillGroups } from "@/lib/data";
import { Shield, SearchCode, Terminal, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";

const iconMap = {
  "Security Architecture": Shield,
  "Adversarial Analysis": SearchCode,
  "Full-Stack Execution": Terminal,
};

const EASE = [0.22, 1, 0.36, 1] as const;

export function About() {
  return (
    <section
      id="capabilities"
      className="bg-[#FFFFFF] border-b border-[#E2E8F0]"
    >
      <div className="max-w-[1200px] mx-auto border-x border-transparent xl:border-[#E2E8F0]">
        {/* Section Header Bar */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.4, ease: EASE }}
          className="px-5 sm:px-8 lg:px-12 py-10 sm:py-12 border-b border-[#E2E8F0] flex flex-col md:flex-row md:items-end justify-between gap-4"
        >
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB] mb-2">
              01 / Capabilities &amp; Stack
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#0F172A]">
              Engineering &amp; Security Matrix
            </h2>
          </div>
          <p className="text-sm text-[#475569] max-w-md leading-relaxed">
            Every core discipline is anchored in production web systems, reproducible PoCs, or peer-reviewed cryptography.
          </p>
        </motion.div>

        {/* Asymmetric 12-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 7 cols: 3 Border-Divided Architectural Capability Rows */}
          <div className="lg:col-span-7 divide-y divide-[#E2E8F0]">
            {coreCapabilities.map((cap, index) => {
              const Icon =
                iconMap[cap.title as keyof typeof iconMap] || Shield;

              return (
                <motion.article
                  key={cap.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{
                    duration: 0.4,
                    delay: index * 0.07,
                    ease: EASE,
                  }}
                  className="group px-5 sm:px-8 lg:px-12 py-8 hover:bg-[#F8FAFC] transition-colors duration-200"
                >
                  <div className="flex items-start gap-5">
                    <div className="shrink-0 flex flex-col items-center gap-3 pt-1">
                      <span className="font-mono text-[11px] font-semibold text-[#475569] tabular-nums">
                        {cap.index}
                      </span>
                      <Icon
                        className="w-[18px] h-[18px] text-[#2563EB]"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
                        <h3 className="font-heading text-lg font-bold text-[#0F172A] tracking-tight">
                          {cap.title}
                        </h3>
                        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#475569]">
                          {cap.tag}
                        </span>
                      </div>

                      <p className="text-sm text-[#475569] leading-[1.7] mb-4 max-w-[58ch]">
                        {cap.description}
                      </p>

                      <Link
                        href={cap.proofHref}
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#0F172A] hover:text-[#2563EB] transition-colors cursor-pointer"
                      >
                        <span className="text-[#2563EB]">Proof:</span>
                        <span>{cap.proof}</span>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 text-[#475569] group-hover:text-[#2563EB] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* Right 5 cols: Technical Stack & Security Arsenal Ledger */}
          <motion.aside
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, delay: 0.12, ease: EASE }}
            className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#E2E8F0] bg-[#F8FAFC] px-5 sm:px-8 lg:px-10 py-8 sm:py-10 flex flex-col justify-between gap-8"
          >
            <div className="space-y-8">
              {/* Group 1: Engineering Stack */}
              <div>
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E2E8F0]">
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#0F172A]">
                    Engineering Stack
                  </h3>
                  <span className="font-mono text-[11px] text-[#475569] tabular-nums">
                    {skillGroups.engineering.length} items
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {skillGroups.engineering.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#CBD5E1] transition-colors rounded-sm font-mono text-xs text-[#0F172A]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Group 2: Security & Audit Tools */}
              <div>
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E2E8F0]">
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#0F172A]">
                    Security &amp; Audit Tools
                  </h3>
                  <span className="font-mono text-[11px] text-[#2563EB] tabular-nums">
                    {skillGroups.security.length} domains
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {skillGroups.security.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 bg-[#FFFFFF] border border-[#CBD5E1] hover:border-[#2563EB]/50 transition-colors rounded-sm font-mono text-xs text-[#0F172A]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#E2E8F0] font-mono text-[11px] text-[#475569] leading-relaxed">
              Primary focus: TypeScript full-stack architecture, smart contract security review, and applied cryptography.
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}
