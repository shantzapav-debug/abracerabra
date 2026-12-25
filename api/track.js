import { json } from "../lib/http.mjs";
import { funnelEventName, saveFunnelEvent } from "../lib/records.mjs";

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") return json(204, null);
    if (request.method !== "POST") return json(404, { detail: "Not found" });

    let body;
    try {
      body = JSON.parse((await request.text()) || "{}");
    } catch {
      return json(400, { detail: "Invalid JSON" });
    }

    const name = funnelEventName(body.name);
    if (!name) return json(400, { detail: "Unknown event" });

    const saved = await saveFunnelEvent({
      name,
      path: body.path,
      product: body.product,
      items: body.items,
    });
    return json(saved ? 202 : 503, { ok: saved });
  },
};
