"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowDownToLine } from "lucide-react";
import { motion } from "framer-motion";
import { heroMetadata, personalInfo } from "@/lib/data";

interface HeroProps {
  photoSrc?: string;
  photoAlt?: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero({
  photoSrc = "/unBGPhotos.png",
  photoAlt = "Studio portrait of Muhammad Dzikri Pandu Nareswara",
}: HeroProps) {
  return (
    <section id="top" className="bg-[#FFFFFF] border-b border-[#E2E8F0]">
      <div className="max-w-[1200px] mx-auto border-x border-transparent xl:border-[#E2E8F0]">
        {/* Top Editorial Asymmetric Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left / Main Typography Cell */}
          <div className="lg:col-span-7 px-5 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20 flex flex-col justify-between">
            <div>
              {/* Role Eyebrow */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="flex items-center gap-3 mb-7"
              >
                <span className="w-6 h-[2px] bg-[#2563EB]" aria-hidden="true" />
                <p className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-[#475569]">
                  {personalInfo.role}
                </p>
              </motion.div>

              {/* Bold Display Name */}
              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.06, ease: EASE }}
                className="font-heading text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-[-0.035em] leading-[1.06] text-[#0F172A] mb-7"
              >
                Muhammad Dzikri
                <br />
                Pandu Nareswara.
              </motion.h1>

              {/* Concise 2-Line Value Proposition */}
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.12, ease: EASE }}
                className="text-base sm:text-[17px] text-[#475569] leading-[1.7] max-w-[54ch] mb-10"
              >
                {personalInfo.valueProposition}
              </motion.p>
            </div>

            {/* Crisp Dual CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18, ease: EASE }}
              className="flex flex-wrap items-center gap-3"
            >
              <Link
                href="#projects"
                className="group inline-flex items-center justify-center gap-2 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-5 py-3 text-sm font-semibold tracking-tight transition-colors cursor-pointer w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
              >
                <span>Explore PoCs &amp; Projects</span>
                <ArrowUpRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>

              <a
                href={personalInfo.resume}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#FFFFFF] hover:bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0] hover:border-[#0F172A]/30 px-5 py-3 text-sm font-semibold tracking-tight transition-colors cursor-pointer w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
              >
                <ArrowDownToLine className="w-4 h-4 text-[#475569]" aria-hidden="true" />
                <span>Download CV</span>
              </a>
            </motion.div>
          </div>

          {/* Right / Studio Portrait Architectural Cell */}
          <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#E2E8F0] bg-[#F8FAFC] relative overflow-hidden min-h-[380px] sm:min-h-[450px] lg:min-h-[500px]">
            {/* Subtle architectural studio grid + soft studio key light */}
            <div
              className="absolute inset-0 studio-dot-grid opacity-40 pointer-events-none"
              aria-hidden="true"
            />
            <div
              className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.92)_0%,rgba(248,250,252,0)_68%)] pointer-events-none"
              aria-hidden="true"
            />

            {/* Tightly Framed Studio Portrait — cropped headroom, anchored flush to bottom */}
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1, ease: EASE }}
              className="absolute inset-x-0 bottom-0 h-[112%] sm:h-[114%] lg:h-[115%] flex items-end justify-center pointer-events-none"
            >
              <div className="relative w-full max-w-[380px] lg:max-w-none h-full">
                <Image
                  src={photoSrc}
                  alt={photoAlt}
                  fill
                  sizes="(max-width: 1024px) 380px, 500px"
                  className="object-contain object-bottom"
                  priority
                />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom 4-Column Hairline Metadata Strip */}
        <div className="border-t border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0]">
            {heroMetadata.map((item, idx) => (
              <motion.div
                key={item.number}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  delay: 0.22 + idx * 0.05,
                  ease: EASE,
                }}
                className={`px-5 sm:px-8 py-5 flex flex-col gap-1 ${
                  idx >= 2 ? "sm:border-t lg:border-t-0 border-[#E2E8F0]" : ""
                }`}
              >
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em]">
                  <span className="font-semibold text-[#2563EB] tabular-nums">
                    #{item.number}
                  </span>
                  <span className="text-[#475569]">{item.label}</span>
                </div>
                <p className="text-sm font-semibold text-[#0F172A] tracking-tight">
                  {item.title}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
