/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cafe: {
          50: '#fffcf7',
          100: '#fef7ec',
          200: '#fbe9d3',
          300: '#f7d6af',
          400: '#f0b880',
          500: '#ea9a57',
          600: '#df7c38',
          700: '#ba5f2a',
          800: '#954c27',
          900: '#794023',
          950: '#41200f',
        }
      },
      fontFamily: {
        sora: ['Sora', 'sans-serif'],
        nunito: ['Nunito', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        }
      }
    },
  },
  plugins: [],
}
