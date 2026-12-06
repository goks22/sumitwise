/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './*.{ts,tsx}', './components/**/*.{ts,tsx}', './pages/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', 'serif'],
      },
      colors: {
        // SumitWise brand palette
        navy: { DEFAULT: '#10243A', deep: '#0B1A2B' },
        slateblue: '#1E3A52',
        gold: { DEFAULT: '#C5A46D', light: '#E8DCC4', soft: '#F4EDE0', dark: '#86662F' },
        ivory: '#F8F7F4',
        charcoal: '#25313C',
        muted: '#5E6D81', // brand gray #64748B, darkened slightly for AA contrast on ivory
        line: '#E5E2DA',

        // Aliases used by the tax estimator and portal screens
        brand: {
          50: '#F8F7F4',
          100: '#EFECE5',
          200: '#E5E2DA',
          300: '#C9CED6',
          400: '#94A3B8',
          500: '#64748B',
          600: '#1E3A52',
          700: '#1E3A52',
          800: '#1E3A52',
          900: '#10243A',
          950: '#0B1A2B',
        },
        accent: {
          50: '#FBF8F2',
          100: '#F4EDE0',
          500: '#C5A46D',
          600: '#B08F57',
        },
      },
      maxWidth: {
        site: '76rem',
      },
      letterSpacing: {
        eyebrow: '0.16em',
      },
    },
  },
  plugins: [],
};
