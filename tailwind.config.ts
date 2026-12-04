import type { Config } from "tailwindcss";
import daisyui from "daisyui";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        editorial: [
          "Iowan Old Style",
          "Palatino Linotype",
          "Book Antiqua",
          "Georgia",
          "serif",
        ],
        sans: [
          "Segoe UI Variable",
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "Cascadia Code",
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
      },
      colors: {
        canvas: "#F6F4EE",
        paper: "#FCFBF8",
        forest: {
          950: "#0A1714",
          900: "#0E1F1B",
          800: "#16302A",
          700: "#1D4239",
        },
        terracotta: {
          500: "#C25E3A",
          600: "#A84C2B",
        },
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        wellvium: {
          primary: "#0F5C4D",
          "primary-content": "#ffffff",
          secondary: "#C25E3A",
          "secondary-content": "#ffffff",
          accent: "#D97706",
          neutral: "#0E1F1B",
          "base-100": "#FFFFFF",
          "base-200": "#F6F4EE",
          "base-300": "#E5DFD2",
          "base-content": "#12211D",
          info: "#0369A1",
          success: "#15803D",
          warning: "#B45309",
          error: "#B91C1C",
        },
      },
    ],
  },
};

export default config;
