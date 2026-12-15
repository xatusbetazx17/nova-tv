/* Nova TV - PayPal IPN worker (PREPARED, not deployed yet)
 *
 * Free automatic activation: deploy this as a Cloudflare Worker
 * (free plan), set the secrets below, then add
 *   &notify_url=https://<your-worker>.workers.dev/
 * to the subscription button in index.html (renderPlanSelection).
 * Until then activation stays semi-automatic (Ya pague -> Admin).
 *
 * Secrets (Cloudflare Worker settings, never in GitHub):
 *   FIREBASE_SERVICE_ACCOUNT  JSON of a Firebase service account
 *                             for project nova-tv-a7af8
 *   PAYPAL_RECEIVER_EMAIL     colladomarcelo11@gmail.com
 *
 * Flow: PayPal sends IPN -> we post it back to PayPal to verify
 * (VERIFIED) -> check receiver + amount -> extend paidUntil in
 * Firestore users/{custom} where custom = Nova uid sent by the app.
 */
const PLAN_DAYS = { "4.99": 30, "12.99": 90, "39.99": 365 };

export default {
  async fetch(request, env) {
    if (request.method !== "POST") return new Response("ok");
    const body = await request.text();
    const params = new URLSearchParams(body);

    // 1) Verify with PayPal (IPN postback).
    const verify = await fetch("https://ipnpb.paypal.com/cgi-bin/webscr", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "cmd=_notify-validate&" + body,
    });
    if ((await verify.text()).trim() !== "VERIFIED")
      return new Response("invalid", { status: 400 });

    // 2) Only completed subscription payments to our Business email.
    const type = params.get("txn_type") || "";
    const status = params.get("payment_status") || "";
    const receiver = (params.get("receiver_email") || "").toLowerCase();
    const gross = params.get("mc_gross") || params.get("amount3") || "";
    const uid = params.get("custom") || "";
    if (receiver !== (env.PAYPAL_RECEIVER_EMAIL || "").toLowerCase())
      return new Response("receiver mismatch", { status: 400 });
    if (!uid || !PLAN_DAYS[gross]) return new Response("ignored");
    if (type !== "subscr_payment" || status !== "Completed")
      return new Response("ignored");

    // 3) Extend paidUntil in Firestore via REST + service account.
    const token = await googleToken(env.FIREBASE_SERVICE_ACCOUNT);
    const base =
      "https://firestore.googleapis.com/v1/projects/nova-tv-a7af8" +
      "/databases/(default)/documents/users/" + encodeURIComponent(uid);
    const headers = { Authorization: "Bearer " + token,
                      "Content-Type": "application/json" };
    const doc = await (await fetch(base, { headers })).json();
    const cur = doc.fields && doc.fields.paidUntil &&
      doc.fields.paidUntil.timestampValue;
    const from = Math.max(Date.now(), cur ? Date.parse(cur) : 0);
    const until = new Date(from + PLAN_DAYS[gross] * 86400000);
    await fetch(base + "?updateMask.fieldPaths=paidUntil" +
                "&updateMask.fieldPaths=active", {
      method: "PATCH", headers,
      body: JSON.stringify({ fields: {
        paidUntil: { timestampValue: until.toISOString() },
        active: { booleanValue: true },
      } }),
    });
    return new Response("ok");
  },
};

async function googleToken(serviceAccountJson) {
  const sa = JSON.parse(serviceAccountJson);
  const now = Math.floor(Date.now() / 1000);
  const enc = (o) => btoa(JSON.stringify(o))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unsigned = enc({ alg: "RS256", typ: "JWT" }) + "." + enc({
    iss: sa.client_email,
    scope: "https://www.googleapis.com/auth/datastore",
    aud: "https://oauth2.googleapis.com/token",
    iat: now, exp: now + 3600,
  });
  const key = await crypto.subtle.importKey("pkcs8",
    Uint8Array.from(atob(sa.private_key
      .replace(/-----[^-]+-----/g, "").replace(/\s/g, "")),
      (c) => c.charCodeAt(0)),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key,
    new TextEncoder().encode(unsigned));
  const jwt = unsigned + "." + btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer" +
          "&assertion=" + jwt,
  });
  return (await res.json()).access_token;
}
