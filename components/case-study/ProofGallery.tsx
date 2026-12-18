"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { CaseStudyMedia } from "@/lib/project-types";

interface ProofGalleryProps {
  items: CaseStudyMedia[];
}

export function ProofGallery({ items }: ProofGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveIndex(null);
      } else if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % items.length
        );
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, items.length]);

  // Cleanly hide the Proof Gallery until screenshots are added to frontmatter.
  if (!items || items.length === 0) {
    return null;
  }

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <section
      aria-label="Visual evidence and screenshots"
      className="border-b border-[#E2E8F0] bg-[#F8FAFC]"
    >
      <div className="px-5 sm:px-8 lg:px-12 py-8 sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2563EB] mb-1">
              Visual Evidence &amp; Proof
            </p>
            <h2 className="font-heading text-lg sm:text-xl font-bold tracking-[-0.02em] text-[#0F172A]">
              Screenshots &amp; Implementation Artifacts
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
            {items.length} {items.length === 1 ? "artifact" : "artifacts"} · Click to inspect
          </span>
        </div>

        <div
          className={`grid gap-px bg-[#E2E8F0] border border-[#E2E8F0] rounded-md overflow-hidden ${
            items.length === 1 ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2"
          }`}
        >
          {items.map((item, idx) => (
            <figure
              key={`${item.src}-${idx}`}
              className="group bg-[#FFFFFF] flex flex-col"
            >
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="relative w-full aspect-[16/10] bg-[#F1F5F9] overflow-hidden text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB]"
                aria-label={`Inspect image: ${item.alt}`}
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes={
                    items.length === 1
                      ? "(max-width: 1200px) 100vw, 1100px"
                      : "(max-width: 768px) 100vw, 550px"
                  }
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-1 rounded bg-[#0F172A]/80 text-white font-mono text-[10px] uppercase tracking-[0.08em] opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-3 h-3" aria-hidden="true" />
                  <span>Inspect</span>
                </span>
              </button>

              <figcaption className="px-4 py-3.5 border-t border-[#E2E8F0] flex items-start justify-between gap-3">
                <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed">
                  {item.caption || item.alt}
                </p>
                {item.tag && (
                  <span className="shrink-0 px-2 py-0.5 rounded-sm bg-[#EFF6FF] text-[#2563EB] font-mono text-[10px] font-semibold uppercase tracking-[0.08em]">
                    {item.tag}
                  </span>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* Fullscreen Image Lightbox */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.alt}
          className="fixed inset-0 z-[100] bg-[#0F172A]/85 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative w-full max-w-5xl bg-[#FFFFFF] border border-[#E2E8F0] rounded-md overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 sm:px-5 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-[11px] font-semibold text-[#2563EB] tabular-nums">
                  {activeIndex + 1} / {items.length}
                </span>
                {activeItem.tag && (
                  <span className="px-2 py-0.5 rounded-sm bg-[#EFF6FF] text-[#2563EB] font-mono text-[10px] font-semibold uppercase">
                    {activeItem.tag}
                  </span>
                )}
                <span className="text-xs text-[#475569] truncate">
                  {activeItem.caption || activeItem.alt}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                className="inline-flex items-center justify-center w-8 h-8 rounded border border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
                aria-label="Close image viewer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative w-full aspect-[16/10] bg-[#0F172A]">
              <Image
                src={activeItem.src}
                alt={activeItem.alt}
                fill
                sizes="(max-width: 1200px) 100vw, 1024px"
                className="object-contain"
              />

              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex - 1 + items.length) % items.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#FFFFFF]/90 hover:bg-[#FFFFFF] text-[#0F172A] shadow cursor-pointer"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((activeIndex + 1) % items.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#FFFFFF]/90 hover:bg-[#FFFFFF] text-[#0F172A] shadow cursor-pointer"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
