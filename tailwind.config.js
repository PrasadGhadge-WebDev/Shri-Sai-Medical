/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        medical: {
          primary: '#0F766E',
          secondary: '#0D9488',
          amber: '#D97706',
          emergency: '#DC2626',
          surface: '#F8FAFC',
          ink: '#0F172A',
          muted: '#475569',
        },
      },
    },
  },
  plugins: [],
};
