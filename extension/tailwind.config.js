/** @type {import('tailwindcss').Config} */
export default {
  content: ['./popup.html', './dashboard.html', './options.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: '#090b10',
        surface: '#111520',
        surfaceElevated: '#171c2b',
        borderSubtle: '#232a3b',
        accent: {
          DEFAULT: '#6366f1',
          hover: '#4f46e5',
          cyan: '#22d3ee',
          emerald: '#10b981',
          amber: '#f59e0b',
          rose: '#f43f5e',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
