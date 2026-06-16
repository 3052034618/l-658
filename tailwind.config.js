/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: '1rem',
    },
    extend: {
      colors: {
        primary: {
          50: '#FFF5EF',
          100: '#FFE6D6',
          200: '#FFCAAC',
          300: '#FFA878',
          400: '#FF8C52',
          500: '#FF7A45',
          600: '#F55E1E',
          700: '#D94A0F',
          800: '#B03B0B',
          900: '#8A2F09',
        },
        secondary: {
          50: '#F0F5F7',
          100: '#D6E1E6',
          200: '#A8C0CB',
          300: '#7398A8',
          400: '#436678',
          500: '#1A3A4A',
          600: '#142F3D',
          700: '#102530',
          800: '#0C1D26',
          900: '#08151C',
        },
        accent: {
          mint: '#4ECDC4',
          coral: '#FF6B6B',
          cream: '#FFF8F3',
          gold: '#FFD166',
          lavender: '#B8A9C9',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', '"PingFang SC"', '"Microsoft YaHei"', 'system-ui', 'sans-serif'],
        display: ['"Poppins"', '"Noto Sans SC"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Consolas', 'monospace'],
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '20px',
        '4xl': '28px',
      },
      boxShadow: {
        'soft': '0 4px 20px rgba(26, 58, 74, 0.08)',
        'card': '0 8px 32px rgba(26, 58, 74, 0.06)',
        'glow': '0 0 24px rgba(255, 122, 69, 0.25)',
        'floating': '0 16px 48px rgba(26, 58, 74, 0.12)',
      },
      backgroundImage: {
        'paw-pattern': "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23FF7A45' fill-opacity='0.05'%3E%3Cpath d='M30 30c0-3.3 2.7-6 6-6s6 2.7 6 6-2.7 6-6 6-6-2.7-6-6zm-18 0c0-3.3 2.7-6 6-6s6 2.7 6 6-2.7 6-6 6-6-2.7-6-6zm36 0c0-3.3 2.7-6 6-6s6 2.7 6 6-2.7 6-6 6-6-2.7-6-6zM30 12c0-3.3 2.7-6 6-6s6 2.7 6 6-2.7 6-6 6-6-2.7-6-6zM30 48c0-3.3 2.7-6 6-6s6 2.7 6 6-2.7 6-6 6-6-2.7-6-6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
        'gradient-warm': 'linear-gradient(135deg, #FF7A45 0%, #FFB088 50%, #FFD166 100%)',
        'gradient-cool': 'linear-gradient(135deg, #1A3A4A 0%, #436678 50%, #4ECDC4 100%)',
        'gradient-card': 'linear-gradient(180deg, #FFFFFF 0%, #FFF8F3 100%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'bounce-soft': 'bounceSoft 2s ease-in-out infinite',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'wiggle': 'wiggle 0.5s ease-in-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(40px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '25%': { transform: 'rotate(-8deg)' },
          '75%': { transform: 'rotate(8deg)' },
        },
      },
    },
  },
  plugins: [],
};
