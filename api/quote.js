import { json } from "../lib/http.mjs";
import { createQuote } from "../lib/quote.mjs";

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

    const result = await createQuote(body);
    if (!result.success) {
      const status = result.detail && result.detail.startsWith("A quote needs") ? 400 : 503;
      return json(status, result);
    }
    return json(200, result);
  },
};
