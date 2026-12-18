import type { Metadata } from "next";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { Navbar } from "@/components/sections/Navbar";
import { Projects } from "@/components/sections/Projects";
import { Contact } from "@/components/sections/Contact";
import { getAllProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Case Studies & Engineering Portfolio | Muhammad Dzikri Pandu Nareswara",
  description:
    "Categorized portfolio of Zero Trust IAM architectures, detection engineering & SOAR systems, full-stack Web3 platforms, and AI automation pipelines by Muhammad Dzikri Pandu Nareswara (MDPN).",
};

export default function ProjectsPage() {
  const projects = getAllProjects();

  return (
    <MotionProvider>
      <div className="flex flex-col min-h-screen bg-[#FFFFFF] text-[#0F172A]">
        <Navbar />
        <main className="flex-1">
          <Projects projects={projects} standalone />
          <Contact />
        </main>
      </div>
    </MotionProvider>
  );
}
