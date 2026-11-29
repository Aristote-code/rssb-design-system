// Record detail pattern checks, run by npm run test:components (or: -- --only record-detail). See _pattern.mjs.
import { patternTest } from "./_pattern.mjs";

await patternTest("record-detail", { layout: "L3", title: "Record detail" });
