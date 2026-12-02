import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class", '[data-theme="dark"]'],
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Truck-art ornament palette
        truck: {
          yellow: "var(--truck-yellow)",
          vermilion: "var(--truck-vermilion)",
          blue: "var(--truck-blue)",
          emerald: "var(--truck-emerald)",
          magenta: "var(--truck-magenta)",
          turquoise: "var(--truck-turquoise)",
          marigold: "var(--truck-marigold)",
          chrome: "var(--truck-chrome)",
        },
        // Calm painted-panel surfaces & ink
        surface: {
          canvas: "var(--surface-canvas)",
          panel: "var(--surface-panel)",
          "panel-elevated": "var(--surface-panel-elevated)",
          border: "var(--surface-border)",
        },
        ink: {
          primary: "var(--ink-primary)",
          secondary: "var(--ink-secondary)",
          muted: "var(--ink-muted)",
        },
        // Semantic status colors (never party colors)
        status: {
          fulfilled: "var(--status-fulfilled)",
          "fulfilled-bg": "var(--status-fulfilled-bg)",
          partial: "var(--status-partial)",
          "partial-bg": "var(--status-partial-bg)",
          unfulfilled: "var(--status-unfulfilled)",
          "unfulfilled-bg": "var(--status-unfulfilled-bg)",
          unverified: "var(--status-unverified)",
          "unverified-bg": "var(--status-unverified-bg)",
        },
      },
      fontFamily: {
        "display-en": ["'Bungee'", "Impact", "sans-serif"],
        "display-en-inline": ["'Bungee Inline'", "'Bungee'", "sans-serif"],
        "body-en": ["'Inter'", "system-ui", "sans-serif"],
        "display-ur": ["'Gulzar'", "'Noto Nastaliq Urdu'", "serif"],
        "body-ur": ["'Noto Nastaliq Urdu'", "'Gulzar'", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
