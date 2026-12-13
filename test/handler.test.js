const assert = require("assert");
process.env.GEMINI_API_KEY = "TEST_KEY_123";
const handler = require("../api/chat.js");
const mkRes = () => { const r = { code: 200, headers: {}, setHeader(k, v) { r.headers[k] = v; }, status(c) { r.code = c; return r; }, json(b) { r.body = b; return r; } }; return r; };
const call = async (req) => { const res = mkRes(); await handler(Object.assign({ method: "POST", headers: { "x-forwarded-for": "1.1.1." + Math.floor(Math.random() * 250) } }, req), res); return res; };
let calls = [];
const gem = (text) => ({ ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text }] } }] }) });

(async () => {
  assert.strictEqual((await call({ method: "GET" })).code, 405);
  assert.strictEqual((await call({ body: {} })).code, 400);
  assert.strictEqual((await call({ body: { messages: [{ role: "user", content: "x".repeat(700) }] } })).code, 400);

  global.fetch = async (url, opt) => { calls.push({ url, opt }); return gem("Bonjour ! Les dates ne sont pas encore annoncées."); };
  let r = await call({ body: { lang: "fr", messages: [{ role: "assistant", content: "Bienvenue" }, { role: "user", content: "Quand a lieu le festival ?" }] } });
  assert.strictEqual(r.code, 200); assert(r.body.reply.includes("Bonjour"));
  const sent = JSON.parse(calls[0].opt.body);
  assert.strictEqual(sent.contents[0].role, "user");                     // leading assistant turn removed
  assert(sent.systemInstruction.parts[0].text.includes("NEVER invent")); // anti-hallucination rules sent
  assert.strictEqual(calls[0].opt.headers["x-goog-api-key"], "TEST_KEY_123"); // key only server-side
  assert(!JSON.stringify(r.body).includes("TEST_KEY_123"));              // never returned to browser
  console.log("ok: validation, request shape, key stays server-side");

  calls = []; let n = 0;
  global.fetch = async (url) => { calls.push(url); return n++ === 0 ? { ok: false, status: 404, json: async () => ({}) } : gem("fallback ok"); };
  r = await call({ body: { messages: [{ role: "user", content: "مرحبا" }] } });
  assert.strictEqual(r.body.reply, "fallback ok"); assert(calls[1].includes("gemini-3.8-flash"));
  console.log("ok: fallback model");

  global.fetch = async () => ({ ok: false, status: 429, json: async () => ({}) });
  assert.strictEqual((await call({ body: { messages: [{ role: "user", content: "salam" }] } })).code, 429);
  console.log("ok: quota handling");

  delete process.env.GEMINI_API_KEY;
  assert.strictEqual((await call({ body: { messages: [{ role: "user", content: "a" }] } })).code, 500);
  console.log("ALL TESTS PASSED");
})().catch(e => { console.error(e); process.exit(1); });
