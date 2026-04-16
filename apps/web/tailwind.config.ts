import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ember: {
          50: '#fff8ee',
          100: '#ffefd6',
          200: '#ffd69e',
          300: '#ffb967',
          400: '#ff9836',
          500: '#ef7c13',
          600: '#c55d0c',
          700: '#9d440d',
          800: '#7f3711',
          900: '#682f11'
        },
        pine: {
          50: '#eefbf7',
          100: '#d6f5eb',
          200: '#b0ead7',
          300: '#7fd6be',
          400: '#4cb89d',
          500: '#289d82',
          600: '#1a7d67',
          700: '#166454',
          800: '#164f43',
          900: '#154239'
        },
        ink: '#1f2933',
        parchment: '#f8f2e9'
      },
      boxShadow: {
        card: '0 22px 60px rgba(31, 41, 51, 0.12)'
      },
      borderRadius: {
        '4xl': '2rem'
      },
      fontFamily: {
        sans: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui'],
        display: ['"Instrument Serif"', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace']
      }
    }
  },
  plugins: []
};

export default config;
