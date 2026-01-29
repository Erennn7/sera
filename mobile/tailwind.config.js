/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rose: {
          50: '#FDF8F5',
          100: '#FBF0EB',
          200: '#F5DDD4',
          300: '#E8B4B8',
          400: '#D4A574',
          500: '#C4948A',
          600: '#A67B72',
          700: '#8B7355',
          800: '#6B5A4D',
          900: '#3D3D3D'
        },
        sage: {
          100: '#E8F0EC',
          200: '#C9DDD2',
          300: '#A8C9B8',
          400: '#7CB69D',
          500: '#5A9C7D'
        },
        gold: {
          100: '#FDF6E3',
          200: '#F5E6C3',
          300: '#E5C07B',
          400: '#D4A84B',
          500: '#B8922F'
        },
        error: {
          100: '#FEE8E8',
          200: '#FACACA',
          300: '#D88888',
          400: '#C25050',
          500: '#A33B3B'
        }
      },
    },
  },
  plugins: [],
}
