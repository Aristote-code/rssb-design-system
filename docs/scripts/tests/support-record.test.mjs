// Support record pattern checks, run by npm run test:components (or: -- --only support-record). See _pattern.mjs.
import { patternTest } from "./_pattern.mjs";

await patternTest("support-record", { layout: "L3", title: "Support record" });
