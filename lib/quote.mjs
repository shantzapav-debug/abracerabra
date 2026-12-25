/**
 * Shared RFQ lead builder for the local quote API and Vercel serverless routes.
 * Catalog and webhook URL come from the repo. The sender key is env-only.
 */
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getProductsForQuote } from "./catalog.mjs";
import { saveFunnelEvent, saveLeadRecord } from "./records.mjs";
import { sendQuoteEmail } from "./quote-mail.mjs";

const require = createRequire(import.meta.url);
const catalog = require("../src/data/products.json");
const sheetsConfig = require("../backend/sheets_config.json");

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_DIR = path.join(ROOT, "backend", "data");
const LEADS_PATH = path.join(DATA_DIR, "leads.json");
const OUTBOX_PATH = path.join(DATA_DIR, "sheets_outbox.jsonl");

const WEBHOOK_TIMEOUT_MS = 8000;

export function getCatalog() {
  return catalog;
}

export function sheetsTarget() {
  const senderKey = String(
    process.env.WEBHOOK_SENDER_KEY ||
      process.env.SHEETS_WEBHOOK_SENDER_KEY ||
      sheetsConfig.webhookSenderKey ||
      "",
  ).trim();
  const webhookUrl = String(
    process.env.SHEETS_WEBHOOK_URL ||
      process.env.WEBHOOK_URL ||
      sheetsConfig.webhookUrl ||
      "",
  ).trim();
  return { senderKey, webhookUrl };
}

const TRANSPORT_MODES = new Set([
  "Road",
  "Rail",
  "Air",
  "Sea",
  "Courier",
  "Customer pickup",
]);

function clean(value, max) {
  return String(value || "").trim().slice(0, max);
}

export function leadToSheetsRow(lead) {
  return {
    lead_id: lead.lead_id,
    ref: lead.ref,
    created_at: lead.created_at,
    status: lead.status || "new",
    name: lead.name,
    company: lead.company || "",
    country: lead.country,
    state: lead.state,
    city: lead.city,
    email: lead.email,
    mobile: lead.mobile,
    specification: lead.specification || "",
    cart_json: JSON.stringify(lead.cart || []),
    delivery_json: JSON.stringify(lead.delivery || {}),
  };
}

export function buildLead(body, products) {
  const source = body && typeof body === "object" && !Array.isArray(body) ? body : {};
  const list = Array.isArray(products) ? products : catalog.products || [];
  const byId = Object.fromEntries(list.map((p) => [p.id, p]));
  const cart = [];
  const lines = Array.isArray(source.cart) ? source.cart : [];

  for (const line of lines) {
    if (!line || typeof line !== "object") continue;
    const product = byId[line.product_id];
    if (!product) continue;
    const qty = Number(line.qty) || 0;
    cart.push({
      product_id: product.id,
      name: product.name,
      qty,
      moq: product.moq,
      unit: product.unit,
      note: clean(line.note, 300),
    });
  }

  const deliverySource = source.delivery && typeof source.delivery === "object" ? source.delivery : {};
  const mode = clean(deliverySource.mode_of_transport, 40);

  return {
    lead_id: randomUUID(),
    ref: "RFQ-" + Date.now().toString(36).toUpperCase(),
    created_at: new Date().toISOString(),
    status: "new",
    name: clean(source.name, 200),
    company: clean(source.company, 200),
    country: clean(source.country, 120),
    state: clean(source.state, 120),
    city: clean(source.city, 120),
    email: clean(source.email, 200),
    mobile: clean(source.mobile, 40),
    specification: clean(source.specification, 4000),
    cart,
    delivery: {
      address: clean(deliverySource.address, 500),
      landmark: clean(deliverySource.landmark, 200),
      location: clean(deliverySource.location, 200),
      mode_of_transport: TRANSPORT_MODES.has(mode) ? mode : "",
      preferred_delivery_date: clean(deliverySource.preferred_delivery_date, 40),
      notes: clean(deliverySource.notes, 1000),
    },
    logistics: null,
  };
}

function readLeads() {
  const parsed = JSON.parse(fs.readFileSync(LEADS_PATH, "utf8"));
  if (!Array.isArray(parsed)) {
    throw new Error("leads.json corrupt");
  }
  return parsed;
}

/** Local outbox is a backup. Read-only filesystems (Vercel) must not fail the quote. */
export function persistLeadBestEffort(lead, row) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    let leads = [];
    try {
      leads = readLeads();
    } catch (error) {
      if (!error || error.code !== "ENOENT") throw error;
    }
    leads.push(lead);
    fs.writeFileSync(LEADS_PATH, JSON.stringify(leads, null, 2) + "\n", "utf8");
    fs.appendFileSync(OUTBOX_PATH, JSON.stringify(row) + "\n", "utf8");
    return true;
  } catch (error) {
    console.error(`Lead file persistence skipped: ${error.message}`);
    return false;
  }
}

export async function postLeadToSheetsWebhook(row) {
  const { webhookUrl, senderKey } = sheetsTarget();
  if (!webhookUrl || !senderKey) {
    console.error("Sheets webhook skipped: webhook URL or sender key is not set");
    return false;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS);
  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${senderKey}`,
      },
      body: JSON.stringify(row),
      redirect: "error",
      signal: controller.signal,
    });
    if (!response.ok) {
      console.error(`Sheets webhook returned HTTP ${response.status}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error(`Sheets webhook failed: ${error.message}`);
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

export async function createQuote(body) {
  const lead = buildLead(body, await getProductsForQuote());
  if (!lead.cart.length || !lead.name || !lead.company || !lead.email || !lead.specification) {
    return {
      success: false,
      stored: false,
      detail: "A quote needs a product, company, contact, and specification.",
    };
  }

  const row = leadToSheetsRow(lead);
  const sheetsQueued = persistLeadBestEffort(lead, row);
  let stored = false;
  try {
    stored = await saveLeadRecord(lead);
  } catch (error) {
    console.error(`Lead store failed: ${error.message}`);
  }
  const sheetsWebhook = await postLeadToSheetsWebhook(row);
  const saved = stored || sheetsWebhook || sheetsQueued;
  let emailed = false;
  if (saved) {
    try {
      emailed = await sendQuoteEmail(lead);
    } catch (error) {
      console.error(`Quote email failed: ${error.message}`);
    }
  }
  if (saved) {
    try {
      await saveFunnelEvent({ name: "rfq_submit", path: "/rfq-cart", items: lead.cart.length });
    } catch (error) {
      console.error(`Funnel event failed: ${error.message}`);
    }
  }
  return {
    success: saved,
    stored: saved,
    lead_id: lead.lead_id,
    ref: lead.ref,
    sheets_queued: sheetsQueued,
    sheets_webhook: sheetsWebhook,
    emailed,
    detail: saved ? undefined : "Quote could not be saved",
  };
}
