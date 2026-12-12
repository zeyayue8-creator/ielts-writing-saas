/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F6F4EF',
        oxford: {
          DEFAULT: '#1E3A5F',
          dark: '#152A45',
          light: '#2A4E7C'
        },
        tealbrand: {
          DEFAULT: '#0D9488',
          dark: '#0F766E'
        },
        indigoai: {
          DEFAULT: '#5B4FE9',
          violet: '#7C3AED'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Noto Sans SC"', 'system-ui', 'sans-serif'],
        serif: ['Georgia', '"Times New Roman"', 'serif'],
        mono: ['"JetBrains Mono"', 'Consolas', 'monospace']
      }
    }
  },
  plugins: []
};
