/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // ── Retro-futuristic / cyberpunk palette ──────────────────
        // Deep space base (never pure black — keeps bloom readable on OLED)
        void: {
          950: "#03040c",
          900: "#050816", // Deep Space Black (brief)
          850: "#080b1f",
          800: "#0c1030",
          700: "#121737",
        },
        // Neon cyan / electric blue (TRON, Blade Runner glow)
        cyan: {
          300: "#7df9ff",
          400: "#22d3ee",
          500: "#06b6d4",
        },
        // Electric / holographic blue
        electric: {
          400: "#4d7cff",
          500: "#2563ff",
          600: "#1d4ed8",
        },
        // Kept as `brand` so existing class references (brand-300/400/500…) map
        // straight onto the new neon-purple ramp — no component churn required.
        brand: {
          50: "#f3f0ff",
          100: "#e9e3ff",
          200: "#d4c6ff",
          300: "#b69cff",
          400: "#9a72ff",
          500: "#7c3aed", // neon purple
          600: "#6d28d9",
          700: "#5b21b6",
          800: "#4c1d95",
          900: "#3b1673",
        },
        // Magenta / pink glow (synthwave). Existing `accent-*` refs remap here.
        accent: {
          300: "#ff8fd8",
          400: "#ff5cc8",
          500: "#ec2c9c",
          600: "#d61f86",
        },
        // Subtle orange accent (Cyberpunk 2077 warning-amber)
        ember: {
          400: "#ff9d4d",
          500: "#ff7a1a",
        },
        // Legacy `ink-*` aliases kept pointing at the new void ramp.
        ink: {
          950: "#03040c",
          900: "#050816",
          850: "#080b1f",
          800: "#0c1030",
        },
      },
      fontFamily: {
        // Body: clean geometric sans. Display: bold rounded headline face.
        sans: ["Rajdhani", "Inter", "system-ui", "sans-serif"],
        display: ["Fredoka", "Rajdhani", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      boxShadow: {
        // Neon bloom presets used across cards/buttons
        glow: "0 0 42px -6px rgba(124, 58, 237, 0.55), 0 0 14px -4px rgba(34, 211, 238, 0.4)",
        "glow-sm": "0 0 22px -6px rgba(124, 58, 237, 0.5)",
        "glow-cyan": "0 0 34px -6px rgba(34, 211, 238, 0.6)",
        "glow-pink": "0 0 34px -6px rgba(236, 44, 156, 0.55)",
        card: "0 24px 70px -24px rgba(0, 0, 0, 0.85)",
        "neon-border": "inset 0 0 0 1px rgba(125, 249, 255, 0.25), 0 0 24px -8px rgba(34,211,238,0.5)",
      },
      transitionTimingFunction: {
        expo: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(18px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        // Wide drifting motion for background light blobs
        drift: {
          "0%": { transform: "translate(0, 0) scale(1)" },
          "25%": { transform: "translate(12vw, 8vh) scale(1.15)" },
          "50%": { transform: "translate(6vw, 18vh) scale(0.9)" },
          "75%": { transform: "translate(-10vw, 6vh) scale(1.1)" },
          "100%": { transform: "translate(0, 0) scale(1)" },
        },
        drift2: {
          "0%": { transform: "translate(0, 0) scale(1)" },
          "33%": { transform: "translate(-14vw, 10vh) scale(1.2)" },
          "66%": { transform: "translate(8vw, -8vh) scale(0.95)" },
          "100%": { transform: "translate(0, 0) scale(1)" },
        },
        "spin-slow": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "bg-pan": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.5" },
          "50%": { opacity: "0.85" },
        },
        // Perspective grid floor scrolling toward the viewer
        "grid-move": {
          "0%": { backgroundPosition: "0 0" },
          "100%": { backgroundPosition: "0 60px" },
        },
        // CRT scanline sweep
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        // Neon sign flicker
        flicker: {
          "0%, 19%, 21%, 23%, 55%, 100%": { opacity: "1" },
          "20%, 22%, 54%": { opacity: "0.55" },
        },
        // Slow vertical float for holographic elements
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        // Hue-rotating holographic sheen sweep
        holo: {
          "0%": { transform: "translateX(-120%) rotate(8deg)" },
          "100%": { transform: "translateX(220%) rotate(8deg)" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) both",
        drift: "drift 24s ease-in-out infinite",
        drift2: "drift2 30s ease-in-out infinite",
        "spin-slow": "spin-slow 40s linear infinite",
        "bg-pan": "bg-pan 18s ease-in-out infinite",
        shimmer: "shimmer 2.5s linear infinite",
        "pulse-glow": "pulse-glow 6s ease-in-out infinite",
        "grid-move": "grid-move 3.5s linear infinite",
        scan: "scan 6s linear infinite",
        flicker: "flicker 4s linear infinite",
        float: "float 6s ease-in-out infinite",
        holo: "holo 4.5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
