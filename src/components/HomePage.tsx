"use client";

import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import { Testimonials, TrustedBy } from "@/components/Proof";
import Packages from "@/components/Packages";
import Process from "@/components/Process";
import CustomWork from "@/components/CustomWork";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import OneStepChat from "@/components/OneStepChat";
import { MotionConfig } from "framer-motion";

export default function Home() {
  // reducedMotion="user": visitors who turn motion off get fades only, no sliding.
  return (
    <MotionConfig reducedMotion="user">
      <Navbar />
      <main className="studio overflow-x-clip">
        <Hero />
        <TrustedBy />
        <CustomWork />
        <Packages />
        <Process />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
      <OneStepChat />
    </MotionConfig>
  );
}
