// Payment flow pattern checks, run by npm run test:components (or: -- --only payment-flow). See _pattern.mjs.
import { patternTest } from "./_pattern.mjs";

await patternTest("payment-flow", { layout: "L5", title: "Payment flow" });
