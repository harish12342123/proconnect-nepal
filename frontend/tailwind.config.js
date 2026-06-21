/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // deep teal as the primary "trust" color
        brand: {
          50: '#eefbfa',
          100: '#d4f3f0',
          200: '#a9e7e1',
          300: '#73d3ca',
          400: '#3fb6ac',
          500: '#1f978d',
          600: '#157871',
          700: '#13605b',
          800: '#134d49',
          900: '#10403d',
        },
        // warm accent inspired by Nepal's flag, used sparingly for CTAs/badges
        saffron: {
          50: '#fff4ed',
          100: '#ffe5d4',
          400: '#f4824a',
          500: '#e8632a',
          600: '#cc4d1a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(16, 64, 61, 0.08), 0 1px 2px rgba(16, 64, 61, 0.06)',
      },
    },
  },
  plugins: [],
};
