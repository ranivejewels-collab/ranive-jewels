/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ranive: {
          primary: '#7E5736',
          dark: '#493323',
          ivory: '#FAF7F2',
          cream: '#F2EBE2',
          white: '#FFFFFF',
          text: '#29231F',
          muted: '#81766D',
          border: '#E5DCD1',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: {
        luxury: '0.18em',
        editorial: '0.08em',
      },
    },
  },
  plugins: [],
};
