/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        vault: {
          bg: '#090A0F',
          surface: '#12141E',
          card: '#171A27',
          border: '#24293D',
          accent: '#7C5CFF',
          accentHover: '#6B48F5',
          cyan: '#22D3EE',
          success: '#10B981',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
