/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        fts: {
          bg: '#0D0B0A',
          surface: '#17130F',
          raised: '#221C17',
          border: '#2A241E',
          amber: '#F2A541',
          amberDay: '#A85F0A',
          amberInk: '#1A1410',
          urgent: '#FF6A58',
          urgentDay: '#C0341F',
          live: '#4ADE80',
          liveDay: '#1A7F45',
          cream: '#FDF8F1',
          dayBg: '#FBF6EE',
        },
      },
      fontFamily: {
        display: ['Anton_400Regular'],
        sans: ['PublicSans_400Regular'],
        'sans-medium': ['PublicSans_500Medium'],
        'sans-semibold': ['PublicSans_600SemiBold'],
        'sans-bold': ['PublicSans_700Bold'],
      },
    },
  },
  plugins: [],
};
