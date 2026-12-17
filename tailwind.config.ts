import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // OneStep colour system. Use these names, never raw hex, in components.
      colors: {
        ink: { DEFAULT: "#0B1530", soft: "#17336f" }, // navy: text, dark cards, panels (soft = lighter end of gradients, hovers)
        brand: "#2563EB",    // blue: links, main actions, accents
        glow: "#38BDF8",     // sky: accents on navy
        sun: "#FFD43B",      // yellow: stickers, highlights
        flame: { DEFAULT: "#FF6B2C", soft: "#FF8A3D", deep: "#C2410C", mist: "#FFF7F2" }, // orange: the "press here" colour (buttons, key highlights). Text on it: ink
        mist: "#F4F7FD",     // pale blue section background
        wa: { DEFAULT: "#25D366", ink: "#06240f" }, // WhatsApp buttons only
        body: "#1E293B",     // long-form text (legal pages)
      },
    },
  },
  plugins: [],
};
export default config;
