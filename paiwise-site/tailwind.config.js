/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#f0f5ff',
          100: '#dde7fd',
          200: '#c2d4fb',
          300: '#94b3f7',
          400: '#5f88ef',
          500: '#3a66e3',
          600: '#2a4fcc',
          700: '#223fa5',
          800: '#1d3482',
          900: '#14275f',
          950: '#0b173b',
        },
        accent: {
          50: '#eef7ff',
          100: '#d8ecff',
          500: '#2684ff',
          600: '#1769d6',
        }
      }
    },
  },
  plugins: [],
}