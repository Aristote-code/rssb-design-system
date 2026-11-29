// Stand-in for an icon library the product used (lucide-react, react-icons ...) when it is not
// installed here: draws a neutral placeholder so a "before" screen can still be rendered and shown.
const path = require("node:path");
const React = require(require.resolve("react", { paths: [path.join(__dirname, "..", "..", "..", "docs")] }));
const make = (name) => {
  const C = ({ size = 20, className }) =>
    React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", className, "aria-hidden": true, "data-icon": name }, React.createElement("circle", { cx: 12, cy: 12, r: 8, fill: "none", stroke: "currentColor", strokeWidth: 2 }));
  C.displayName = name;
  return C;
};
const cache = {};
module.exports = new Proxy({}, { get: (_, k) => (k === "__esModule" ? true : typeof k === "string" && /^[A-Z]/.test(k) ? (cache[k] ??= make(k)) : undefined) });
