"use client";

import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Stats from "@/components/Stats";
import About from "@/components/About";
import Packages from "@/components/Packages";
import Process from "@/components/Process";
import CustomWork from "@/components/CustomWork";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import OneStepChat from "@/components/OneStepChat";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="overflow-x-clip">
        <Hero />
        <Stats />
        <Packages />
        <CustomWork />
        <Process />
        <About />
        <Contact />
      </main>
      <Footer />
      <OneStepChat />
    </>
  );
}
