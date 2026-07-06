/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        // Forest green — matching the screenshot design (#007800, #309030)
        gro: {
          50:  '#f0fcf0',
          100: '#cce8cc',
          200: '#a8d8a8',
          300: '#7cc47c',
          400: '#54b054',
          500: '#309030',
          600: '#1c7c1c',
          700: '#007800',
          800: '#006400',
          900: '#005000',
          950: '#003c00',
        },
        leaf: {
          50:  '#f5faf5',
          100: '#e8f0e8',
          200: '#c8e0c8',
          300: '#a0c8a0',
          400: '#78b478',
          500: '#48a048',
          600: '#3c903c',
          700: '#307830',
          800: '#246024',
          900: '#184818',
        },
        earth: {
          50:  '#fdf8f0',
          100: '#faf0e0',
          200: '#f5e0c0',
          300: '#f0c878',
          400: '#e8b030',
          500: '#d89818',
          600: '#b0780c',
          700: '#885c08',
          800: '#604008',
          900: '#382808',
        },
        // Surface/UI colors for light theme
        surface: {
          DEFAULT: '#ffffff',
          50:   '#fcfcfc',
          100:  '#f0f0f0',
          200:  '#e4e4e4',
          300:  '#d8d8d8',
          400:  '#cccccc',
          500:  '#b4b4b4',
          600:  '#909090',
          700:  '#787878',
          800:  '#606060',
          900:  '#3c3c3c',
          950:  '#0c0c0c',
        },
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(0, 120, 0, 0.2)' },
          '100%': { boxShadow: '0 0 20px rgba(0, 120, 0, 0.4)' },
        },
      },
    },
  },
  plugins: [],
}
