/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Source Serif 4"', '"Noto Sans Bengali"', 'Georgia', 'serif'],
        sans: ['"Source Sans 3"', '"Noto Sans Bengali"', 'system-ui', '-apple-system', 'sans-serif'],
        bengali: ['"Noto Sans Bengali"', '"Source Sans 3"', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#EBF5F6',
          100: '#D1EAED',
          200: '#A6D6DC',
          300: '#72BAC4',
          400: '#3D9AA8',
          500: '#1D7D8C',
          600: '#116B7A',
          700: '#0B5E6B',
          800: '#084C57',
          900: '#063C45',
          950: '#04272D',
        },
        emergency: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          200: '#FECACA',
          500: '#EF4444',
          600: '#DC2626',
          700: '#B91C1C',
          800: '#991B1B',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 41, 66, 0.04)',
        elevated: '0 4px 12px -2px rgba(15, 41, 66, 0.08), 0 2px 4px -2px rgba(15, 41, 66, 0.04)',
      },
    },
  },
  plugins: [],
};
