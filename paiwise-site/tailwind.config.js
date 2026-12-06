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
          50: '#f2f7fe',
          100: '#e3edfc',
          200: '#cfdff8',
          300: '#a9c5f1',
          400: '#7ea7e8',
          500: '#5288dc',
          600: '#3a6fc9',
          700: '#2a5db0',
          800: '#2552a3',
          900: '#1e4b96',
          950: '#1a3f80',
        },
        accent: {
          50: '#eef7ff',
          100: '#d8ecff',
          500: '#2f8fff',
          600: '#1a76e0',
        }
      }
    },
  },
  plugins: [],
}