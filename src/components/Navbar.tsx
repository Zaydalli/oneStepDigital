"use client";

import WhatsAppIcon from "@/components/WhatsAppIcon";
import { useState, useEffect } from "react";
import Image from "next/image";
import { Menu, X, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeToggle } from "./ThemeToggle";
import { LangToggle, useLang } from "@/lib/i18n";

export default function Navbar() {
  const { t } = useLang();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [isHidden, setIsHidden] = useState(false);

  // Scrolling down hides the header; scrolling up (or reaching the top) brings it back.
  useEffect(() => {
    let lastY = window.scrollY;
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 40);
      if (Math.abs(y - lastY) < 6) return;
      setIsHidden(y > lastY && y > 120);
      lastY = y;
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen]);

  const navLinks = [
    { name: t("Services", "Adeegyada"), href: "#services" },
    { name: t("Process", "Nidaamka"), href: "#process" },
    { name: t("Pricing", "Qiimaha"), href: "#pricing" },
    { name: t("Solutions", "Xalalka"), href: "#about" },
    { name: t("Contact", "Xiriirka"), href: "#contact" },
  ];

  return (
    <>
      <header className={`fixed top-0 sm:top-4 inset-x-0 z-50 max-w-6xl mx-auto px-4 sm:px-6 transition-transform duration-300 focus-within:translate-y-0 motion-reduce:transition-none ${isHidden && !isMobileMenuOpen ? "-translate-y-[140%]" : "translate-y-0"}`}>
        <div 
          className={`transition-all duration-300 ${
            isScrolled
              ? "bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-800/90 shadow-lg shadow-slate-900/5 rounded-2xl sm:rounded-full py-2 sm:py-2.5 px-4 sm:px-6"
              : "border border-transparent py-3 px-1 sm:px-2"
          } flex items-center justify-between`}
        >
          {/* Logo */}
          <a href="#" className="flex items-center group">
            <Image 
              src="/logo-wordmark.webp" 
              alt="OneStep Digital Logo" 
              width={900}
              height={280} 
              className={`h-8 sm:h-9 w-auto transition-transform duration-300 group-hover:scale-105 ${isScrolled ? "dark:hidden" : "hidden"}`}
              priority
            />
            <Image 
              src="/logo-wordmark-dark.webp" 
              alt="OneStep Digital Logo Dark" 
              width={900}
              height={280} 
              className={`h-8 sm:h-9 w-auto transition-transform duration-300 group-hover:scale-105 ${isScrolled ? "hidden dark:block" : "block"}`}
              priority
            />
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className={`transition-colors font-medium text-sm ${isScrolled ? "text-slate-600 dark:text-slate-300 hover:text-brand dark:hover:text-brand" : "text-white/90 hover:text-white"}`}
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Desktop Action & Theme Toggle */}
          <div className="hidden md:flex items-center gap-3">
            <LangToggle onDark={!isScrolled} />
            <ThemeToggle onDark={!isScrolled} />
            <a
              href="#pricing"
              className={`px-5 py-2.5 rounded-full font-semibold text-sm transition-all hover:scale-105 active:scale-95 flex items-center gap-1.5 ${isScrolled ? "bg-brand hover:bg-blue-700 text-white shadow-md shadow-brand/20" : "bg-white text-ink hover:bg-slate-100"}`}
            >
              <span>{t("Order a package", "Dalbo xirmo")}</span>
              <ArrowRight size={14} />
            </a>
          </div>

          {/* Mobile Right Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <LangToggle onDark={!isScrolled} />
            <ThemeToggle onDark={!isScrolled} />
            <button
              className={`p-2 rounded-xl transition-colors border ${isScrolled ? "bg-slate-100 dark:bg-slate-800 text-ink dark:text-white hover:text-brand border-slate-200/70 dark:border-slate-700/70" : "border-white/35 text-white hover:bg-white/10"}`}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? t("Close menu", "Xir menu-ka") : t("Open menu", "Fur menu-ka")}
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fullscreen Navigation Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-md md:hidden flex flex-col justify-end"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="bg-white dark:bg-slate-900 rounded-t-[32px] border-t border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col gap-6 max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header inside drawer */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">{t("Menu", "Menu-ga Bogga")}</div>
                <button 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Links */}
              <div className="flex flex-col gap-3">
                {navLinks.map((link, idx) => (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 text-ink dark:text-white font-semibold text-lg transition-all"
                  >
                    <span>{link.name}</span>
                    <span className="text-xs font-mono text-slate-400">0{idx + 1}</span>
                  </a>
                ))}
              </div>

              {/* CTAs inside drawer */}
              <div className="flex flex-col gap-3 pt-2">
                <a
                  href="#pricing"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full bg-brand hover:bg-blue-700 text-white text-center py-3.5 rounded-full font-bold text-base shadow-lg shadow-brand/25 flex items-center justify-center gap-2"
                >
                  <span>{t("Order a package", "Dalbo xirmo")}</span>
                  <ArrowRight size={16} />
                </a>

                <a
                  href="https://wa.me/252615894875"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-slate-100 dark:bg-slate-800 text-ink dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700 text-center py-3 rounded-full font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <span className="text-wa"><WhatsAppIcon size={17} /></span>
                  <span>{t("Chat with Us on WhatsApp", "Nagala hadal WhatsApp-ka")}</span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
