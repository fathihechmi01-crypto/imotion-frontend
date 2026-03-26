/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#e6f1fb',
          100: '#b5d4f4',
          500: '#1a6cff',
          600: '#1258d4',
          900: '#042c53',
        },
      },
    },
  },
  plugins: [],
}
