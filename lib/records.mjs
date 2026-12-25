/**
 * Private store for quote leads and funnel counts.
 * Uses the project Blob store when BLOB_READ_WRITE_TOKEN is set.
 */
import { list, put } from "@vercel/blob";

const FUNNEL_EVENTS = new Set([
  "view_home",
  "view_catalog",
  "view_product",
  "view_manufacturing",
  "view_live",
  "view_rfq",
  "add_to_quote",
  "rfq_submit",
  "rfq_submit_failed",
]);

function blobReady() {
  return Boolean(String(process.env.BLOB_READ_WRITE_TOKEN || "").trim());
}

export function funnelEventName(value) {
  const name = String(value || "").trim();
  return FUNNEL_EVENTS.has(name) ? name : "";
}

export async function saveLeadRecord(lead) {
  if (!blobReady()) return false;
  await put(`leads/${lead.lead_id}.json`, JSON.stringify(lead), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });
  return true;
}

export async function saveFunnelEvent(event) {
  const name = funnelEventName(event?.name);
  if (!blobReady() || !name) return false;
  const path = String(event.path || "").slice(0, 180);
  const product = String(event.product || "").slice(0, 80);
  const items = Number(event.items);
  const body = {
    name,
    path,
    product,
    items: Number.isFinite(items) ? items : null,
    at: new Date().toISOString(),
  };
  await put(`traffic/${name}/${crypto.randomUUID()}.json`, JSON.stringify(body), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });
  return true;
}

export async function funnelSummary() {
  const events = {};
  for (const name of FUNNEL_EVENTS) events[name] = 0;
  let leads = 0;
  if (!blobReady()) return { events, leads, stored: false };

  let cursor;
  do {
    const page = await list({
      prefix: "traffic/",
      cursor,
      limit: 1000,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    for (const blob of page.blobs) {
      const name = funnelEventName(String(blob.pathname || "").split("/")[1]);
      if (name) events[name] += 1;
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  cursor = undefined;
  do {
    const page = await list({
      prefix: "leads/",
      cursor,
      limit: 1000,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    leads += page.blobs.length;
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  return { events, leads, stored: true };
}
