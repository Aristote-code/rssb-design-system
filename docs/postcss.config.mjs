export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
    // Rewrites Tailwind's hard-coded transparent hex to the `transparent` keyword.
    "./scripts/postcss-no-transparent-hex.cjs": {},
  },
};
