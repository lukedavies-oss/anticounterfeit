import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f6ff',
          100: '#dce8ff',
          200: '#bcd4ff',
          300: '#8ab6ff',
          400: '#5f97ff',
          500: '#326fff',
          600: '#1954db',
          700: '#123fa8',
          800: '#0e2e79',
          900: '#0c255d'
        }
      }
    }
  },
  plugins: []
};

export default config;
