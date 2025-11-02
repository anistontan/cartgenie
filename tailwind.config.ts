import type { Config } from 'tailwindcss';

export default {
  content: [
    './src/app/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
    './src/styles/**/*.{css}'
  ],
  theme: {
    extend: {
      colors: {
        primary: 'var(--color-primary)',
        bg: 'var(--color-bg)'
      },
      borderRadius: {
        DEFAULT: 'var(--radius)'
      },
      fontFamily: {
        sans: 'var(--font-sans)'
      }
    }
  },
  plugins: []
} satisfies Config;

