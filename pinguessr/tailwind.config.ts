import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-space-grotesk)', 'Space Grotesk', 'system-ui', 'sans-serif'],
        display: ['var(--font-playfair)', 'Playfair Display', 'serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'monospace'],
      },
      colors: {
        bg: {
          primary: '#0a0a0f',
          secondary: '#12121a',
          card: '#1a1a24',
        },
        accent: {
          amber: '#f59e0b',
          orange: '#ea580c',
          gold: '#fbbf24',
        },
      },
      animation: {
        'pin-drop': 'pinDrop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        'breathe': 'breathe 3s ease-in-out infinite',
        'fade-up': 'fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both',
        'pulse-subtle': 'pulseSub 2s ease-in-out infinite',
        'confetti': 'confettiFall 1.2s ease-in forwards',
        'shake': 'shake 0.4s ease-in-out',
      },
    },
  },
  plugins: [],
};

export default config;
