/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans:    ["'Outfit'", "system-ui", "sans-serif"],
        display: ["'Outfit'", "system-ui", "sans-serif"],
        body:    ["'Outfit'", "system-ui", "sans-serif"],
        mono:    ["'Geist Mono'", "monospace"],
      },
      colors: {
        space: {
          900: "#050505", // Deepest obsidian
          800: "#0a0a0a",
          700: "#121212",
        },
        glass: {
          100: "rgba(255, 255, 255, 0.03)",
          200: "rgba(255, 255, 255, 0.05)",
          300: "rgba(255, 255, 255, 0.08)",
          400: "rgba(255, 255, 255, 0.12)",
          border: "rgba(255, 255, 255, 0.08)",
          borderGlow: "rgba(255, 255, 255, 0.15)",
        },
        primary: {
          DEFAULT: "#00f0ff", // Neon Cyan
          glow: "rgba(0, 240, 255, 0.5)",
        },
        secondary: {
          DEFAULT: "#8a2be2", // Electric Purple
          glow: "rgba(138, 43, 226, 0.5)",
        },
        accent: {
          DEFAULT: "#ff007f", // Neon Pink
          glow: "rgba(255, 0, 127, 0.5)",
        },
        success: "#22c55e",
        warning: "#f59e0b",
        danger:  "#ef4444",
        info:    "#3b82f6",
      },
      borderRadius: {
        DEFAULT: "8px",
        md:  "12px",
        lg:  "16px",
        xl:  "20px",
        "2xl": "24px",
        "3xl": "32px",
      },
      animation: {
        "fade-up":    "fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both",
        "fade-in":    "fadeIn 0.4s ease both",
        "blob": "blob 10s infinite alternate",
        "blob-slow": "blob 15s infinite alternate-reverse",
        "pulse-glow": "pulseGlow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "spin-slow": "spin 8s linear infinite",
        orbit: "orbit 20s linear infinite",
      },
      keyframes: {
        fadeUp: {
          "0%":   { opacity: 0, transform: "translateY(20px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        fadeIn: {
          "0%":   { opacity: 0 },
          "100%": { opacity: 1 },
        },
        blob: {
          "0%": { transform: "translate(0px, 0px) scale(1)" },
          "33%": { transform: "translate(30px, -50px) scale(1.1)" },
          "66%": { transform: "translate(-20px, 20px) scale(0.9)" },
          "100%": { transform: "translate(0px, 0px) scale(1)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: 1, boxShadow: "0 0 15px rgba(0,240,255,0.4)" },
          "50%": { opacity: 0.8, boxShadow: "0 0 5px rgba(0,240,255,0.1)" },
        },
        orbit: {
          "0%": { transform: "rotate(0deg) translateX(100px) rotate(0deg)" },
          "100%": { transform: "rotate(360deg) translateX(100px) rotate(-360deg)" },
        }
      },
      boxShadow: {
        "glass": "0 10px 30px rgba(0, 0, 0, 0.5), inset 0 1px rgba(255, 255, 255, 0.05)",
        "glass-hover": "0 12px 40px rgba(0, 0, 0, 0.6), inset 0 1px rgba(255, 255, 255, 0.08)",
        "neon-cyan": "0 0 15px rgba(0, 240, 255, 0.1), inset 0 0 8px rgba(0, 240, 255, 0.05)",
        "neon-purple": "0 0 15px rgba(138, 43, 226, 0.1), inset 0 0 8px rgba(138, 43, 226, 0.05)",
        "neon-pink": "0 0 15px rgba(255, 0, 127, 0.1), inset 0 0 8px rgba(255, 0, 127, 0.05)",
        "humane": "0 4px 20px rgba(0,0,0,0.2), 0 0 0 1px rgba(255,255,255,0.08)",
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'gradient-ai': 'linear-gradient(135deg, rgba(0,240,255,0.1) 0%, rgba(138,43,226,0.1) 50%, rgba(255,0,127,0.1) 100%)',
      }
    },
  },
  plugins: [],
};