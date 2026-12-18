"use client";

import { useEffect, useState } from "react";
import type { TocItem } from "@/lib/project-types";

interface CaseStudyTocProps {
  items: TocItem[];
}

export function CaseStudyToc({ items }: CaseStudyTocProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    if (items.length === 0) return;

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target?.id) {
          setActiveId(visible.target.id);
        }
      },
      {
        rootMargin: "-96px 0px -70% 0px",
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) {
    return null;
  }

  return (
    <nav aria-label="Table of contents" className="sticky top-24">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#64748B] mb-3 pb-2 border-b border-[#E2E8F0]">
        On This Page
      </p>
      <ul className="space-y-1.5">
        {items.map((item) => {
          const isActive = activeId === item.id;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={`block text-xs leading-snug py-1 transition-colors border-l-2 ${
                  item.level === 3 ? "pl-5" : "pl-3"
                } ${
                  isActive
                    ? "border-[#2563EB] text-[#2563EB] font-semibold"
                    : "border-transparent text-[#475569] hover:text-[#0F172A] hover:border-[#CBD5E1]"
                }`}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
