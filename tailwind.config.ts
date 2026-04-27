import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        starbucks: "#006241",
        accent: "#00754A",
        house: "#1E3932",
        uplift: "#2b5148",
        cream: "#f2f0eb",
        ceramic: "#edebe9",
        gold: "#cba258",
        danger: "#c82014"
      },
      boxShadow: {
        card: "0 0 0.5px rgba(0,0,0,0.14), 0 1px 1px rgba(0,0,0,0.24)",
        nav: "0 1px 3px rgba(0,0,0,0.1), 0 2px 2px rgba(0,0,0,0.06), 0 0 2px rgba(0,0,0,0.07)",
        float: "0 0 6px rgba(0,0,0,0.24), 0 8px 12px rgba(0,0,0,0.14)"
      },
      fontFamily: {
        sans: ["Inter", "Manrope", "Helvetica Neue", "Helvetica", "Arial", "sans-serif"]
      }
    }
  },
  plugins: []
};

export default config;
