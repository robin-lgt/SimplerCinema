import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        cinema: {
          dark: "#1a1a2e",
          medium: "#16213e",
          accent: "#e94560",
          light: "#f5f5f5",
        },
      },
    },
  },
  plugins: [],
};
export default config;
