// The helper's function on this computer: `npm run helper:dev` (from docs/). Node loads the key with
// --env-file=.env.local, so it never appears on a command line or in output. Listens on
// HELPER_PORT (3341) for POST /understand, /judge and /answer (the brain: functions/helper-brain.mjs)
// and /speak and /listen (voice.mjs); answers only pages served from localhost. The docs use it when
// NEXT_PUBLIC_HELPER_URL names it (http://localhost:3341); without it the helper is rule-based.
// Logs only the kind, the outcome and the time of each call, never what anyone typed or did.
import { createServer } from "node:http";
import { createLimiter, handle, KINDS, LIMITS } from "../helper-brain.mjs";
import { groqProvider } from "./groq.mjs";
import { handleListen, handleSpeak } from "./voice.mjs";

const port = Number(process.env.HELPER_PORT ?? 3341);
const provider = groqProvider({ apiKey: process.env.GROQ_API_KEY });
const limiter = createLimiter();
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

createServer(async (req, res) => {
  const origin = req.headers.origin ?? "";
  const cors = LOCAL.test(origin) ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", Vary: "Origin" } : {};
  if (req.method === "OPTIONS") return res.writeHead(204, cors).end();
  const route = (req.url ?? "").replace(/^\//, "");
  if (req.method !== "POST" || ![...KINDS, "speak", "listen"].includes(route)) return res.writeHead(404, cors).end();
  const max = route === "listen" ? 600000 : LIMITS.BODY_BYTES;
  let size = 0;
  const chunks = [];
  for await (const c of req) {
    size += c.length;
    if (size > max) return res.writeHead(413, cors).end();
    chunks.push(c);
  }
  const visitor = req.socket.remoteAddress ?? "anon";
  if (route === "listen") {
    const { status, json } = await handleListen(Buffer.concat(chunks), req.headers["content-type"], { apiKey: process.env.GROQ_API_KEY, visitor });
    console.log(`listen ${status}`);
    return res.writeHead(status, { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" }).end(JSON.stringify(json));
  }
  let body = null;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    body = null;
  }
  if (route === "speak") {
    const r = await handleSpeak(body, { apiKey: process.env.GROQ_API_KEY, visitor });
    console.log(`speak ${r.status}`);
    if (r.audio) return res.writeHead(200, { ...cors, "Content-Type": "audio/wav", "Cache-Control": "no-store" }).end(r.audio);
    return res.writeHead(r.status, { ...cors, "Content-Type": "application/json" }).end(JSON.stringify(r.json));
  }
  const started = Date.now();
  const { status, json } = await handle(route, body, { provider, limiter, visitor });
  console.log(`${route} ${status} ${json.fallback ? `fallback:${json.reason}` : (json.intent ?? json.verdict ?? (json.known ? "known" : "unknown"))} ${Date.now() - started}ms`);
  res.writeHead(status, { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" }).end(JSON.stringify(json));
}).listen(port, "127.0.0.1", () => console.log(`helper function on http://localhost:${port} (${provider ? "provider ready" : "no key: every call falls back"})`));
