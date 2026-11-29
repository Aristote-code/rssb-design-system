// next/link for static rendering: a plain anchor (the router is not needed to draw it).
const React = require(require.resolve("react", { paths: [require("node:path").join(__dirname, "..", "..", "..", "docs")] }));
function Link({ href, children, prefetch, replace, scroll, shallow, legacyBehavior, passHref, ...rest }) {
  return React.createElement("a", { href: typeof href === "string" ? href : href?.pathname ?? "#", ...rest }, children);
}
module.exports = Link;
module.exports.default = Link;
