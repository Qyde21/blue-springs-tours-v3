/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        safari: {
          ivory: "#FAF7F2",
          cream: "#F3EDE3",
          sand: "#E5D9C5",
          clay: "#C4A574",
          amber: "#D4A05A",
          terracotta: "#B86B4B",
          olive: "#6B7A5A",
          moss: "#4A5D3E",
          forest: "#1F2D1C",
          deep: "#141C12",
          leaf: "#5A8F62",
          mist: "#E8EFE6",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      boxShadow: {
        soft: "0 4px 24px -4px rgba(31, 45, 28, 0.07)",
        card: "0 12px 40px -12px rgba(31, 45, 28, 0.14)",
        elevated: "0 20px 50px -16px rgba(31, 45, 28, 0.18)",
        glow: "0 0 48px -10px rgba(90, 143, 98, 0.3)",
      },
      animation: {
        "fade-up": "fadeUp 0.7s ease-out forwards",
        "fade-in": "fadeIn 0.5s ease-out forwards",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
