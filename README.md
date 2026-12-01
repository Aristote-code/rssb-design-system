# RS Design System

The local npm package ships the RS light and dark design tokens and the Tailwind CSS 3.4 preset. It uses the same generated files as the docs site. React components, icon data and internal docs are not included.

## Try the package in another app

From this repository, run `npm run pack:check` to preview the files. Then use `npm pack` to create `rs-design-system-0.1.0.tgz`. In your app, run:

```sh
npm install /absolute/path/to/rs-design-system-0.1.0.tgz
```

Load the stylesheet once. If you use Tailwind, put the import before the Tailwind directives and make sure your CSS pipeline resolves package imports:

```css
@import "rs-design-system/tokens.css";
```

To use the preset with Tailwind CSS 3.4, add it to your Tailwind config:

```js
// tailwind.config.cjs
module.exports = {
  presets: [require("rs-design-system/tailwind")],
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
};
```

Adjust the content paths to match your app. The preset is optional for consumers using CSS variables directly.

## Maintain the package

Run `npm run tokens` after updating the token source, then check the archive again. The package is marked private to block registry publishing. Confirm the owner, registry, package scope, and distribution permissions before enabling it.
