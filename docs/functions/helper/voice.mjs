// The helper's voice routes (Part C), beside the brain (functions/helper-brain.mjs): /speak turns one sentence into
// speech, /listen turns a short recording into words. Both are optional: the page shows the
// speaker and the microphone only when the function answers. Nothing is stored: a recording is
// sent on and dropped; the audio of a sentence is kept in memory only (the fixed sentences repeat).
// Groq (console.groq.com/docs, read 2026-12-02): POST /openai/v1/audio/speech { model, input (under
// 200 characters), voice, response_format: "wav" }; POST /openai/v1/audio/transcriptions,
// multipart { file, model, language: "en", response_format: "json" } (webm and ogg accepted).
import { createLimiter } from "../helper-brain.mjs";

export const VOICE_LIMITS = {
  /** Characters of one spoken sentence (Orpheus takes under 200). */
  SAY: 190,
  /** Bytes of one recording: about 15 seconds of browser speech audio. */
  AUDIO_BYTES: 600000,
  TIMEOUT_MS: 6000,
  /** Sentences kept in memory. */
  CACHE: 200,
};

export const TTS_MODEL = "canopylabs/orpheus-v1-english";
export const TTS_VOICE = "hannah";
export const STT_MODEL = "whisper-large-v3-turbo";

const speakLimiter = createLimiter({ perVisitor: 6, global: 9 });
const listenLimiter = createLimiter({ perVisitor: 6, global: 18 });
const cache = new Map();

async function withTimeout(run, ms) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), ms);
  try {
    return await run(controller.signal);
  } finally {
    clearTimeout(t);
  }
}

/** One sentence to speech. Returns { status, audio?: Buffer, json? }. */
export async function handleSpeak(body, { apiKey, visitor = "anon", fetchImpl = fetch, limiter = speakLimiter }) {
  const text = typeof body?.text === "string" ? body.text.replace(/[\u0000-\u001f]/g, " ").trim() : "";
  if (!text || text.length > VOICE_LIMITS.SAY) return { status: 400, json: { error: "text" } };
  if (cache.has(text)) return { status: 200, audio: cache.get(text) };
  if (!apiKey) return { status: 503, json: { error: "no-provider" } };
  if (!limiter(visitor)) return { status: 429, json: { error: "limit" } };
  try {
    const res = await withTimeout(
      (signal) =>
        fetchImpl("https://api.groq.com/openai/v1/audio/speech", {
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({ model: TTS_MODEL, input: text, voice: TTS_VOICE, response_format: "wav" }),
          signal,
        }),
      VOICE_LIMITS.TIMEOUT_MS,
    );
    if (!res.ok) return { status: 502, json: { error: `provider ${res.status}` } };
    const audio = Buffer.from(await res.arrayBuffer());
    cache.set(text, audio);
    if (cache.size > VOICE_LIMITS.CACHE) cache.delete(cache.keys().next().value);
    return { status: 200, audio };
  } catch {
    return { status: 504, json: { error: "timeout" } };
  }
}

/** A short recording to words. Returns { status, json: { text } | { error } }. */
export async function handleListen(audio, type, { apiKey, visitor = "anon", fetchImpl = fetch, limiter = listenLimiter }) {
  if (!audio?.length || audio.length > VOICE_LIMITS.AUDIO_BYTES) return { status: 400, json: { error: "audio" } };
  if (!/^audio\/(webm|ogg|wav|mp4|mpeg)/.test(type ?? "")) return { status: 415, json: { error: "type" } };
  if (!apiKey) return { status: 503, json: { error: "no-provider" } };
  if (!limiter(visitor)) return { status: 429, json: { error: "limit" } };
  const ext = type.includes("ogg") ? "ogg" : type.includes("wav") ? "wav" : type.includes("mp4") ? "mp4" : type.includes("mpeg") ? "mp3" : "webm";
  const form = new FormData();
  form.append("file", new Blob([audio], { type }), `speech.${ext}`);
  form.append("model", STT_MODEL);
  form.append("language", "en");
  form.append("response_format", "json");
  try {
    const res = await withTimeout((signal) => fetchImpl("https://api.groq.com/openai/v1/audio/transcriptions", { method: "POST", headers: { Authorization: `Bearer ${apiKey}` }, body: form, signal }), VOICE_LIMITS.TIMEOUT_MS);
    if (!res.ok) return { status: 502, json: { error: `provider ${res.status}` } };
    const data = await res.json();
    const text = typeof data?.text === "string" ? data.text.trim().slice(0, 200) : "";
    return { status: 200, json: { text } };
  } catch {
    return { status: 504, json: { error: "timeout" } };
  }
}
