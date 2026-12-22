import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  ExternalLink,
  FileText,
  Lock,
  Network,
  UserCheck,
} from "lucide-react";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { Navbar } from "@/components/sections/Navbar";
import { MarkdownRenderer } from "@/components/case-study/MarkdownRenderer";
import { ProofGallery } from "@/components/case-study/ProofGallery";
import { CaseStudyToc } from "@/components/case-study/CaseStudyToc";
import {
  getAdjacentProjects,
  getProjectBySlug,
  getProjectSlugs,
} from "@/lib/projects";
import { personalInfo } from "@/lib/data";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Case Study Not Found | MDPN",
    };
  }

  return {
    title: `${project.title} | Case Study — MDPN`,
    description: project.subtitle || project.summary,
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const { prev, next } = getAdjacentProjects(slug);
  const isSecurity = project.filterGroup === "Security & Zero Trust";

  return (
    <MotionProvider>
      <div className="flex flex-col min-h-screen bg-[#FFFFFF] text-[#0F172A]">
        <Navbar />

        <main className="flex-1">
          <article className="max-w-[1200px] mx-auto border-x border-transparent xl:border-[#E2E8F0]">
            {/* Breadcrumb & Top Meta Strip */}
            <div className="px-5 sm:px-8 lg:px-12 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-2 font-mono text-[11px] text-[#475569]"
              >
                <Link
                  href="/"
                  className="hover:text-[#2563EB] transition-colors"
                >
                  Home
                </Link>
                <span className="text-[#CBD5E1]" aria-hidden="true">
                  /
                </span>
                <Link
                  href="/projects"
                  className="hover:text-[#2563EB] transition-colors"
                >
                  Case Studies
                </Link>
                <span className="text-[#CBD5E1]" aria-hidden="true">
                  /
                </span>
                <span
                  className={`font-semibold ${
                    isSecurity ? "text-[#2563EB]" : "text-[#0F172A]"
                  }`}
                >
                  {project.filterGroup}
                </span>
              </nav>

              <Link
                href="/projects"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#475569] hover:text-[#2563EB] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>All Projects</span>
              </Link>
            </div>

            {/* Editorial Case Study Header */}
            <header className="px-5 sm:px-8 lg:px-12 py-10 sm:py-14 border-b border-[#E2E8F0]">
              <div className="flex flex-wrap items-center gap-2 mb-5">
                <span className="font-mono text-xs font-semibold text-[#64748B] tabular-nums">
                  #{project.index}
                </span>
                <span className="text-[#CBD5E1]" aria-hidden="true">
                  /
                </span>
                <span
                  className={`font-mono text-xs font-semibold uppercase tracking-[0.1em] ${
                    isSecurity ? "text-[#2563EB]" : "text-[#475569]"
                  }`}
                >
                  {project.category}
                </span>
                {project.hasFullCaseStudy && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-[#EFF6FF] border border-[#BFDBFE] font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#2563EB]">
                    <FileText className="w-3 h-3" aria-hidden="true" />
                    <span>Deep-Dive Case Study</span>
                  </span>
                )}
                {project.diagramCount > 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-[#F8FAFC] border border-[#E2E8F0] font-mono text-[10px] font-medium text-[#475569]">
                    <Network className="w-3 h-3" aria-hidden="true" />
                    <span>
                      {project.diagramCount}{" "}
                      {project.diagramCount === 1
                        ? "Interactive Diagram"
                        : "Interactive Diagrams"}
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

              <h1 className="font-heading text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-[-0.03em] leading-[1.1] text-[#0F172A] max-w-4xl mb-4">
                {project.title}
              </h1>

              <p className="text-base sm:text-lg text-[#475569] leading-[1.7] max-w-3xl mb-7">
                {project.subtitle || project.summary}
              </p>

              {/* Role, Timeline & Action Links */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pt-6 border-t border-[#E2E8F0]">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#475569]">
                  {project.role && (
                    <span className="inline-flex items-center gap-1.5">
                      <UserCheck
                        className="w-3.5 h-3.5 text-[#2563EB]"
                        aria-hidden="true"
                      />
                      <span className="font-medium text-[#0F172A]">
                        {project.role}
                      </span>
                    </span>
                  )}
                  {project.timeline && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar
                        className="w-3.5 h-3.5 text-[#64748B]"
                        aria-hidden="true"
                      />
                      <span>{project.timeline}</span>
                    </span>
                  )}
                </div>

                {project.links.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    {project.links.map((action, idx) => {
                      const hasLive = project.links.some(
                        (l) => l.label === "Live"
                      );
                      const isPrimary =
                        action.label === "Live" ||
                        (!hasLive && (idx === 0 || action.label === "PoC"));
                      const buttonText =
                        action.name ||
                        (action.label === "PoC"
                          ? "Inspect PoC"
                          : action.label === "Live"
                          ? "Open Live Project"
                          : "View Repository");

                      return (
                        <a
                          key={`${action.label}-${action.href}`}
                          href={action.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`group inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold tracking-tight transition-colors cursor-pointer ${
                            isPrimary
                              ? "bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
                              : "bg-[#FFFFFF] hover:bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0] hover:border-[#CBD5E1]"
                          }`}
                        >
                          {action.label === "Live" && (
                            <ExternalLink
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                          )}
                          <span>{buttonText}</span>
                          <ArrowUpRight
                            className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Tech Stack Tags */}
              {project.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 bg-[#F1F5F9] border border-[#E2E8F0] text-[#334155] font-mono text-[11px] rounded-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </header>

            {/* Key Impact Metrics Strip */}
            {project.metrics.length > 0 && (
              <section
                aria-label="Key project metrics"
                className="border-b border-[#E2E8F0] bg-[#F8FAFC]"
              >
                <div
                  className={`grid grid-cols-2 ${
                    project.metrics.length === 3
                      ? "lg:grid-cols-3"
                      : "lg:grid-cols-4"
                  } gap-px bg-[#E2E8F0]`}
                >
                  {project.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="bg-[#F8FAFC] px-5 sm:px-8 py-5"
                    >
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#64748B] mb-1">
                        {metric.label}
                      </p>
                      <p className="font-heading text-base sm:text-lg font-bold text-[#0F172A] tracking-tight tabular-nums">
                        {metric.value}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Proof & Visual Evidence Gallery (cleanly hidden when empty) */}
            <ProofGallery items={project.gallery} />

            {/* 2-Column Case Study Body + Sticky TOC */}
            <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#E2E8F0]">
              {project.toc.length > 0 && (
                <aside className="hidden lg:block lg:col-span-3 border-r border-[#E2E8F0] bg-[#F8FAFC]/60 px-6 py-10">
                  <CaseStudyToc items={project.toc} />
                </aside>
              )}

              <div
                className={`${
                  project.toc.length > 0 ? "lg:col-span-9" : "lg:col-span-12"
                } px-5 sm:px-8 lg:px-12 py-10 sm:py-12 min-w-0`}
              >
                <MarkdownRenderer content={project.content} />

                {/* Bottom Live Project & Repository CTA Box */}
                {project.links.length > 0 && (
                  <div className="mt-12 p-6 sm:p-7 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#2563EB] mb-1">
                        {project.links.some((l) => l.label === "Live")
                          ? "Live Deployment & Source"
                          : "Source & Proof Artifacts"}
                      </p>
                      <p className="font-heading text-base sm:text-lg font-bold text-[#0F172A] tracking-tight">
                        Explore {project.title}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      {project.links.map((action, idx) => {
                        const isPrimary =
                          action.label === "Live" ||
                          (idx === 0 &&
                            !project.links.some((l) => l.label === "Live"));
                        const buttonText =
                          action.name ||
                          (action.label === "PoC"
                            ? "Inspect PoC"
                            : action.label === "Live"
                            ? "Open Live Project"
                            : "View Repository");

                        return (
                          <a
                            key={`bottom-${action.label}-${action.href}`}
                            href={action.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`group inline-flex items-center gap-1.5 rounded-md px-4 py-2.5 text-xs font-semibold tracking-tight transition-colors cursor-pointer ${
                              isPrimary
                                ? "bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
                                : "bg-[#FFFFFF] hover:bg-[#F1F5F9] text-[#0F172A] border border-[#E2E8F0]"
                            }`}
                          >
                            {action.label === "Live" && (
                              <ExternalLink
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                            )}
                            <span>{buttonText}</span>
                            <ArrowUpRight
                              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Previous / Next Navigation */}
            <nav
              aria-label="Adjacent case studies"
              className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-[#E2E8F0] border-b border-[#E2E8F0]"
            >
              {prev ? (
                <Link
                  href={`/projects/${prev.id}`}
                  className="group bg-[#FFFFFF] hover:bg-[#F8FAFC] px-5 sm:px-8 lg:px-12 py-7 transition-colors flex flex-col gap-1.5"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#64748B] group-hover:text-[#2563EB] transition-colors">
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Previous · #{prev.index}</span>
                  </span>
                  <span className="font-heading text-base sm:text-lg font-bold text-[#0F172A] tracking-tight">
                    {prev.title}
                  </span>
                  <span className="font-mono text-[11px] text-[#475569]">
                    {prev.filterGroup}
                  </span>
                </Link>
              ) : (
                <div className="bg-[#F8FAFC] px-5 sm:px-8 lg:px-12 py-7 flex items-center">
                  <Link
                    href="/projects"
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Back to All Case Studies</span>
                  </Link>
                </div>
              )}

              {next ? (
                <Link
                  href={`/projects/${next.id}`}
                  className="group bg-[#FFFFFF] hover:bg-[#F8FAFC] px-5 sm:px-8 lg:px-12 py-7 transition-colors flex flex-col sm:items-end gap-1.5 sm:text-right"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#64748B] group-hover:text-[#2563EB] transition-colors">
                    <span>Next · #{next.index}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span className="font-heading text-base sm:text-lg font-bold text-[#0F172A] tracking-tight">
                    {next.title}
                  </span>
                  <span className="font-mono text-[11px] text-[#475569]">
                    {next.filterGroup}
                  </span>
                </Link>
              ) : (
                <div className="bg-[#F8FAFC] px-5 sm:px-8 lg:px-12 py-7 flex sm:justify-end items-center">
                  <Link
                    href="/#contact"
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                  >
                    <span>Discuss an Engagement</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </nav>

            {/* Footer */}
            <footer className="px-5 sm:px-8 lg:px-12 py-6 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3 text-xs text-[#475569]">
              <p className="font-medium text-[#0F172A]">
                © 2026 {personalInfo.name}
              </p>
              <div className="flex items-center gap-4 font-mono text-[11px]">
                <Link
                  href="/projects"
                  className="hover:text-[#2563EB] transition-colors"
                >
                  All Case Studies
                </Link>
                <Link
                  href="/#contact"
                  className="hover:text-[#2563EB] transition-colors"
                >
                  Contact
                </Link>
              </div>
            </footer>
          </article>
        </main>
      </div>
    </MotionProvider>
  );
}
