"use client";

import { research } from "@/lib/data";
import { Award, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Research() {
  return (
    <section
      id="research"
      className="bg-[#F8FAFC] border-b border-[#E2E8F0]"
    >
      <div className="max-w-[1200px] mx-auto border-x border-transparent xl:border-[#E2E8F0]">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.4, ease: EASE }}
          className="px-5 sm:px-8 lg:px-12 py-10 sm:py-12 border-b border-[#E2E8F0] flex flex-col md:flex-row md:items-end justify-between gap-4 bg-[#FFFFFF]"
        >
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB] mb-2">
              03 / Academic Research
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#0F172A]">
              Research &amp; Publications
            </h2>
          </div>
          <p className="text-sm text-[#475569] max-w-md leading-relaxed">
            Graduate-level security research at Telkom University and IEEE-published cryptographic engineering.
          </p>
        </motion.div>

        {/* Vertical Timeline Ledger */}
        <div className="px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
          <div className="relative max-w-4xl">
            {/* Animated Vertical Spine */}
            <motion.div
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, ease: EASE }}
              style={{ originY: 0 }}
              className="absolute left-[7px] top-3 bottom-3 w-[1.5px] bg-[#CBD5E1]"
              aria-hidden="true"
            />

            <div className="space-y-8">
              {research.map((item, idx) => {
                const isPublished = item.status === "Published";

                return (
                  <motion.article
                    key={item.title}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{
                      duration: 0.42,
                      delay: idx * 0.1,
                      ease: EASE,
                    }}
                    className="relative pl-8 sm:pl-12"
                  >
                    {/* Sharp Blue Timeline Node */}
                    <span
                      className={`absolute left-0 top-7 w-[15px] h-[15px] rounded-full border-2 border-[#2563EB] ${
                        isPublished ? "bg-[#2563EB]" : "bg-[#FFFFFF]"
                      }`}
                      aria-hidden="true"
                    />

                    {/* Crisp White Monograph Card */}
                    <div className="bg-[#FFFFFF] border border-[#E2E8F0] hover:border-[#CBD5E1] transition-colors p-6 sm:p-8">
                      {/* Top Meta Strip */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#F1F5F9]">
                        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
                          <span
                            className={`px-2 py-0.5 rounded-sm font-semibold uppercase tracking-[0.08em] border ${
                              isPublished
                                ? "bg-[#2563EB] text-white border-[#2563EB]"
                                : "bg-[#F8FAFC] text-[#0F172A] border-[#CBD5E1]"
                            }`}
                          >
                            {item.status}
                          </span>
                          <span className="font-semibold text-[#0F172A] uppercase tracking-[0.06em]">
                            {item.type}
                          </span>
                          <span className="text-[#CBD5E1]" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-[#475569]">
                            {item.institution}
                          </span>
                        </div>

                        <span className="font-mono text-xs text-[#475569] tabular-nums">
                          {item.year}
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#0F172A] tracking-[-0.02em] leading-snug mb-3">
                        {item.title}
                      </h3>

                      {/* Abstract / Description */}
                      <p className="text-sm sm:text-[15px] text-[#475569] leading-[1.7] max-w-[66ch]">
                        {item.description}
                      </p>

                      {/* Award or Paper Link Row */}
                      {(item.award || (item.link && item.link !== "#")) && (
                        <div className="mt-6 pt-4 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-4">
                          {item.award && (
                            <div className="inline-flex items-center gap-2 border-l-2 border-[#2563EB] pl-3 py-0.5">
                              <Award
                                className="w-4 h-4 text-[#2563EB]"
                                aria-hidden="true"
                              />
                              <span className="font-mono text-xs font-semibold text-[#0F172A]">
                                {item.award}
                              </span>
                            </div>
                          )}

                          {item.link && item.link !== "#" && (
                            <a
                              href={item.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition-colors cursor-pointer"
                            >
                              <span>Read Publication</span>
                              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
