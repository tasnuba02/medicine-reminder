/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Lexend"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
      },
      colors: {
        ink: '#0F2A2E',
        mist: '#F4F9F9',
        teal: {
          50: '#EEF9F7',
          100: '#D7F0EB',
          200: '#AEE1D8',
          300: '#7DCBBE',
          400: '#4FAE9F',
          500: '#2E8F81',
          600: '#1F7267',
          700: '#195A53',
          800: '#164641',
          900: '#123935',
        },
        amber: {
          100: '#FDF1DA',
          300: '#F7C877',
          500: '#E9A23B',
          700: '#B87418',
        },
        coral: {
          100: '#FCE7E4',
          300: '#F3AA9F',
          500: '#E56A56',
          700: '#B94433',
        },
        leaf: {
          100: '#E4F5E0',
          300: '#9FD98C',
          500: '#4FA83A',
          700: '#347A26',
        },
      },
      boxShadow: {
        soft: '0 2px 10px rgba(15, 42, 46, 0.06)',
        card: '0 8px 24px rgba(15, 42, 46, 0.08)',
        lifted: '0 16px 40px rgba(15, 42, 46, 0.14)',
      },
      borderRadius: {
        capsule: '999px',
        xl2: '1.25rem',
      },
      keyframes: {
        pulseRing: {
          '0%': { boxShadow: '0 0 0 0 rgba(233, 162, 59, 0.45)' },
          '70%': { boxShadow: '0 0 0 10px rgba(233, 162, 59, 0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(233, 162, 59, 0)' },
        },
        rise: {
          '0%': { opacity: 0, transform: 'translateY(6px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        pulseRing: 'pulseRing 2s infinite',
        rise: 'rise 0.35s ease-out both',
      },
    },
  },
  plugins: [],
}
