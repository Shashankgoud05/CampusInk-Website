/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        campus: {
          bg: '#05070D',
          bgSecondary: '#0B1020',
          blue: '#2563FF',
          cyan: '#00E5FF',
          purple: '#7957FF',
          white: '#F5F7FA',
          silver: '#BFC8D6',
          green: '#22E6A1',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Sora"', 'sans-serif'],
        heading: ['"Sora"', '"Space Grotesk"', 'sans-serif'],
        sans: ['"Inter"', '"Manrope"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'radial-glow': 'radial-gradient(circle at center, rgba(37, 99, 255, 0.14) 0%, rgba(5, 7, 13, 0) 70%)',
        'cyan-glow': 'radial-gradient(circle at center, rgba(0, 229, 255, 0.12) 0%, rgba(5, 7, 13, 0) 70%)',
      },
    },
  },
  plugins: [],
};
