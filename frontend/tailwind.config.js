/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        bank: {
          primary: '#0B3C5D',
          blue: '#1E5A8E',
          light: '#E8F0F8',
          secondary: '#FFFFFF',
          accent: '#D6E8F5',
          success: '#10B981',
          error: '#EF4444',
        },
      },
    },
  },
  plugins: [],
};
