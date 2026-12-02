// Netlify Function wrapper (a file only: not deployed; the lead and owner wire hosting). Set
// GROQ_API_KEY in the site's environment, copy functions/helper-brain.mjs and
// functions/helper-knowledge.json beside it, and set NEXT_PUBLIC_HELPER_URL to /api/helper.
import { createLimiter, handle, KINDS } from "../helper-brain.mjs";
import { groqProvider } from "./groq.mjs";

const limiter = createLimiter();

export default async (request, context) => {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const kind = new URL(request.url).pathname.split("/").pop();
  if (!KINDS.includes(kind)) return new Response(null, { status: 404 });
  const provider = groqProvider({ apiKey: process.env.GROQ_API_KEY });
  const body = await request.json().catch(() => null);
  const { status, json } = await handle(kind, body, { provider, limiter, visitor: context?.ip ?? "anon" });
  return Response.json(json, { status, headers: { "Cache-Control": "no-store" } });
};

export const config = { path: ["/api/helper/understand", "/api/helper/judge", "/api/helper/answer"] };
