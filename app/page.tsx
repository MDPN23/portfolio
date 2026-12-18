import { MotionProvider } from "@/components/providers/MotionProvider";
import { Navbar } from "@/components/sections/Navbar";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Projects } from "@/components/sections/Projects";
import { Research } from "@/components/sections/Research";
import { Contact } from "@/components/sections/Contact";
import { getAllProjects } from "@/lib/projects";

export default function Home() {
  const projects = getAllProjects();

  return (
    <MotionProvider>
      <div className="flex flex-col min-h-screen bg-[#FFFFFF] text-[#0F172A]">
        <Navbar />
        <main className="flex-1">
          <Hero />
          <About />
          <Projects projects={projects} />
          <Research />
          <Contact />
        </main>
      </div>
    </MotionProvider>
  );
}
