import { json } from "../lib/http.mjs";
import { isLiveOwner, normalizeEmail, sendLiveSignIn } from "../lib/live-access.mjs";

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") return json(204, null);
    if (request.method !== "POST") return json(405, { detail: "Method not allowed" });
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }
    const email = normalizeEmail(body.email);
    if (!isLiveOwner(email)) return json(200, { ok: true });
    const sent = await sendLiveSignIn(email);
    if (!sent) return json(503, { detail: "Sign-in email could not be sent" });
    return json(200, { ok: true });
  },
};
