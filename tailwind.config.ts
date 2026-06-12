import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        line: "#d9e2f0",
        brand: {
          50: "#eef6ff",
          100: "#d8eaff",
          200: "#b8d7ff",
          500: "#1768e5",
          600: "#0d57c7",
          700: "#0a429b",
        },
        mint: "#36b37e",
        amber: "#f6b54c",
      },
      boxShadow: {
        soft: "0 18px 50px rgba(23, 32, 51, 0.08)",
      },
    },
  },
  plugins: [],
} satisfies Config;
