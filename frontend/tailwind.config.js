/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Deep navy — primary brand color
        brand: {
          50:  '#eff3fb',
          100: '#d6e0f7',
          200: '#adc1ef',
          300: '#83a1e7',
          400: '#5a82df',
          500: '#3163d7',
          600: '#2152be',
          700: '#1a3c6e',  // #1a3c6e — THE NAVY PRIMARY
          800: '#14305a',
          900: '#0d1f3c',
        },
        // Saffron orange — accent / CTA
        accent: {
          50:  '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316',  // #f97316 — THE SAFFRON ACCENT
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
      },
      animation: {
        'fade-in':    'fadeIn 0.4s ease-out both',
        'fade-in-up': 'fadeInUp 0.5s ease-out both',
        'slide-up':   'slideUp 0.4s ease-out both',
        'shimmer':    'shimmer 1.6s ease-in-out infinite',
        'pulse-ring': 'pulseRing 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:   { from: { opacity: 0 },                                     to: { opacity: 1 } },
        fadeInUp: { from: { opacity: 0, transform: 'translateY(20px)' },      to: { opacity: 1, transform: 'translateY(0)' } },
        slideUp:  { from: { opacity: 0, transform: 'translateY(16px)' },      to: { opacity: 1, transform: 'translateY(0)' } },
        shimmer: {
          '0%':   { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        pulseRing: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(249,115,22,0.5)' },
          '60%':      { boxShadow: '0 0 0 10px rgba(249,115,22,0)' },
        },
      },
      boxShadow: {
        'card':  '0 1px 3px 0 rgba(0,0,0,0.06), 0 1px 2px -1px rgba(0,0,0,0.04)',
        'card-hover': '0 10px 25px -5px rgba(0,0,0,0.10), 0 4px 10px -5px rgba(0,0,0,0.04)',
        'nav':   '0 2px 8px 0 rgba(26,60,110,0.20)',
      },
    },
  },
  plugins: [],
};
