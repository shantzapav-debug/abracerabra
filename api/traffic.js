import { json } from "../lib/http.mjs";
import { funnelSummary } from "../lib/records.mjs";

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") return json(204, null);
    if (request.method !== "GET") return json(404, { detail: "Not found" });
    return json(200, await funnelSummary(), {
      "Cache-Control": "no-store",
    });
  },
};
