"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDownToLine, Menu, X } from "lucide-react";
import { navigationLinks, personalInfo } from "@/lib/data";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#E2E8F0]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4 border-x border-transparent xl:border-[#E2E8F0]">
        {/* Left: Crisp Monogram */}
        <Link
          href="#top"
          className="font-mono text-sm font-bold tracking-[0.14em] text-[#0F172A] hover:text-[#2563EB] transition-colors cursor-pointer"
          aria-label="MDPN — Back to top"
        >
          {personalInfo.monogram}
        </Link>

        {/* Center: Clean Editorial Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8"
        >
          {navigationLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[13px] font-medium text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right: Persistent Download CV Button + Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          <a
            href={personalInfo.resume}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-3.5 py-2 text-[13px] font-semibold tracking-tight transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
          >
            <ArrowDownToLine className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download CV</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E2E8F0] bg-[#FFFFFF] px-5 py-3"
        >
          <div className="flex flex-col divide-y divide-[#F1F5F9]">
            {navigationLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-sm font-medium text-[#475569] hover:text-[#0F172A] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
