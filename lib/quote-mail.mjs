/**
 * Emails a saved quote request to the Abracerabra inbox.
 * Resend sends from the verified project domain.
 */
import { Resend } from "resend";

export const QUOTE_NOTIFY_EMAIL = "badari@abracerabra.com";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function show(value) {
  const text = String(value ?? "").trim();
  return text || "—";
}

function formatWhen(iso) {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return "—";
  return `${new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(date)} IST`;
}

function detailRows(pairs) {
  return pairs
    .map(
      ([label, value]) => `<tr>
        <td style="padding:8px 12px;border-bottom:1px solid #e6e6e6;width:34%;color:#616161;font-size:13px;">${escapeHtml(label)}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #e6e6e6;font-size:14px;color:#212121;">${value}</td>
      </tr>`,
    )
    .join("");
}

function section(title, rowsHtml) {
  return `<tr><td style="padding:22px 24px 0;">
    <div style="font-size:13px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#00558c;margin-bottom:8px;">${escapeHtml(title)}</div>
    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #d0d5d2;border-collapse:collapse;">
      ${rowsHtml}
    </table>
  </td></tr>`;
}

export function formatQuoteEmail(lead) {
  const delivery = lead.delivery || {};
  const items = Array.isArray(lead.cart) ? lead.cart : [];
  const place = [lead.city, lead.state, lead.country].filter(Boolean).join(", ");
  const itemRows = items.length
    ? items
        .map(
          (item, index) => `<tr>
            <td style="padding:8px 12px;border-bottom:1px solid #e6e6e6;font-size:14px;">${index + 1}</td>
            <td style="padding:8px 12px;border-bottom:1px solid #e6e6e6;font-size:14px;">${escapeHtml(show(item.name))}<div style="color:#616161;font-size:12px;">${escapeHtml(show(item.product_id))}</div></td>
            <td style="padding:8px 12px;border-bottom:1px solid #e6e6e6;font-size:14px;">${escapeHtml(String(item.qty ?? "—"))}</td>
            <td style="padding:8px 12px;border-bottom:1px solid #e6e6e6;font-size:14px;">${escapeHtml(show(item.unit))}</td>
            <td style="padding:8px 12px;border-bottom:1px solid #e6e6e6;font-size:14px;">${escapeHtml(item.moq ? String(item.moq) : "—")}</td>
            <td style="padding:8px 12px;border-bottom:1px solid #e6e6e6;font-size:14px;">${escapeHtml(show(item.note))}</td>
          </tr>`,
        )
        .join("")
    : `<tr><td colspan="6" style="padding:12px;font-size:14px;">No products were included.</td></tr>`;

  const html = `<!DOCTYPE html>
<html>
<body style="margin:0;background:#f4f4f4;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:24px 12px;">
    <tr><td align="center">
      <table width="640" cellpadding="0" cellspacing="0" style="max-width:640px;width:100%;background:#ffffff;border:1px solid #d0d5d2;">
        <tr><td style="background:#00385f;color:#ffffff;padding:22px 24px;">
          <div style="font-family:Arial,sans-serif;font-size:12px;letter-spacing:0.14em;">ABRACERABRA</div>
          <div style="font-family:Arial,sans-serif;font-size:22px;font-weight:700;margin-top:8px;">New quote request</div>
          <div style="font-family:Arial,sans-serif;font-size:14px;margin-top:6px;">${escapeHtml(show(lead.ref))} · ${escapeHtml(formatWhen(lead.created_at))}</div>
        </td></tr>
        ${section("Who requested", detailRows([
          ["Company", escapeHtml(show(lead.company))],
          ["Name", escapeHtml(show(lead.name))],
          ["Email", lead.email ? `<a href="mailto:${escapeHtml(lead.email)}" style="color:#00558c;">${escapeHtml(lead.email)}</a>` : "—"],
          ["Mobile", escapeHtml(show(lead.mobile))],
          ["City", escapeHtml(show(lead.city))],
          ["State", escapeHtml(show(lead.state))],
          ["Country", escapeHtml(show(lead.country))],
          ["Location", escapeHtml(show(place))],
        ]))}
        ${section("Specification", `<tr><td style="padding:12px;font-size:14px;line-height:1.5;white-space:pre-wrap;">${escapeHtml(show(lead.specification))}</td></tr>`)}
        <tr><td style="padding:22px 24px 0;">
          <div style="font-family:Arial,sans-serif;font-size:13px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#00558c;margin-bottom:8px;">Requested products</div>
          <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #d0d5d2;border-collapse:collapse;font-family:Arial,sans-serif;">
            <tr style="background:#e7f1f8;">
              <th align="left" style="padding:8px 12px;font-size:12px;">#</th>
              <th align="left" style="padding:8px 12px;font-size:12px;">Product</th>
              <th align="left" style="padding:8px 12px;font-size:12px;">Qty</th>
              <th align="left" style="padding:8px 12px;font-size:12px;">Unit</th>
              <th align="left" style="padding:8px 12px;font-size:12px;">MOQ</th>
              <th align="left" style="padding:8px 12px;font-size:12px;">Line note</th>
            </tr>
            ${itemRows}
          </table>
        </td></tr>
        ${section("Delivery", detailRows([
          ["Address", escapeHtml(show(delivery.address))],
          ["Landmark", escapeHtml(show(delivery.landmark))],
          ["City, state, PIN", escapeHtml(show(delivery.location))],
          ["Transport", escapeHtml(show(delivery.mode_of_transport))],
          ["Preferred date", escapeHtml(show(delivery.preferred_delivery_date))],
          ["Notes", escapeHtml(show(delivery.notes))],
        ]))}
        <tr><td style="padding:18px 24px 22px;font-family:Arial,sans-serif;font-size:12px;color:#616161;">
          Lead ID: ${escapeHtml(show(lead.lead_id))}<br>
          Reply to this message to reach the buyer.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = [
    `New quote request ${show(lead.ref)}`,
    `Received: ${formatWhen(lead.created_at)}`,
    "",
    `Company: ${show(lead.company)}`,
    `Name: ${show(lead.name)}`,
    `Email: ${show(lead.email)}`,
    `Mobile: ${show(lead.mobile)}`,
    `Location: ${show(place)}`,
    "",
    "Specification:",
    show(lead.specification),
    "",
    "Products:",
    items.map((item, index) => `${index + 1}. ${show(item.name)} | qty ${item.qty} ${show(item.unit)} | MOQ ${show(item.moq)} | ${show(item.note)}`).join("\n") || "None",
    "",
    `Address: ${show(delivery.address)}`,
    `Landmark: ${show(delivery.landmark)}`,
    `Delivery location: ${show(delivery.location)}`,
    `Transport: ${show(delivery.mode_of_transport)}`,
    `Preferred date: ${show(delivery.preferred_delivery_date)}`,
    `Delivery notes: ${show(delivery.notes)}`,
    "",
    `Lead ID: ${show(lead.lead_id)}`,
  ].join("\n");

  return {
    subject: `Quote request ${lead.ref || ""} from ${lead.company || lead.name || "a buyer"}`.trim(),
    text,
    html,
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
    html: message.html,
  });
  if (error) {
    console.error(`Quote email failed: ${error.message || error.name || "unknown error"}`);
    return false;
  }
  return true;
}
