import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17171f",
        mist: "#fff5f6",
        blush: "#ff6b7d",
        coral: "#ff2442",
        moss: "#16856a",
        graphite: "#4b4f58"
      },
      boxShadow: {
        panel: "0 18px 55px rgba(255, 36, 66, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
