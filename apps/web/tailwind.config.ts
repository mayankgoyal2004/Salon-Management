import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        glam: {
          ink: '#1A1A1A',
          charcoal: '#2A2A2A',
          gold: '#C9A227',
          'gold-soft': '#E8C547',
          cream: '#F7F3EE',
          peach: '#F3E6D8',
          blush: '#E8D5C4',
          muted: '#8A8580',
          line: '#E6DFD6',
          success: '#2E7D4F',
          danger: '#DC2626',
        },
      },
      fontFamily: {
        // Inter everywhere (including former display headings)
        sans: ['var(--font-inter)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-inter)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 30px rgba(26, 26, 26, 0.06)',
        soft: '0 4px 16px rgba(26, 26, 26, 0.04)',
      },
      backgroundImage: {
        'hero-wash':
          'linear-gradient(105deg, rgba(243,230,216,0.95) 0%, rgba(247,243,238,0.7) 45%, rgba(232,213,196,0.55) 100%)',
      },
    },
  },
  plugins: [],
};

export default config;
