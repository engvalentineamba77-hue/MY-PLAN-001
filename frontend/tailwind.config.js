/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./src/styles/**/*.{css,scss}",
  ],
  theme: {
    extend: {
      colors: {
        // Unique Theme Colors - Military Professional Design (EXTEND, not override)
        'deep-black': '#0A0A0A',
        'mate-black': '#1A1A1A',
        'valion-black': '#000000',
        'valion-yellow': '#FFD700',
        'valion-white': '#FFFFFF',
        'valion-red': '#DC143C',
        'arsh': '#4A4A4A',
        'army-green': '#556B2F',
        
        // Extended Color Palette
        'dark-gray': '#2C2C2C',
        'medium-gray': '#6B6B6B',
        'light-gray': '#B8B8B8',
        'accent-yellow': '#FFA500',
        'military-tan': '#C2B280',
        'olive-drab': '#6B8E23',
      },
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      spacing: {
        xs: '0.25rem',
        sm: '0.5rem',
        md: '1rem',
        lg: '1.5rem',
        xl: '2rem',
        '2xl': '3rem',
      },
      maxWidth: {
        '8xl': '96rem',
        '9xl': '120rem',
      },
      boxShadow: {
        sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
        lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
        xl: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
        yellow: '0 10px 15px -3px rgb(255 215 0 / 0.3)',
        red: '0 10px 15px -3px rgb(220 20 60 / 0.3)',
        army: '0 10px 15px -3px rgb(85 107 47 / 0.3)',
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #0A0A0A 0%, #1A1A1A 100%)',
        'gradient-accent': 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
        'gradient-text-primary': 'linear-gradient(135deg, #FFD700 0%, #FFFFFF 100%)',
        'gradient-military': 'linear-gradient(135deg, #556B2F 0%, #6B8E23 100%)',
        'gradient-danger': 'linear-gradient(135deg, #DC143C 0%, #8B0000 100%)',
        'gradient-neutral': 'linear-gradient(135deg, #4A4A4A 0%, #6B6B6B 100%)',
        'gradient-stealth': 'linear-gradient(135deg, #1A1A1A 0%, #2C2C2C 100%)',
      },
    },
  },
  plugins: [],
}
