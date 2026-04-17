import type { Config } from "tailwindcss";

export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        mosquito: {
          dark: "#0B0F14",
          ember: "#C1440E",
          earth: "#5A3E2B",
          river: "#1E6F9F",
          gold: "#D6A84A",
          grey: "#8A93A0",
        },
      },
      animation: {
        'pulse-soft': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-medium': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-urgent': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-soft': 'glow 3s ease-in-out infinite alternate',
        'glow-medium': 'glow 2s ease-in-out infinite alternate',
        'glow-urgent': 'glow 1s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px var(--tw-shadow-color)' },
          '100%': { boxShadow: '0 0 20px var(--tw-shadow-color)' },
        }
      },
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;