import type { Config } from 'tailwindcss';
import forms from '@tailwindcss/forms';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: '#081313',
        emerald: {
          50: '#eefbf5',
          100: '#d4f4e3',
          300: '#73d5aa',
          400: '#3db985',
          500: '#1e8f65',
          700: '#146048',
          900: '#0b2b24',
        },
        brass: '#c8a86c',
        gold: '#f2d391',
        lacquer: '#2f170d',
      },
      boxShadow: {
        cabinet: '0 30px 80px rgba(0, 0, 0, 0.45)',
        glow: '0 0 40px rgba(202, 170, 104, 0.28)',
      },
      fontFamily: {
        display: ['Georgia', 'Times New Roman', 'serif'],
        body: ['"Segoe UI"', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'cabinet-sheen':
          'linear-gradient(135deg, rgba(242,211,145,0.15), rgba(255,255,255,0.03) 30%, rgba(27,71,58,0.2) 60%, rgba(11,43,36,0.9))',
      },
    },
  },
  plugins: [forms],
} satisfies Config;
