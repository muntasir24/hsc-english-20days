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
        paper: '#FAFBF8',
        ink: '#111827',
        brand: {
          DEFAULT: '#00A651',
          dark: '#008A43',
          soft: '#ECFDF5',
        },
        amberSoft: '#FEF3C7',
      },
      fontFamily: {
        sans: ['var(--font-jakarta)', 'var(--font-bangla)', 'system-ui', 'sans-serif'],
        bangla: ['var(--font-bangla)', 'var(--font-jakarta)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        brutal: '3px 3px 0px #111827',
        'brutal-lg': '5px 5px 0px #111827',
        'brutal-sm': '2px 2px 0px #111827',
      },
    },
  },
  plugins: [],
};

export default config;
