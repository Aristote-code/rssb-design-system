// Appointment booking pattern checks, run by npm run test:components (or: -- --only appointment-booking). See _pattern.mjs.
import { patternTest } from "./_pattern.mjs";

await patternTest("appointment-booking", { layout: "L5", title: "Appointment booking" });
