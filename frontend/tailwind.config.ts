import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        bluelight: {
          50: '#EEF2FF',
          100: '#D9E2FC',
          200: '#B3C5F9',
          300: '#8DA8F6',
          400: '#678BF3',
          500: '#1B3A8C',
          600: '#162F70',
          700: '#102454',
          800: '#0B1938',
          900: '#050E1C',
        },
        accent: {
          gold: '#D4AF37',
          green: '#22C55E',
          orange: '#F59E0B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
