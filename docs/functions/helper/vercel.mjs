// Vercel Function wrapper (a file only: not deployed; the lead and owner wire hosting). Copy to
// api/helper/[kind].mjs in a Vercel project with functions/helper-brain.mjs and
// functions/helper-knowledge.json, set GROQ_API_KEY, and point NEXT_PUBLIC_HELPER_URL at /api/helper.
import { createLimiter, handle, KINDS } from "../helper-brain.mjs";
import { groqProvider } from "./groq.mjs";

const limiter = createLimiter();

export async function POST(request) {
  const kind = new URL(request.url).pathname.split("/").pop();
  if (!KINDS.includes(kind)) return new Response(null, { status: 404 });
  const provider = groqProvider({ apiKey: process.env.GROQ_API_KEY });
  const body = await request.json().catch(() => null);
  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
  const { status, json } = await handle(kind, body, { provider, limiter, visitor });
  return Response.json(json, { status, headers: { "Cache-Control": "no-store" } });
}
