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
        cyber: {
          bg: '#080c14',
          card: '#0c1322',
          surface: '#111a2e',
          border: 'rgba(0, 240, 255, 0.12)',
          borderHover: 'rgba(0, 240, 255, 0.35)',
          cyan: '#00f0ff',
          blue: '#3b82f6',
          violet: '#8b5cf6',
          teal: '#14b8a6',
          danger: '#ef4444',
          warning: '#f59e0b',
          safe: '#10b981'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Courier New', 'monospace']
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan': 'scan 3s linear infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(1000%)' },
        },
        glow: {
          '0%': { filter: 'drop-shadow(0 0 4px rgba(0,240,255,0.4))' },
          '100%': { filter: 'drop-shadow(0 0 16px rgba(0,240,255,0.85))' },
        }
      }
    },
  },
  plugins: [],
}
