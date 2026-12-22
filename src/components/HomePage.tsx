"use client";

import Navbar from "@/components/Navbar";
import Hero, { ServiceStrip } from "@/components/Hero";
import { Testimonials, TrustedBy } from "@/components/Proof";
import About from "@/components/About";
import Packages from "@/components/Packages";
import Process from "@/components/Process";
import CustomWork from "@/components/CustomWork";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import HomePortfolio from "@/components/HomePortfolio";
import OneStepChat from "@/components/OneStepChat";
import { MotionConfig } from "framer-motion";

export default function Home() {
  // reducedMotion="user": visitors who turn motion off get fades only, no sliding.
  return (
    <MotionConfig reducedMotion="user">
      <Navbar />
      <main className="overflow-x-clip">
        <Hero />
        <ServiceStrip />
        <TrustedBy />
        <Testimonials />
        <HomePortfolio />
        <CustomWork />
        <Packages />
        <Process />
        <About />
        <Contact />
      </main>
      <Footer />
      <OneStepChat />
    </MotionConfig>
  );
}
