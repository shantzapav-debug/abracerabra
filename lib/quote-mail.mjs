/**
 * Emails a saved quote request to the Abracerabra inbox.
 * Resend sends from the verified project domain.
 */
import { Resend } from "resend";

export const QUOTE_NOTIFY_EMAIL = "badari@abracerabra.com";

export function formatQuoteEmail(lead) {
  const lines = (lead.cart || [])
    .map((item, index) => {
      const note = item.note ? ` — ${item.note}` : "";
      return `${index + 1}. ${item.name} × ${item.qty} ${item.unit || ""}${note}`.trim();
    })
    .join("\n");
  const delivery = lead.delivery || {};
  const deliveryLines = [
    delivery.address && `Address: ${delivery.address}`,
    delivery.landmark && `Landmark: ${delivery.landmark}`,
    delivery.location && `Location: ${delivery.location}`,
    delivery.mode_of_transport && `Transport: ${delivery.mode_of_transport}`,
    delivery.preferred_delivery_date && `Preferred date: ${delivery.preferred_delivery_date}`,
    delivery.notes && `Notes: ${delivery.notes}`,
  ].filter(Boolean);

  const text = [
    `New quote request ${lead.ref}`,
    "",
    `Company: ${lead.company}`,
    `Name: ${lead.name}`,
    `Email: ${lead.email}`,
    `Mobile: ${lead.mobile}`,
    `Place: ${[lead.city, lead.state, lead.country].filter(Boolean).join(", ")}`,
    "",
    "Specification:",
    lead.specification || "",
    "",
    "Items:",
    lines || "(none)",
    "",
    deliveryLines.length ? `Delivery:\n${deliveryLines.join("\n")}` : "Delivery: not provided",
    "",
    `Lead ID: ${lead.lead_id}`,
  ].join("\n");

  return {
    subject: `Quote request ${lead.ref} from ${lead.company || lead.name}`,
    text,
  };
}

export async function sendQuoteEmail(lead) {
  const apiKey = String(process.env.RESEND_API_KEY || "").trim();
  const domain = String(process.env.RESEND_EMAIL_DOMAIN || "abracerabra.com").trim();
  if (!apiKey) {
    console.error("Quote email skipped: RESEND_API_KEY is not set");
    return false;
  }

  const resend = new Resend(apiKey);
  const message = formatQuoteEmail(lead);
  const { error } = await resend.emails.send({
    from: `Abracerabra <quotes@${domain}>`,
    to: [QUOTE_NOTIFY_EMAIL],
    replyTo: lead.email || undefined,
    subject: message.subject,
    text: message.text,
  });
  if (error) {
    console.error(`Quote email failed: ${error.message || error.name || "unknown error"}`);
    return false;
  }
  return true;
}
