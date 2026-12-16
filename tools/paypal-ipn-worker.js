/* Nova TV - PayPal IPN worker (deployed on Cloudflare, free plan)
 * Live at https://nova-paypal-ipn.xatusbetazx17.workers.dev/
 * index.html sends it as notify_url on the PayPal subscription
 * button (renderPlanSelection), so completed subscription payments
 * activate the Nova account automatically.
 *
 * Secrets (Cloudflare Worker settings, never in GitHub):
 *   FIREBASE_SERVICE_ACCOUNT  JSON of a Firebase service account
 *                             for project nova-tv-a7af8
 *   PAYPAL_RECEIVER_EMAIL     colladomarcelo11@gmail.com
 *   OFF_PASSWORD              Open Food Facts global app account
 *                             novasaludapp (Nova Salud /off-add)
 *
 * Also POST /push (v1.7.7): admin-only push send, see handlePush.
 *
 * Flow: PayPal sends IPN -> we post it back to PayPal to verify
 * (VERIFIED) -> check receiver + amount -> extend paidUntil in
 * Firestore users/{custom} where custom = Nova uid sent by the app.
 */
const PLAN_DAYS = { "4.99": 30, "12.99": 90, "39.99": 365 };

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === "/push")
      return handlePush(request, env);
    if (new URL(request.url).pathname === "/off-add")
      return handleOffAdd(request, env);
    if (new URL(request.url).pathname === "/trial-followup")
      return handleTrialFollowup(request, env);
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
  // Daily cron (wrangler.toml [triggers]): trial-expiry follow-up.
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runTrialFollowup(env, { dryRun: false }));
  },
};

async function googleToken(serviceAccountJson, scope) {
  const sa = JSON.parse(serviceAccountJson);
  const now = Math.floor(Date.now() / 1000);
  const enc = (o) => btoa(JSON.stringify(o))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unsigned = enc({ alg: "RS256", typ: "JWT" }) + "." + enc({
    iss: sa.client_email,
    scope: scope || "https://www.googleapis.com/auth/datastore",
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

/* ---- v1.7.7 push notifications (admin send) ----
 * POST /push  {title, body}  Authorization: Bearer <Firebase ID token>
 * Verifies the ID token signature against Google's securetoken JWKS,
 * requires aud = nova-tv-a7af8 and email = admin, then sends FCM
 * HTTP v1 to every token in Firestore pushTokens/{uid}/devices,
 * pruning tokens FCM reports as unregistered/invalid.
 * CORS: only https://nova-tv-a7af8.web.app */
const PUSH_ADMIN_EMAIL = "xatusbetazx17@gmail.com";
const PUSH_ORIGIN = "https://nova-tv-a7af8.web.app";

function pushCors(extra) {
  return Object.assign({
    "Access-Control-Allow-Origin": PUSH_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Content-Type": "application/json",
  }, extra || {});
}
function b64urlToBytes(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
async function verifyAdminIdToken(idToken) {
  const parts = idToken.split(".");
  if (parts.length !== 3) return false;
  const header = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[0])));
  const payload = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[1])));
  const now = Math.floor(Date.now() / 1000);
  if (payload.aud !== "nova-tv-a7af8") return false;
  if (payload.iss !== "https://securetoken.google.com/nova-tv-a7af8") return false;
  if (!payload.exp || payload.exp < now) return false;
  if ((payload.email || "").toLowerCase() !== PUSH_ADMIN_EMAIL) return false;
  const jwks = await (await fetch(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
  )).json();
  const jwk = (jwks.keys || []).find((k) => k.kid === header.kid);
  if (!jwk) return false;
  const key = await crypto.subtle.importKey("jwk", jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  return crypto.subtle.verify("RSASSA-PKCS1-v1_5", key,
    b64urlToBytes(parts[2]),
    new TextEncoder().encode(parts[0] + "." + parts[1]));
}
async function handlePush(request, env) {
  if (request.method === "OPTIONS")
    return new Response(null, { status: 204, headers: pushCors() });
  if (request.method !== "POST")
    return new Response(JSON.stringify({ error: "method" }),
      { status: 405, headers: pushCors() });
  const auth = request.headers.get("Authorization") || "";
  const idToken = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  let isAdmin = false;
  try { isAdmin = idToken && await verifyAdminIdToken(idToken); } catch (e) {}
  if (!isAdmin)
    return new Response(JSON.stringify({ error: "unauthorized" }),
      { status: 401, headers: pushCors() });
  let data;
  try { data = await request.json(); } catch (e) { data = {}; }
  const title = String(data.title || "").slice(0, 80).trim();
  const body = String(data.body || "").slice(0, 240).trim();
  if (!title || !body)
    return new Response(JSON.stringify({ error: "title/body required" }),
      { status: 400, headers: pushCors() });

  const token = await googleToken(env.FIREBASE_SERVICE_ACCOUNT,
    "https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging");
  const headers = { Authorization: "Bearer " + token,
                    "Content-Type": "application/json" };
  // All device tokens (collection group query).
  const q = await fetch(
    "https://firestore.googleapis.com/v1/projects/nova-tv-a7af8" +
    "/databases/(default)/documents:runQuery",
    { method: "POST", headers, body: JSON.stringify({ structuredQuery: {
        from: [{ collectionId: "devices", allDescendants: true }],
        limit: 1000 } }) });
  const rows = await q.json();
  const devices = (Array.isArray(rows) ? rows : [])
    .filter((r) => r.document && r.document.fields && r.document.fields.token)
    .map((r) => ({ name: r.document.name,
                   token: r.document.fields.token.stringValue }));

  let sent = 0, failed = 0, pruned = 0;
  for (const d of devices) {
    const res = await fetch(
      "https://fcm.googleapis.com/v1/projects/nova-tv-a7af8/messages:send",
      { method: "POST", headers, body: JSON.stringify({ message: {
          token: d.token,
          notification: { title, body },
          webpush: { fcm_options: { link: PUSH_ORIGIN + "/" },
                     notification: { icon: PUSH_ORIGIN + "/icon.png" } },
        } }) });
    if (res.ok) { sent++; continue; }
    failed++;
    const errText = await res.text();
    if (errText.includes("UNREGISTERED") || errText.includes("INVALID_ARGUMENT")) {
      const del = await fetch("https://firestore.googleapis.com/v1/" + d.name,
        { method: "DELETE", headers });
      if (del.ok) pruned++;
    }
  }
  return new Response(JSON.stringify({ sent, failed, pruned, total: devices.length }),
    { headers: pushCors() });
}
/* ---- end v1.7.7 push ---- */

/* ---- v1.7.8 automatic trial-expiry follow-up (Marcelo, Dec 16 2026:
 * "Haz las 3") ----
 * Daily Cloudflare Cron Trigger (see wrangler.toml / SEGUIMIENTO-
 * AUTOMATICO.md) runs runTrialFollowup(): finds users whose 3-day
 * trial ended in the last 14 days, who never paid (no paidUntil),
 * are not admin / free promoters / legacy-active, and have no
 * pending "Ya pagué" claim. Sends, at most ONCE per trial end:
 *   1) FCM push in the user's lang (26 languages), only if they
 *      opted in (pushTokens/{uid}/devices). No tokens = not marked,
 *      so a later opt-in inside the 14-day window still gets it.
 *   2) Email via Brevo (free plan) in ES/EN/PT, only if the
 *      BREVO_API_KEY + BREVO_SENDER_EMAIL secrets exist. Missing
 *      config = skipped and NOT marked, so it sends once Marcelo
 *      finishes the Brevo setup (steps in SEGUIMIENTO-AUTOMATICO.md).
 * Marks in users/{uid}: trialFollowupPushAt/For, trialFollowupEmailAt/For
 * (For = the trial-end ISO it was sent for; a new trial can be
 * followed up again). Service account writes bypass Firestore rules.
 * Manual test: POST /trial-followup with admin ID token and
 * {"dryRun":true} (default) — reports who WOULD get what, sends
 * nothing, marks nothing. {"dryRun":false} runs it for real. */
const FOLLOWUP_EXCLUDE_EMAILS = [
  "xatusbetazx17@gmail.com",      // admin
  "angely_nicol@hotmail.com",     // Nicol: free promoter, never nag
];
const FOLLOWUP_WINDOW_MS = 14 * 86400000;
const FOLLOWUP_PUSH = {
  es:["Tu prueba de Nova TV terminó","¿Te gustó? Sigue desde $4.99/mes. Toca para elegir tu plan o escríbenos por WhatsApp."],
  en:["Your Nova TV trial has ended","Did you like it? Keep watching from $4.99/month. Tap to pick your plan or message us on WhatsApp."],
  pt:["Seu teste do Nova TV terminou","Gostou? Continue a partir de $4.99/mês. Toque para escolher seu plano ou fale conosco no WhatsApp."],
  fr:["Votre essai Nova TV est terminé","Vous avez aimé ? Continuez dès 4,99 $/mois. Touchez pour choisir votre forfait ou écrivez-nous sur WhatsApp."],
  de:["Deine Nova-TV-Testphase ist vorbei","Hat es dir gefallen? Weiter geht es ab 4,99 $/Monat. Tippe, um deinen Plan zu wählen, oder schreib uns per WhatsApp."],
  it:["La tua prova di Nova TV è finita","Ti è piaciuta? Continua da 4,99 $/mese. Tocca per scegliere il piano o scrivici su WhatsApp."],
  nl:["Je Nova TV-proefperiode is afgelopen","Beviel het? Kijk verder vanaf $4,99/maand. Tik om je plan te kiezen of stuur ons een WhatsApp-bericht."],
  pl:["Twój okres próbny Nova TV się skończył","Podobało Ci się? Oglądaj dalej od 4,99 $/mies. Dotknij, aby wybrać plan, lub napisz do nas na WhatsApp."],
  ru:["Ваш пробный период Nova TV закончился","Понравилось? Продолжайте от 4,99 $/мес. Нажмите, чтобы выбрать план, или напишите нам в WhatsApp."],
  uk:["Ваш пробний період Nova TV завершився","Сподобалося? Продовжуйте від 4,99 $/міс. Торкніться, щоб обрати план, або напишіть нам у WhatsApp."],
  tr:["Nova TV deneme süreniz bitti","Beğendiniz mi? Ayda 4,99 $'dan devam edin. Planınızı seçmek için dokunun veya WhatsApp'tan yazın."],
  ar:["انتهت فترتك التجريبية في Nova TV","هل أعجبك؟ تابع من 4.99 دولار شهريًا. اضغط لاختيار خطتك أو راسلنا على واتساب."],
  he:["תקופת הניסיון שלך ב-Nova TV הסתיימה","אהבת? המשך מ-4.99 דולר לחודש. הקש לבחירת תוכנית או כתוב לנו בוואטסאפ."],
  fa:["دوره آزمایشی Nova TV شما تمام شد","پسندیدید؟ از ماهی ۴٫۹۹ دلار ادامه دهید. برای انتخاب طرح ضربه بزنید یا در واتس‌اپ پیام دهید."],
  ur:["آپ کی Nova TV آزمائش ختم ہو گئی","پسند آیا؟ ماہانہ 4.99 ڈالر سے جاری رکھیں۔ اپنا پلان منتخب کرنے کے لیے ٹیپ کریں یا واٹس ایپ پر پیغام بھیجیں۔"],
  hi:["आपका Nova TV ट्रायल खत्म हो गया","पसंद आया? $4.99/महीने से जारी रखें। अपना प्लान चुनने के लिए टैप करें या WhatsApp पर संदेश भेजें।"],
  bn:["আপনার Nova TV ট্রায়াল শেষ হয়েছে","ভালো লেগেছে? মাসে $4.99 থেকে চালিয়ে যান। প্ল্যান বেছে নিতে ট্যাপ করুন বা WhatsApp-এ মেসেজ করুন।"],
  "zh-CN":["您的 Nova TV 试用已结束","喜欢吗？每月 4.99 美元起继续观看。点按选择套餐，或通过 WhatsApp 联系我们。"],
  "zh-TW":["您的 Nova TV 試用已結束","喜歡嗎？每月 4.99 美元起繼續觀看。點按選擇方案，或透過 WhatsApp 聯絡我們。"],
  ja:["Nova TV の無料体験が終了しました","気に入りましたか？月額4.99ドルから続けられます。タップしてプランを選ぶか、WhatsAppでご連絡ください。"],
  ko:["Nova TV 무료 체험이 종료되었습니다","마음에 드셨나요? 월 $4.99부터 계속 시청하세요. 탭하여 요금제를 선택하거나 WhatsApp으로 문의하세요."],
  vi:["Dùng thử Nova TV của bạn đã kết thúc","Bạn có thích không? Tiếp tục từ 4,99 $/tháng. Chạm để chọn gói hoặc nhắn cho chúng tôi qua WhatsApp."],
  th:["ช่วงทดลองใช้ Nova TV ของคุณสิ้นสุดแล้ว","ชอบไหม? ดูต่อได้ตั้งแต่ $4.99/เดือน แตะเพื่อเลือกแพ็กเกจหรือส่งข้อความหาเราทาง WhatsApp"],
  id:["Masa coba Nova TV Anda telah berakhir","Suka? Lanjutkan mulai $4,99/bulan. Ketuk untuk memilih paket atau kirim pesan WhatsApp ke kami."],
  fil:["Tapos na ang trial mo sa Nova TV","Nagustuhan mo ba? Magpatuloy mula $4.99/buwan. I-tap para pumili ng plan o mag-message sa amin sa WhatsApp."],
  sw:["Jaribio lako la Nova TV limekwisha","Umeipenda? Endelea kuanzia $4.99/mwezi. Gusa kuchagua mpango wako au tutumie ujumbe WhatsApp."],
};
const FOLLOWUP_EMAIL = {
  es:{subject:"¿Te funcionó bien Nova TV?",
    text:"Hola, soy Marcelo, de Nova TV. Vi que empezaste tu prueba gratis y quería saber si te funcionó bien en tu TV o teléfono, o si necesitas ayuda para instalarla.\n\nTu prueba ya terminó. Si te gustó y quieres seguir, el plan es $4.99 al mes, $12.99 por 3 meses o $39.99 por 1 año, por la app y mi soporte. Puedes pagar desde la misma app en is.gd/novatvapp2 o escribirme por WhatsApp al 973-413-9653 y te activo enseguida.\n\nY si algo no te funcionó, dime qué te sale en la pantalla y lo revisamos. Gracias por probarla."},
  en:{subject:"Did Nova TV work well for you?",
    text:"Hi, this is Marcelo from Nova TV. I saw you started your free trial and wanted to check whether it worked well on your TV or phone, or if you need help installing it.\n\nYour trial has ended. If you liked it and want to keep watching, plans are $4.99/month, $12.99 for 3 months, or $39.99/year, for the app and my support. You can pay right in the app at is.gd/novatvapp2 or message me on WhatsApp at +1 973-413-9653 and I will activate you right away.\n\nAnd if something did not work, tell me what you see on screen and we will fix it together. Thanks for trying Nova TV."},
  pt:{subject:"O Nova TV funcionou bem para você?",
    text:"Olá, sou Marcelo, do Nova TV. Vi que você começou seu teste grátis e queria saber se funcionou bem na sua TV ou celular, ou se precisa de ajuda para instalar.\n\nSeu teste terminou. Se gostou e quer continuar, os planos são $4.99/mês, $12.99 por 3 meses ou $39.99/ano, pelo app e meu suporte. Você pode pagar no próprio app em is.gd/novatvapp2 ou me chamar no WhatsApp +1 973-413-9653 que ativo na hora.\n\nE se algo não funcionou, me diga o que aparece na tela e resolvemos juntos. Obrigado por testar o Nova TV."},
};
function fsField(doc, name){ return (doc.fields && doc.fields[name]) || null; }
function fsStr(doc, name){ const f = fsField(doc, name); return f && f.stringValue ? f.stringValue : ""; }
function fsBool(doc, name){ const f = fsField(doc, name); return !!(f && f.booleanValue); }
function fsMs(doc, name){
  const f = fsField(doc, name); if (!f) return 0;
  if (f.timestampValue) return Date.parse(f.timestampValue) || 0;
  if (f.integerValue) return Number(f.integerValue) || 0;
  if (f.doubleValue) return Number(f.doubleValue) || 0;
  return 0;
}
async function fsList(headers, collection){
  const out = []; let pageToken = "";
  do {
    const url = "https://firestore.googleapis.com/v1/projects/nova-tv-a7af8" +
      "/databases/(default)/documents/" + collection + "?pageSize=300" +
      (pageToken ? "&pageToken=" + encodeURIComponent(pageToken) : "");
    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error("Firestore list " + collection + " " + res.status);
    const j = await res.json();
    (j.documents || []).forEach((d) => out.push(d));
    pageToken = j.nextPageToken || "";
  } while (pageToken);
  return out;
}
async function fsPatchUser(headers, uid, fields){
  const mask = Object.keys(fields)
    .map((k) => "updateMask.fieldPaths=" + encodeURIComponent(k)).join("&");
  const res = await fetch(
    "https://firestore.googleapis.com/v1/projects/nova-tv-a7af8" +
    "/databases/(default)/documents/users/" + encodeURIComponent(uid) + "?" + mask,
    { method: "PATCH", headers, body: JSON.stringify({ fields }) });
  return res.ok;
}
async function runTrialFollowup(env, opts){
  const dryRun = !opts || opts.dryRun !== false;
  const now = (opts && opts.now) || Date.now();
  const token = await googleToken(env.FIREBASE_SERVICE_ACCOUNT,
    "https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging");
  const headers = { Authorization: "Bearer " + token,
                    "Content-Type": "application/json" };
  const users = await fsList(headers, "users");
  const claims = await fsList(headers, "paymentClaims").catch(() => []);
  const pendingClaimUids = new Set(claims
    .filter((c) => (fsStr(c, "status") || "pending") === "pending")
    .map((c) => fsStr(c, "uid")).filter(Boolean));
  const emailConfigured = !!(env.BREVO_API_KEY && env.BREVO_SENDER_EMAIL);
  const report = { dryRun, checked: users.length, eligible: [],
    pushSent: 0, pushNoTokens: 0, emailSent: 0,
    emailSkippedNoConfig: 0, emailConfigured, errors: [] };

  for (const doc of users) {
    const uid = doc.name.split("/").pop();
    const email = fsStr(doc, "email").toLowerCase();
    const paidUntil = fsMs(doc, "paidUntil");
    const created = fsMs(doc, "createdAt");
    const trialEnd = fsMs(doc, "trialEndsAt") || (created ? created + 3 * 86400000 : 0);
    if (!email || FOLLOWUP_EXCLUDE_EMAILS.includes(email)) continue;
    if (fsBool(doc, "freePromoter") || fsBool(doc, "noFollowup")) continue;
    if (paidUntil > 0) continue;              // paid before / active plan
    if (fsBool(doc, "active")) continue;      // legacy free activation
    if (!trialEnd || trialEnd > now) continue; // trial still running
    if (trialEnd < now - FOLLOWUP_WINDOW_MS) continue; // too old, don't blast
    if (pendingClaimUids.has(uid)) continue;  // already said "Ya pagué"
    const trialKey = new Date(trialEnd).toISOString();
    const lang = fsStr(doc, "lang") || "es";
    const needPush = fsStr(doc, "trialFollowupPushFor") !== trialKey;
    const needEmail = fsStr(doc, "trialFollowupEmailFor") !== trialKey;
    if (!needPush && !needEmail) continue;
    const entry = { uid, email, lang, trialEnd: trialKey,
                    push: needPush ? "pending" : "already",
                    emailSend: needEmail ? "pending" : "already" };
    report.eligible.push(entry);
    if (dryRun) {
      if (needEmail && !emailConfigured) entry.emailSend = "skipped-no-brevo-config";
      continue;
    }
    // 1) Push (only to opted-in devices).
    if (needPush) {
      try {
        const devices = await fsList(headers,
          "pushTokens/" + encodeURIComponent(uid) + "/devices")
          .catch(() => []);
        const tokens = devices.map((d) => ({ name: d.name, token: fsStr(d, "token") }))
          .filter((d) => d.token);
        if (!tokens.length) { entry.push = "no-tokens"; report.pushNoTokens++; }
        else {
          const msg = FOLLOWUP_PUSH[lang] || FOLLOWUP_PUSH.en;
          let okCount = 0;
          for (const d of tokens) {
            const res = await fetch(
              "https://fcm.googleapis.com/v1/projects/nova-tv-a7af8/messages:send",
              { method: "POST", headers, body: JSON.stringify({ message: {
                  token: d.token,
                  notification: { title: msg[0], body: msg[1] },
                  webpush: { fcm_options: { link: PUSH_ORIGIN + "/" },
                             notification: { icon: PUSH_ORIGIN + "/icon.png" } },
                } }) });
            if (res.ok) okCount++;
            else {
              const errText = await res.text();
              if (errText.includes("UNREGISTERED") || errText.includes("INVALID_ARGUMENT"))
                await fetch("https://firestore.googleapis.com/v1/" + d.name,
                  { method: "DELETE", headers }).catch(() => {});
            }
          }
          if (okCount > 0) {
            entry.push = "sent:" + okCount; report.pushSent++;
            await fsPatchUser(headers, uid, {
              trialFollowupPushAt: { timestampValue: new Date(now).toISOString() },
              trialFollowupPushFor: { stringValue: trialKey } });
          } else entry.push = "failed";
        }
      } catch (e) { entry.push = "error"; report.errors.push(email + " push: " + e.message); }
    }
    // 2) Email via Brevo (only when Marcelo's secrets exist).
    if (needEmail) {
      if (!emailConfigured) {
        entry.emailSend = "skipped-no-brevo-config";
        report.emailSkippedNoConfig++;
      } else {
        try {
          const mail = FOLLOWUP_EMAIL[lang] || FOLLOWUP_EMAIL.en;
          const res = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: { "api-key": env.BREVO_API_KEY,
                       "Content-Type": "application/json",
                       "Accept": "application/json" },
            body: JSON.stringify({
              sender: { name: env.BREVO_SENDER_NAME || "Nova TV",
                        email: env.BREVO_SENDER_EMAIL },
              replyTo: { email: "colladomarcelo11@gmail.com", name: "Marcelo - Nova TV" },
              to: [{ email }],
              subject: mail.subject,
              textContent: mail.text,
            }) });
          if (res.ok) {
            entry.emailSend = "sent"; report.emailSent++;
            await fsPatchUser(headers, uid, {
              trialFollowupEmailAt: { timestampValue: new Date(now).toISOString() },
              trialFollowupEmailFor: { stringValue: trialKey } });
          } else {
            entry.emailSend = "failed:" + res.status;
            report.errors.push(email + " email: Brevo " + res.status);
          }
        } catch (e) { entry.emailSend = "error"; report.errors.push(email + " email: " + e.message); }
      }
    }
  }
  return report;
}
async function handleTrialFollowup(request, env) {
  if (request.method === "OPTIONS")
    return new Response(null, { status: 204, headers: pushCors() });
  if (request.method !== "POST")
    return new Response(JSON.stringify({ error: "method" }),
      { status: 405, headers: pushCors() });
  const auth = request.headers.get("Authorization") || "";
  const idToken = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  let isAdmin = false;
  try { isAdmin = idToken && await verifyAdminIdToken(idToken); } catch (e) {}
  if (!isAdmin)
    return new Response(JSON.stringify({ error: "unauthorized" }),
      { status: 401, headers: pushCors() });
  let data;
  try { data = await request.json(); } catch (e) { data = {}; }
  const report = await runTrialFollowup(env, { dryRun: data.dryRun !== false });
  return new Response(JSON.stringify(report), { headers: pushCors() });
}
/* ---- end v1.7.8 trial follow-up ---- */

/* Nova Salud: add missing product directly to Open Food Facts.
 * POST /off-add JSON {code,name,brand,quantity,ingredients,lang,
 * nutriments:{kcal,fat,sat,carb,sugar,fiber,protein,salt} per 100g}
 * CORS only for Nova Salud. Password only in env.OFF_PASSWORD. */
const OFF_ORIGIN = "https://nova-salud-app.web.app";
function offJson(obj, status, origin) {
  const h = { "Content-Type": "application/json" };
  if (origin === OFF_ORIGIN) {
    h["Access-Control-Allow-Origin"] = OFF_ORIGIN;
    h["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    h["Access-Control-Allow-Headers"] = "Content-Type";
  }
  return new Response(JSON.stringify(obj), { status: status || 200, headers: h });
}
async function handleOffAdd(request, env) {
  const origin = request.headers.get("Origin") || "";
  if (request.method === "OPTIONS")
    return origin === OFF_ORIGIN ? offJson({ ok: true }, 200, origin)
                                 : offJson({ error: "origin" }, 403, origin);
  if (request.method !== "POST") return offJson({ error: "method" }, 405, origin);
  if (origin !== OFF_ORIGIN) return offJson({ error: "origin" }, 403, origin);
  if (!env.OFF_PASSWORD) return offJson({ error: "not_configured" }, 503, origin);
  let d;
  try { d = await request.json(); } catch { return offJson({ error: "json" }, 400, origin); }
  const code = String(d.code || "").replace(/\D/g, "");
  const name = String(d.name || "").trim().slice(0, 200);
  if (!/^\d{8,14}$/.test(code) || !name)
    return offJson({ error: "code_name_required" }, 400, origin);
  const n = d.nutriments || {};
  const num = v => (v == null || v === "" || isNaN(+v) || +v < 0 || +v > 1000) ? null : +v;
  const form = new URLSearchParams({
    code, user_id: "novasaludapp", password: env.OFF_PASSWORD,
    app_name: "NovaSalud", app_version: "1.1",
    comment: "Added via Nova Salud app",
    product_name: name,
  });
  const brand = String(d.brand || "").trim().slice(0, 100);
  const qty = String(d.quantity || "").trim().slice(0, 60);
  const ing = String(d.ingredients || "").trim().slice(0, 2000);
  if (brand) form.set("add_brands", brand);
  if (qty) form.set("quantity", qty);
  if (ing) form.set("ingredients_text", ing);
  const map = { kcal: "energy-kcal", fat: "fat", sat: "saturated-fat",
    carb: "carbohydrates", sugar: "sugars", fiber: "fiber",
    protein: "proteins", salt: "salt" };
  let anyNut = false;
  for (const k in map) {
    const v = num(n[k]);
    if (v != null) { form.set("nutriment_" + map[k], String(v));
      form.set("nutriment_" + map[k] + "_unit", k === "kcal" ? "kcal" : "g");
      anyNut = true; }
  }
  if (anyNut) form.set("nutrition_data_per", "100g");
  const r = await fetch("https://world.openfoodfacts.org/cgi/product_jqm2.pl", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": "NovaSalud/1.1 (xatusbetazx17@gmail.com)" },
    body: form.toString(),
  });
  const txt = await r.text();
  let ok = r.ok;
  try { const j = JSON.parse(txt); ok = ok && (j.status === 1 || j.status_verbose === "fields saved"); } catch {}
  return offJson({ ok, code }, ok ? 200 : 502, origin);
}
