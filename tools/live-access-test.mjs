import assert from "node:assert/strict";
import { LIVE_ALLOWLIST, createSessionToken, createSignInToken, isLiveOwner, readSessionToken, readSignInToken } from "../lib/live-access.mjs";

process.env.LIVE_SESSION_SECRET = "test-secret";

assert.equal(isLiveOwner("badari@abracerabra.com"), true);
assert.equal(isLiveOwner("  Shantzapav@gmail.com "), true);
assert.equal(isLiveOwner("visitor@example.com"), false);
assert.deepEqual(LIVE_ALLOWLIST, ["badari@abracerabra.com", "shantzapav@gmail.com"]);

for (const email of LIVE_ALLOWLIST) {
  const link = createSignInToken(email, 1_000_000);
  assert.ok(link);
  assert.equal(readSignInToken(link, 1_000_000)?.email, email);
  assert.equal(readSessionToken(link, 1_000_000)?.email, email);
  const session = createSessionToken(email, 1_000_000);
  assert.equal(readSessionToken(session, 1_000_000)?.email, email);
  assert.equal(readSignInToken(session, 1_000_000), null);
}

assert.equal(createSignInToken("visitor@example.com"), "");
const ownerLink = createSignInToken(LIVE_ALLOWLIST[0], 1_000_000);
assert.equal(readSignInToken(`${ownerLink}x`, 1_000_000), null);
assert.equal(readSignInToken(ownerLink, 1_000_000 + 16 * 60 * 1000), null);

console.log("live access ok");
