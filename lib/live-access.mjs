/**
 * Private live dashboard. Sign-in links and sessions are HMAC tokens.
 * Only the company owner and Pavan can receive a link or read the counts.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { Resend } from "resend";

export const LIVE_ALLOWLIST = ["badari@abracerabra.com", "shantzapav@gmail.com"];

const COOKIE = "abra_live";
const LINK_MS = 15 * 60 * 1000;
const SESSION_MS = 12 * 60 * 60 * 1000;

export function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

export function isLiveOwner(email) {
  return LIVE_ALLOWLIST.includes(normalizeEmail(email));
}

function secret() {
  return String(process.env.LIVE_SESSION_SECRET || "").trim();
}

function sign(payload) {
  const key = secret();
  if (!key) return "";
  return createHmac("sha256", key).update(payload).digest("base64url");
}

function pack(email, exp) {
  const payload = `${normalizeEmail(email)}|${exp}`;
  const sig = sign(payload);
  if (!sig) return "";
  return Buffer.from(`${payload}|${sig}`, "utf8").toString("base64url");
}

function unpack(token, now = Date.now()) {
  if (!token || !secret()) return null;
  let raw = "";
  try {
    raw = Buffer.from(String(token), "base64url").toString("utf8");
  } catch {
    return null;
  }
  const splitAt = raw.lastIndexOf("|");
  if (splitAt <= 0) return null;
  const payload = raw.slice(0, splitAt);
  const sig = raw.slice(splitAt + 1);
  const expected = sign(payload);
  const actual = Buffer.from(sig);
  const wanted = Buffer.from(expected);
  if (actual.length !== wanted.length || !timingSafeEqual(actual, wanted)) return null;
  const sep = payload.lastIndexOf("|");
  if (sep <= 0) return null;
  const email = normalizeEmail(payload.slice(0, sep));
  const exp = Number(payload.slice(sep + 1));
  if (!isLiveOwner(email) || !Number.isFinite(exp) || exp < now) return null;
  return { email, exp };
}

export function createSignInToken(email, now = Date.now()) {
  if (!isLiveOwner(email)) return "";
  return pack(email, now + LINK_MS);
}

export function readSignInToken(token, now = Date.now()) {
  const session = unpack(token, now);
  if (!session || session.exp - now > LINK_MS + 5000) return null;
  return session;
}

export function createSessionToken(email, now = Date.now()) {
  if (!isLiveOwner(email)) return "";
  return pack(email, now + SESSION_MS);
}

export function readSessionToken(token, now = Date.now()) {
  const session = unpack(token, now);
  if (!session || session.exp - now > SESSION_MS + 5000) return null;
  return session;
}

function cookieValue(header) {
  const parts = String(header || "").split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(`${COOKIE}=`)) {
      return decodeURIComponent(trimmed.slice(COOKIE.length + 1));
    }
  }
  return "";
}

export function sessionFromRequest(request) {
  return readSessionToken(cookieValue(request.headers.get("cookie")));
}

export function sessionCookie(email, secure) {
  const token = createSessionToken(email);
  if (!token) return "";
  const flag = secure ? "; Secure" : "";
  return `${COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${SESSION_MS / 1000}${flag}`;
}

export function clearSessionCookie(secure) {
  const flag = secure ? "; Secure" : "";
  return `${COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${flag}`;
}

export function requestIsSecure(request) {
  const proto = request.headers.get("x-forwarded-proto") || "";
  return proto.split(",")[0].trim() === "https" || request.url.startsWith("https:");
}

export async function sendLiveSignIn(email) {
  const token = createSignInToken(email);
  const apiKey = String(process.env.RESEND_API_KEY || "").trim();
  const domain = String(process.env.RESEND_EMAIL_DOMAIN || "abracerabra.com").trim();
  if (!token || !apiKey) return false;
  const link = `https://www.abracerabra.com/live?t=${encodeURIComponent(token)}`;
  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: `Abracerabra <quotes@${domain}>`,
    to: [normalizeEmail(email)],
    subject: "Your Abracerabra live dashboard link",
    text: `Open the live dashboard (this link expires in 15 minutes):\n${link}\n\nIf you did not ask for this, ignore the message.`,
    html: `<p>Open the live dashboard. This link expires in 15 minutes.</p><p><a href="${link}">Open the live dashboard</a></p><p>If you did not ask for this, ignore the message.</p>`,
  });
  if (error) {
    console.error(`Live sign-in email failed: ${error.message || error.name || "unknown error"}`);
    return false;
  }
  return true;
}
