import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Remapped to Ultra-Luxury Obsidian Black & Rich Gold across the entire app
        forest: {
          DEFAULT: "#070709",
          950: "#030304",
          900: "#0A0A0D",
          800: "#121216",
          700: "#1B1B22",
          600: "#262630",
        },
        obsidian: {
          DEFAULT: "#070709",
          950: "#030304",
          900: "#0C0C10",
          800: "#14141A",
          700: "#1E1E26",
        },
        emerald: {
          dark: "#121216",
        },
        gold: {
          DEFAULT: "#D4AF37",
          light: "#F5D98B",
          bright: "#FFE7A8",
          dark: "#A98422",
          muted: "#8C6D1F",
        },
        cream: {
          DEFAULT: "#0B0B0E",
          dark: "#14141A",
          light: "#101014",
        },
        ivory: {
          DEFAULT: "#F5F0E4",
          muted: "#C8C0B0",
        },
        charcoal: {
          DEFAULT: "#F5F0E4",
          light: "#D8D0C0",
          muted: "#9E9789",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        luxury: "0 25px 60px -12px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(212, 175, 55, 0.14)",
        "gold-glow": "0 0 36px -4px rgba(212, 175, 55, 0.45)",
        "gold-intense": "0 0 60px -8px rgba(245, 217, 139, 0.55)",
        glass: "0 30px 70px -15px rgba(0, 0, 0, 0.85)",
      },
      backgroundImage: {
        "gold-gradient": "linear-gradient(135deg, #A98422 0%, #D4AF37 35%, #F5D98B 55%, #D4AF37 78%, #8C6D1F 100%)",
        "obsidian-gradient": "linear-gradient(180deg, #050507 0%, #0D0D12 50%, #060608 100%)",
      },
      keyframes: {
        "gold-shimmer": {
          "0%": { backgroundPosition: "-200% center" },
          "100%": { backgroundPosition: "200% center" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translate3d(0, 0px, 0)" },
          "50%": { transform: "translate3d(0, -14px, 0)" },
        },
        "blob-pulse": {
          "0%, 100%": { transform: "scale(1) translate3d(0, 0, 0)", opacity: "0.28" },
          "50%": { transform: "scale(1.18) translate3d(18px, -16px, 0)", opacity: "0.45" },
        },
      },
      animation: {
        "gold-shimmer": "gold-shimmer 5s linear infinite",
        "float-slow": "float-slow 6s ease-in-out infinite",
        "blob-pulse": "blob-pulse 9s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
