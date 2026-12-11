/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#f0f5fa',
          100: '#dce7f3',
          200: '#bed3e8',
          600: '#1e3a5f',
          700: '#162f4f',
          800: '#0f2942',
          900: '#0a1c2e',
        },
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 41, 66, 0.06), 0 8px 24px -6px rgba(15, 41, 66, 0.06)',
        soft: '0 4px 20px -2px rgba(15, 41, 66, 0.08)',
      },
    },
  },
  plugins: [],
};
