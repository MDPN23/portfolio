"use client";

import { MotionConfig } from "framer-motion";
import { Navbar } from "@/components/sections/Navbar";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Projects } from "@/components/sections/Projects";
import { Research } from "@/components/sections/Research";
import { Contact } from "@/components/sections/Contact";

export default function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col min-h-screen bg-[#FFFFFF] text-[#0F172A]">
        <Navbar />
        <main className="flex-1">
          <Hero />
          <About />
          <Projects />
          <Research />
          <Contact />
        </main>
      </div>
    </MotionConfig>
  );
}
