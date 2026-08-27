/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f2f8f3',
          100: '#e1ede3',
          200: '#c5dac9',
          300: '#9ebea4',
          400: '#739a7b',
          500: '#547d5d', // Core earthy green
          600: '#416349',
          700: '#344f3b',
          800: '#2a3e30',
          900: '#233227',
        }
      }
    },
  },
  plugins: [],
}
