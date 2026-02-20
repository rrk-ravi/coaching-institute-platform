/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#1f3bd4',
        secondary: '#f5c84c',
        surface: '#0f172a'
      },
      backgroundImage: {
        'hero-gradient': 'radial-gradient(circle at 20% 20%, rgba(245,200,76,0.2), transparent 25%), radial-gradient(circle at 80% 0%, rgba(31,59,212,0.25), transparent 30%)'
      },
      boxShadow: {
        glass: '0 10px 40px rgba(0,0,0,0.12)',
        soft: '0 10px 30px rgba(0,0,0,0.08)'
      }
    }
  },
  plugins: []
};
