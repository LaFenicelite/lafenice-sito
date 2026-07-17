import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Base luminosa — avorio caldo / grigio chiarissimo
        ivory: {
          50: "#fdfbf6",
          100: "#faf7f0",
          200: "#f4eee2",
          300: "#ebe3d1",
        },
        // Oro antico (saturo e profondo, leggibile su light)
        gold: {
          50: "#fbf6e9",
          100: "#f1e3b8",
          200: "#e2c984",
          300: "#cdac5e",
          400: "#b48b3e",   // oro antico — accento principale
          500: "#9a7530",
          600: "#7d5d24",
          700: "#5e461a",
          800: "#3f2f11",
        },
        // Nero caldo per testi
        ink: {
          900: "#0f0d09",
          800: "#1c1a14",
          700: "#3a342a",
          600: "#5a5142",
          500: "#7a705f",
          400: "#9e937e",
          300: "#c1b9a4",
          200: "#d8d2c0",
          100: "#ece8db",
        },
      },
      fontFamily: {
        serif: ['var(--font-bodoni)', 'Bodoni Moda', 'Didot', 'Georgia', 'serif'],
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        wordmark: '0.42em',
        editorial: '0.18em',
      },
      transitionTimingFunction: {
        silk: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        cinematic: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      transitionDuration: {
        '600': '600ms',
        '800': '800ms',
        '1200': '1200ms',
      },
      animation: {
        'particle-drift': 'particleDrift 18s ease-in-out infinite',
        'gold-shimmer': 'goldShimmer 6s ease-in-out infinite',
        'hero-glow': 'heroGlow 4.2s ease-in-out infinite',
      },
      keyframes: {
        particleDrift: {
          '0%, 100%': { transform: 'translate(0, 0)', opacity: '0.45' },
          '50%': { transform: 'translate(8px, -12px)', opacity: '0.75' },
        },
        goldShimmer: {
          '0%, 100%': { opacity: '0.85' },
          '50%': { opacity: '1' },
        },
        heroGlow: {
          '0%, 100%': { opacity: '0.6', transform: 'scale(0.98)' },
          '50%': { opacity: '1', transform: 'scale(1.04)' },
        },
      },
      boxShadow: {
        'gold-soft': '0 1px 0 0 rgba(180, 139, 62, 0.18), 0 12px 32px -16px rgba(180, 139, 62, 0.35)',
        'gold-glow': '0 0 0 1px rgba(180, 139, 62, 0.35), 0 8px 28px -8px rgba(180, 139, 62, 0.45)',
        'card': '0 1px 0 0 rgba(15, 13, 9, 0.04), 0 18px 40px -24px rgba(15, 13, 9, 0.18)',
      },
    },
  },
  plugins: [],
};
export default config;
