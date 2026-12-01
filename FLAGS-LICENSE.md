# Flag drawings: licence

The country flags drawn by the RSSB Flag (`docs/registry/ui/flag.tsx`) come from **circle-flags** by HatScripts (https://github.com/HatScripts/circle-flags), version 2.8.3, installed as a dev dependency of `docs/` and checked on 2026-12-01: its `LICENSE.md` is the MIT licence, copyright (c) 2026 HatScripts.

Only the countries listed in `docs/scripts/flag-list.json` are compiled, by `npm run flags`, into `docs/registry/ui/flag-data.ts` (generated; never edit it by hand). No file of the package is served by the docs site or copied into a product; the generated data carries this attribution in its header.

The MIT licence of circle-flags:

> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

Copyright (c) 2026 HatScripts
