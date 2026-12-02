// The provider adapter: Groq's OpenAI-compatible chat API (console.groq.com/docs, read again
// 2026-12-02 for G10): POST https://api.groq.com/openai/v1/chat/completions with
// "Authorization: Bearer <key>"; structured output with response_format
// { type: "json_schema", json_schema: { name, strict: true, schema } } (constrained decoding: every
// property required, additionalProperties false, null through anyOf; supported by
// openai/gpt-oss-20b, openai/gpt-oss-120b and qwen/qwen3.8-27b; no streaming or tools with it).
// gpt-oss takes reasoning_effort low | medium | high and include_reasoning false; qwen takes
// reasoning_effort none and reasoning_format hidden (the two reasoning switches are exclusive).
// Limits on this key's plan: 30 requests and 8,000 tokens a minute, 1,000 requests and 200,000
// tokens a day, per chat model; a 429 carries retry-after in seconds. Another provider replaces
// this one file: (messages, schema, { signal, model }) => parsed JSON.

export const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
export const DEFAULT_MODEL = "openai/gpt-oss-120b";

/** onUsage (optional) receives { model, prompt, completion, ms } after each call: for the evaluation's budget, never logged by the function. */
export function groqProvider({ apiKey, model: fixedModel, fetchImpl = fetch, onUsage } = {}) {
  if (!apiKey) return null;
  return async (messages, schema, { signal, model = fixedModel ?? DEFAULT_MODEL, maxTokens = 700 } = {}) => {
    const body = {
      model,
      messages,
      temperature: 0.2,
      max_completion_tokens: maxTokens,
      response_format: { type: "json_schema", json_schema: { name: "helper_reply", strict: true, schema } },
      ...(model.startsWith("openai/gpt-oss") ? { reasoning_effort: "low", include_reasoning: false } : {}),
      ...(model.startsWith("qwen/") ? { reasoning_effort: "none", reasoning_format: "hidden" } : {}),
    };
    const t0 = Date.now();
    const res = await fetchImpl(GROQ_CHAT_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
    if (!res.ok) {
      const err = new Error(`provider ${res.status}`);
      err.status = res.status;
      err.retryAfter = Number(res.headers.get("retry-after")) || 0;
      throw err;
    }
    const data = await res.json();
    onUsage?.({ model, prompt: data?.usage?.prompt_tokens ?? 0, completion: data?.usage?.completion_tokens ?? 0, ms: Date.now() - t0 });
    return JSON.parse(data?.choices?.[0]?.message?.content ?? "null");
  };
}
