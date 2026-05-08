/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        space: '#0a0e1a',
        'space-light': '#0d1224',
        'space-card': '#111827',
        cyan: {
          DEFAULT: '#00d4ff',
          400: '#00d4ff',
          300: '#33ddff',
        },
        violet: {
          DEFAULT: '#7c3aed',
          400: '#7c3aed',
          300: '#9d5cf0',
        },
      },
      fontFamily: {
        display: ['Orbitron', 'sans-serif'],
        mono: ['IBM Plex Mono', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          from: { boxShadow: '0 0 5px #00d4ff33, 0 0 20px #00d4ff22' },
          to: { boxShadow: '0 0 20px #00d4ff66, 0 0 40px #00d4ff33' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      backgroundImage: {
        'space-gradient': 'radial-gradient(ellipse at top, #0d1224 0%, #0a0e1a 100%)',
        'card-gradient': 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
      },
    },
  },
  plugins: [],
}
