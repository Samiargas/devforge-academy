import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#ecfeff',
          300: '#67e8f9',
          400: '#38bdf8',
          500: '#6366f1',
          600: '#7c3aed',
          700: '#6d28d9',
        },
        aurora: {
          cyan: '#22d3ee',
          violet: '#a855f7',
          emerald: '#34d399',
          rose: '#fb7185',
        },
      },
      fontFamily: {
        sans: [
          '"Segoe UI Variable Display"',
          '"Inter"',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
        mono: [
          '"Cascadia Code"',
          '"JetBrains Mono"',
          '"Fira Code"',
          'ui-monospace',
          'SFMono-Regular',
          'monospace',
        ],
      },
      keyframes: {
        'aurora-shift': {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '50%': { transform: 'translate3d(2%, -2%, 0) scale(1.06)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.7' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        'aurora-shift': 'aurora-shift 14s ease-in-out infinite',
        'float-slow': 'float-slow 5s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2.5s ease-in-out infinite',
      },
      boxShadow: {
        glow: '0 0 30px -6px rgba(124, 58, 237, 0.45)',
        'glow-cyan': '0 0 28px -6px rgba(34, 211, 238, 0.4)',
        'glow-emerald': '0 0 28px -6px rgba(52, 211, 153, 0.35)',
      },
    },
  },
  plugins: [],
};

export default config;
