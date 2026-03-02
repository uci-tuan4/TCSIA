import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        earth: {
          50: '#FAF7F2',
          100: '#F5F0E8',
          200: '#E8DFD0',
          300: '#D4C5AE',
          400: '#B8A68E',
          500: '#9C8B74',
          600: '#7A6B58',
          700: '#5C503F',
          800: '#3E3529',
          900: '#231E15',
        },
        sage: {
          50: '#F0F4ED',
          100: '#DDE6D5',
          200: '#BCD0AF',
          300: '#9AB88A',
          400: '#7C9E6A',
          500: '#637F54',
          600: '#4D6341',
          700: '#384830',
          800: '#242F1F',
          900: '#121810',
        },
        terracotta: {
          50: '#FDF2EE',
          100: '#FADDD3',
          200: '#F2BBA8',
          300: '#E8977C',
          400: '#D4785A',
          500: '#BC5F3C',
          600: '#964B2F',
          700: '#703823',
          800: '#4A2517',
          900: '#25130C',
        },
      },
      fontFamily: {
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'card': '1rem',
      },
    },
  },
  plugins: [],
};

export default config;
