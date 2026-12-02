/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Text"',
          '"Inter"',
          'system-ui',
          'sans-serif',
        ],
        display: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"Inter Tight"',
          '"Inter"',
          'system-ui',
          'sans-serif',
        ],
        hand: ['"Caveat"', 'cursive'],
      },
      colors: {
        mint: {
          studio: '#F5F8EF',
          badge: '#DAE7C7',
          forest: '#08482D',
          ink: '#101410',
          muted: '#5E5E61',
        },
        brand: {
          50: '#F5F8EF',
          100: '#DAE7C7',
          200: '#b7d7a8',
          300: '#84be8c',
          400: '#4ea16a',
          500: '#1d7a4c',
          600: '#08482D',
          700: '#063a24',
          800: '#052e1c',
          900: '#042315',
          950: '#02160d',
        },
      },
      boxShadow: {
        soft: '0 14px 40px -12px rgba(8, 72, 45, 0.10)',
        card: '0 8px 28px -6px rgba(8, 72, 45, 0.14)',
        glow: '0 0 36px -8px rgba(8, 72, 45, 0.28)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-8px) rotate(2deg)' },
        },
        leafSway: {
          '0%, 100%': { transform: 'translateY(0px) rotate(-3deg)' },
          '50%': { transform: 'translateY(-10px) rotate(4deg)' },
        },
        spinSlow: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'float-slow': 'floatSlow 5s ease-in-out infinite',
        'leaf-sway': 'leafSway 6.5s ease-in-out infinite',
        'spin-slow': 'spinSlow 28s linear infinite',
        marquee: 'marquee 28s linear infinite',
      },
    },
  },
  plugins: [],
};
