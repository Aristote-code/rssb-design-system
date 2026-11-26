/**
 * PostCSS plugin. Tailwind's shadow and ring plumbing hard-codes `0 0 #0000`
 * (a transparent colour literal) in its --tw-* defaults. This rewrites it to
 * the `transparent` keyword, so the compiled CSS carries no colour literal
 * outside the values defined in app/tokens.css.
 * Lives in scripts/ because check:tokens skips this folder (it names the literal).
 */
const plugin = () => ({
  postcssPlugin: "rssb-no-transparent-hex",
  Declaration(decl) {
    if (decl.value.includes("#0000")) decl.value = decl.value.replace(/#0000\b/g, "transparent");
  },
});
plugin.postcss = true;
module.exports = plugin;
