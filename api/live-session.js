import { json } from "../lib/http.mjs";
import {
  clearSessionCookie,
  readSignInToken,
  requestIsSecure,
  sessionCookie,
  sessionFromRequest,
} from "../lib/live-access.mjs";

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") return json(204, null);
    const secure = requestIsSecure(request);
    if (request.method === "GET") {
      const session = sessionFromRequest(request);
      if (!session) return json(401, { detail: "Sign in required" });
      return json(200, { email: session.email }, { "Cache-Control": "private, no-store" });
    }
    if (request.method === "DELETE") {
      return json(200, { ok: true }, { "Set-Cookie": clearSessionCookie(secure) });
    }
    if (request.method !== "POST") return json(405, { detail: "Method not allowed" });
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }
    const session = readSignInToken(body.token);
    if (!session) return json(401, { detail: "Sign-in link is invalid or expired" });
    const cookie = sessionCookie(session.email, secure);
    if (!cookie) return json(503, { detail: "Sign-in is not configured" });
    return json(200, { email: session.email }, {
      "Cache-Control": "private, no-store",
      "Set-Cookie": cookie,
    });
  },
};
