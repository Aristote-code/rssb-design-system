/**
 * The helper's brain, when there is one: the function at NEXT_PUBLIC_HELPER_URL (functions/
 * helper-brain.mjs, run on this computer by functions/helper/server.mjs). Without that setting
 * nothing is ever sent and the helper is rule-based.
 *
 * Three calls: understand (what the person typed or said, the page, the current goal), judge (the
 * goal, its waypoints and what is done, the page, the recorder's lines and the closed list of
 * things it may point at) and answer (a question, the page). Each is sent only when it matters
 * (the engine decides), one at a time: a newer call cancels an older one, calls start at least
 * 1.5 s apart, and each has 2.5 s from the moment it was asked for; on any failure, limit or
 * timeout the caller gets null and uses its rule-based reply at once. What comes back is used as
 * text only and only with ids this page offered.
 */
export const HELPER_URL = (process.env.NEXT_PUBLIC_HELPER_URL ?? "").replace(/\/$/, "");
export const BRAIN = { TIMEOUT_MS: 2500, SPACING_MS: 1500 };

export type Goal = { flow: string; thing: string | null; words?: string | null };
export type Understood =
  | { intent: "flow"; flow: string; thing: string | null; say: string }
  | { intent: "clarify"; say: string; choices: { id: string; title: string }[] }
  | { intent: "question" | "stop" | "off_topic"; say: string };
export type Judged = { verdict: "on_track" | "off_track" | "detour_ok" | "done" | "unclear"; sure: number; speak: boolean; say: string; action: "point" | "come" | "offer" | "advance" | "finish" | "nothing"; target: string | null; replies: string[]; waypoint: string | null };
export type Answered = { known: boolean; say: string; target: string | null };

let inFlight: AbortController | null = null;
let lastStart = 0;

async function call<T>(route: "understand" | "judge" | "answer", body: unknown): Promise<T | null> {
  if (!HELPER_URL) return null;
  const asked = performance.now();
  // A newer call replaces an older one: the older one is cancelled and its caller falls back.
  inFlight?.abort();
  const controller = new AbortController();
  inFlight = controller;
  const timer = window.setTimeout(() => controller.abort(), BRAIN.TIMEOUT_MS);
  try {
    const wait = lastStart + BRAIN.SPACING_MS - performance.now();
    if (wait > 0) {
      await new Promise<void>((resolve, reject) => {
        const t = window.setTimeout(resolve, wait);
        controller.signal.addEventListener("abort", () => (window.clearTimeout(t), reject(new Error("aborted"))), { once: true });
      });
    }
    lastStart = performance.now();
    const res = await fetch(`${HELPER_URL}/${route}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: controller.signal });
    const json = await res.json();
    if (!json || json.fallback) return null;
    return json as T;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
    if (inFlight === controller) inFlight = null;
    void asked;
  }
}

export const understandRemote = (text: string, page: string, goal: Goal | null) => call<Understood>("understand", { text, page, goal });
export const answerRemote = (text: string, page: string, goal: Goal | null) => call<Answered>("answer", { text, page, goal });
export const judgeRemote = (body: { page: string; goal: Goal; done: string[]; lines: string[]; targets: { id: string; name: string }[]; quiet?: boolean; asked?: string | null }) => call<Judged>("judge", body);

/* ---- Voice (functions/helper/voice.mjs): the sentence spoken, a short recording heard ---- */

const spoken = new Map<string, Blob>();
/**
 * One sentence as speech, or null (no function, the limit reached, too slow, not audio): the
 * helper then goes on in writing, without an error. The audio of each sentence is kept for this
 * visit, so a fixed sentence is fetched once.
 */
export async function speakRemote(text: string, signal: AbortSignal): Promise<Blob | null | "refused"> {
  if (!HELPER_URL || !text || text.length > 190) return null;
  const hit = spoken.get(text);
  if (hit) return hit;
  try {
    const res = await fetch(`${HELPER_URL}/speak`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }), signal });
    if (!res.ok) {
      // No speech service, its limit, or the provider refusing (its terms not accepted, the day's
      // limit): speaking is not available for this visit, and the speaker control goes away.
      const why = await res.json().catch(() => null);
      if (res.status === 503 || res.status === 429 || (res.status === 502 && /provider 4\d\d/.test(String(why?.error ?? "")))) return "refused";
      return null;
    }
    if (!(res.headers.get("Content-Type") ?? "").startsWith("audio/")) return null;
    const blob = await res.blob();
    if (spoken.size > 60) spoken.delete(spoken.keys().next().value as string);
    spoken.set(text, blob);
    return blob;
  } catch {
    return null;
  }
}

/** A short recording (at most 15 s, sent only after the person pressed Talk) to words, or null. */
export async function transcribeRemote(audio: Blob): Promise<string | null> {
  if (!HELPER_URL || !audio.size || audio.size > 600000) return null;
  try {
    const res = await fetch(`${HELPER_URL}/listen`, { method: "POST", headers: { "Content-Type": audio.type || "audio/webm" }, body: audio });
    const json = await res.json();
    return typeof json?.text === "string" && json.text.trim() ? json.text.trim().slice(0, 200) : null;
  } catch {
    return null;
  }
}
