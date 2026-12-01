/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        canvas: "#F8FAFC",
        navy: "#112031",
        "navy-deep": "#0B1522",
        "navy-border": "#1E334D",
        cyan: "#0EA5E9",
        "cyan-hover": "#0284C7",
        teal: "#0D9488",
        amber: "#F59E0B",
        "amber-tint": "#FFDBB0",
        critical: "#DC2626",
      },
    },
  },
  plugins: [],
};
