"use client";

import { useState } from "react";
import { personalInfo } from "@/lib/data";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { Mail, Check, Copy, ArrowUpRight, ArrowDownToLine } from "lucide-react";
import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Contact() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${personalInfo.email}`;
    }
  };

  return (
    <section id="contact" className="bg-[#FFFFFF]">
      <div className="max-w-[1200px] mx-auto border-x border-transparent xl:border-[#E2E8F0]">
        {/* Asymmetric 12-Column Contact Dossier */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E2E8F0]">
          {/* Left 5 cols: Direct Availability & CV */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4, ease: EASE }}
            className="lg:col-span-5 px-5 sm:px-8 lg:px-12 py-12 sm:py-16 flex flex-col justify-between gap-8"
          >
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB] mb-3">
                04 / Direct Contact
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-tight text-[#0F172A] mb-4">
                Open for Full-Stack &amp; Security Engineering Roles.
              </h2>
              <p className="text-sm text-[#475569] leading-[1.7] max-w-[42ch]">
                Available for full-time engineering roles, application security teams, and technical discussions around my PoCs and research.
              </p>
            </div>

            <div>
              <a
                href={personalInfo.resume}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-5 py-3 text-sm font-semibold tracking-tight transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
              >
                <ArrowDownToLine className="w-4 h-4" aria-hidden="true" />
                <span>Download CV (PDF)</span>
              </a>
            </div>
          </motion.div>

          {/* Right 7 cols: 3 Precision 1px-Divided Direct-Action Rows */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45, delay: 0.08, ease: EASE }}
            className="lg:col-span-7 border-t lg:border-t-0 lg:border-l border-[#E2E8F0] divide-y divide-[#E2E8F0] flex flex-col justify-center"
          >
            {/* 1. Email (1-Click Copy) */}
            <button
              type="button"
              onClick={handleCopyEmail}
              className="group w-full px-5 sm:px-8 lg:px-10 py-6 sm:py-7 flex items-center justify-between gap-4 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB]"
              aria-label={`Copy email address ${personalInfo.email}`}
            >
              <div className="flex items-center gap-4 min-w-0">
                <Mail
                  className="w-[18px] h-[18px] shrink-0 text-[#2563EB]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <span className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[#475569] mb-0.5">
                    Email
                  </span>
                  <span className="block text-sm sm:text-base font-semibold text-[#0F172A] truncate">
                    {personalInfo.email}
                  </span>
                </div>
              </div>

              <span className="shrink-0 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#475569] group-hover:text-[#2563EB] transition-colors">
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                    <span className="text-[#2563EB]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </span>
            </button>

            {/* 2. GitHub */}
            <a
              href={personalInfo.github}
              target="_blank"
              rel="noopener noreferrer"
              className="group w-full px-5 sm:px-8 lg:px-10 py-6 sm:py-7 flex items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB]"
            >
              <div className="flex items-center gap-4 min-w-0">
                <FaGithub
                  className="w-[18px] h-[18px] shrink-0 text-[#0F172A]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <span className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[#475569] mb-0.5">
                    GitHub
                  </span>
                  <span className="block text-sm sm:text-base font-semibold text-[#0F172A] truncate">
                    github.com/{personalInfo.githubHandle}
                  </span>
                </div>
              </div>

              <span className="shrink-0 inline-flex items-center gap-1 font-mono text-xs font-medium text-[#475569] group-hover:text-[#2563EB] transition-colors">
                <span>Profile</span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </span>
            </a>

            {/* 3. LinkedIn */}
            <a
              href={personalInfo.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="group w-full px-5 sm:px-8 lg:px-10 py-6 sm:py-7 flex items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB]"
            >
              <div className="flex items-center gap-4 min-w-0">
                <FaLinkedin
                  className="w-[18px] h-[18px] shrink-0 text-[#2563EB]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <span className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[#475569] mb-0.5">
                    LinkedIn
                  </span>
                  <span className="block text-sm sm:text-base font-semibold text-[#0F172A] truncate">
                    Muhammad Dzikri Pandu Nareswara
                  </span>
                </div>
              </div>

              <span className="shrink-0 inline-flex items-center gap-1 font-mono text-xs font-medium text-[#475569] group-hover:text-[#2563EB] transition-colors">
                <span>Connect</span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </span>
            </a>
          </motion.div>
        </div>

        {/* Copyright-Only Footer */}
        <footer className="px-5 sm:px-8 lg:px-12 py-6 bg-[#F8FAFC] text-xs text-[#475569]">
          <p className="font-medium text-[#0F172A]">
            © 2026 {personalInfo.name}
          </p>
        </footer>
      </div>
    </section>
  );
}
