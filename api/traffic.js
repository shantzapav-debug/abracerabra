import { json } from "../lib/http.mjs";
import { sessionFromRequest } from "../lib/live-access.mjs";
import { funnelSummary } from "../lib/records.mjs";

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") return json(204, null);
    if (request.method !== "GET") return json(404, { detail: "Not found" });
    if (!sessionFromRequest(request)) {
      return json(401, { detail: "Sign in required" }, { "Cache-Control": "private, no-store" });
    }
    return json(200, await funnelSummary(), {
      "Cache-Control": "private, no-store",
    });
  },
};
