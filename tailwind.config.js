const defaultTheme = require("tailwindcss/defaultTheme");

/** @type {import('tailwindcss').Config} */
export default {
  mode: "jit",
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx,vue}"],
  theme: {
    extend: {
      maxWidth: {
        frame: "1320px",
      },
      fontFamily: {
        sans: ["Instrument Sans", ...defaultTheme.fontFamily.sans],
      },
      // Theme tokens; values live in src/style.css (light + .dark)
      colors: {
        page: "rgb(var(--page) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        body: "rgb(var(--body) / <alpha-value>)",
        dim: "rgb(var(--dim) / <alpha-value>)",
        mute: "rgb(var(--mute) / <alpha-value>)",
        soft: "rgb(var(--soft) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        card: {
          DEFAULT: "rgb(var(--card) / <alpha-value>)",
          hover: "rgb(var(--card-hover) / <alpha-value>)",
        },
        press: "rgb(var(--press) / <alpha-value>)",
        tint: "rgb(var(--tint) / <alpha-value>)",
        scrim: "rgb(var(--scrim) / <alpha-value>)",
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms')
  ],
};
