// Feedback Worker helpers (Nov 25): split out of feedback.mjs because Cloudflare treats every named export of the
// Worker's main file as an entry point and refuses plain values (wrangler dev: "Incorrect type for map entry 'MAX_BODY_BYTES'").
// Cloudflare Worker: anonymous feedback endpoint (/api/feedback) for nastyplot.org.
// Accepts ONLY POST JSON {text <= 2000, page <= 40, kind <= 20} + Turnstile token in header `CF-Turnstile-Response` (or `X-Turnstile-Token`).
// Stores ONLY (at, page, kind, text) in D1 — NEVER IP, user-agent, headers, cookies, or viewer IDs.
const ALLOWED_KINDS = new Set(['bug', 'confusing', 'idea', 'like', 'mistake']);

// ---------- server-side guards (Nov 25): size, origin, and no contact details kept ----------
// Size: the body is read as text with a hard cap BEFORE JSON parsing, so a huge or never-ending body is refused early
// (Content-Length can be missing or wrong, so it is checked and then the real byte count is checked too). 16 KB is far above
// the largest valid body (2,000 characters of text, up to 4 bytes each in UTF-8, plus the JSON around it).
export const MAX_BODY_BYTES = 16384;
// Origin: browsers send Origin on every POST, so a request from another site carries that site's Origin and is refused.
// A request with no Origin at all (not a browser) still needs a valid Turnstile token. Set REQUIRE_ORIGIN = "1" to refuse
// those too. ALLOWED_ORIGINS (comma-separated) overrides the list below.
export const DEFAULT_ORIGINS = ['https://nastyplot.org', 'https://www.nastyplot.org'];
export function originAllowed(request, env = {}) {
  const list = typeof env.ALLOWED_ORIGINS === 'string' && env.ALLOWED_ORIGINS.trim()
    ? env.ALLOWED_ORIGINS.split(',').map(s => s.trim().replace(/\/+$/, '')).filter(Boolean) : DEFAULT_ORIGINS;
  const origin = request.headers.get('Origin'), site = request.headers.get('Sec-Fetch-Site');
  if (site && site !== 'same-origin' && site !== 'none') return false; // a browser says another site sent it
  /* Rook, Dec 2 (NP Watch: Dec 1's fix still let 0 Safari/Firefox counts through): the site sends Referrer-Policy: no-referrer, so
     Firefox and WebKit send a same-origin sendBeacon (a no-cors POST) with `Origin: null` and no Referer, as the Fetch spec says
     ("append a request Origin header", step 3.1). null is opaque: it never matches our list, so it gets the same two checks as a
     missing Origin below, and is refused otherwise even when REQUIRE_ORIGIN is off. */
  const isNull = origin === 'null';
  if (origin == null || origin === '' || isNull) {
    if (env.REQUIRE_ORIGIN !== '1' && !isNull) return true;
    /* Rook, Dec 1 (NP Watch: 403s on /api/count from real Firefox and Safari, 0 of their counts got through): some browsers send a
       same-origin beacon with no Origin header. Let it through when the browser itself says same-origin (Sec-Fetch-Site, which a page
       cannot set) or its Referer is one of our pages. Bare scripts send neither and stay refused; the rate limits stay the main guard. */
    if (site === 'same-origin') return true;
    const ref = request.headers.get('Referer');
    try { if (ref && list.includes(new URL(ref).origin)) return true; } catch (e) { /* not a URL: refused below */ }
    return false;
  }
  return list.includes(origin.replace(/\/+$/, ''));
}
// Privacy page row 3 (Sim's approved words): feedback is deleted after 180 days. Runs once a day (wrangler.toml [triggers]);
// 'at' is the date only (YYYY-MM-DD, UTC), so text dates compare correctly.
export const KEEP_DAYS = 180;
export const PURGE_SQL = 'DELETE FROM feedback WHERE at < ?';
export const purgeCutoff = (now = Date.now()) => new Date(now - KEEP_DAYS * 864e5).toISOString().slice(0, 10);
export async function readCapped(request, max = MAX_BODY_BYTES) {
  const len = request.headers.get('Content-Length');
  if (len != null && len !== '' && (!/^\d+$/.test(len) || +len > max)) return {tooBig: true};
  if (!request.body) return {text: ''};
  const reader = request.body.getReader(), parts = []; let n = 0;
  for (;;) { const {done, value} = await reader.read(); if (done) break;
    n += value.byteLength; if (n > max) { try { await reader.cancel(); } catch (e) {} return {tooBig: true}; }
    parts.push(value); }
  const buf = new Uint8Array(n); let o = 0; for (const p of parts) { buf.set(p, o); o += p.byteLength; }
  return {text: new TextDecoder().decode(buf)};
}
// Contact details: kids use the site, so feedback never stores an email address or a phone number, even one typed into the
// text by mistake. They are replaced before storing; everything else in the message is kept as typed.
// Emails: plain (name@site.com) and spelled out (name at gmail dot com, name(at)site(dot)org, name [at] site [dot] net).
const TLD = '(?:com|net|org|edu|gov|io|co|uk|us|ca|au|de|fr|es|it|nl|jp|br|me|info|biz|app|dev|gg)';
const AT = '(?:@|\\s*[\\(\\[\\{]\\s*at\\s*[\\)\\]\\}]\\s*|\\s+at\\s+)', DOT = '(?:\\.|\\s*[\\(\\[\\{]\\s*dot\\s*[\\)\\]\\}]\\s*|\\s+dot\\s+)';
const EMAIL_RE = new RegExp(`[a-z0-9][a-z0-9._%+-]*${AT}[a-z0-9-]+(?:${DOT}[a-z0-9-]+)*${DOT}${TLD}\\b`, 'gi');
const EMAIL_PLAIN_RE = /[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi;
// Phones: a run of digits with phone separators (space, dash, dot, brackets, a leading +) holding 10 to 15 digits, or a
// local 7-digit number written 555-1234 / 555.1234. Commas and slashes are not phone separators, so "13,631", "252/4/0" and
// stat spreads stay. A run of plain numbers with spaces can look like a phone and is removed too: losing a number is safer
// than keeping a phone number.
const PHONE_RE = /(?:\+\s?)?(?:\(\s?\d+\s?\)[\s.-]?)?\d(?:[\s.()-]{0,3}\d){9,14}(?!\d)/g;
const PHONE7_RE = /(?<![\d.,/])\b\d{3}[-.]\d{4}\b(?![\d.,/%])/g;
// @handles (Kip job 34 #2): the same rule as the page's fbScrub (53-feedback-data.js), so the promise on the Privacy page holds
// even for a message that didn't come through our page. Runs after the email rules (an email's @ is gone by then).
const HANDLE_RE = /(^|[\s(\[{"'])@[A-Za-z0-9_.]{2,}/g;
export function scrubContact(text) {
  let t = String(text || ''), emails = 0, phones = 0;
  t = t.replace(EMAIL_RE, () => { emails++; return '[email removed]'; }).replace(EMAIL_PLAIN_RE, () => { emails++; return '[email removed]'; });
  t = t.replace(PHONE_RE, m => { const d = m.replace(/\D/g, '').length; if (d < 10 || d > 15) return m; phones++; return '[phone removed]'; });
  t = t.replace(PHONE7_RE, () => { phones++; return '[phone removed]'; });
  let handles = 0; t = t.replace(HANDLE_RE, (m, a) => { handles++; return a + '[handle removed]'; });
  return {text: t, emails, phones, handles};
}

// Turnstile (launch review S1/S2, Nov 25): a token only counts if Cloudflare says it is good AND it was made on our own site for
// the feedback form (hostname + action), so a token solved on another site that uses our public site key is refused.
export const TS_ACTION = 'feedback';
export const DEFAULT_TS_HOSTS = ['nastyplot.org', 'www.nastyplot.org'];
export function turnstileOk(j, env = {}) {
  const hosts = typeof env.TURNSTILE_HOSTNAMES === 'string' && env.TURNSTILE_HOSTNAMES.trim()
    ? env.TURNSTILE_HOSTNAMES.split(',').map(s => s.trim()).filter(Boolean) : DEFAULT_TS_HOSTS;
  return !!(j && j.success === true && hosts.includes(j.hostname) && j.action === TS_ACTION);
}
export async function verifyTurnstile(token, secret, fetchImpl = fetch, env = {}, remoteip = '') {
  if (!token || typeof token !== 'string' || token.length > 2048 || !secret) return false;
  try { /* Kip job 34 #5: a network error or a non-JSON answer from Cloudflare counts as "not verified" (403), never a crash */
  const params = {secret, response: token};
  if (remoteip && typeof remoteip === 'string') params.remoteip = remoteip.trim();
  const r = await fetchImpl('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: new URLSearchParams(params).toString(),
  });
  if (!r.ok) return false;
  const j = await r.json();
  return turnstileOk(j, env);
  } catch (e) { return false; }
}
// M24 (audit L-4): rate-limit key for /api/count — /64 prefix for IPv6 (so rotating host bits in one household/ISP block can't
// bypass the limit), full address for IPv4. Held only in memory for Cloudflare's rate limiter; never stored or logged.
export function rateKey(ip) {
  if (!ip || typeof ip !== 'string') return 'unknown';
  const s = ip.trim();
  if (!s) return 'unknown';
  const v4m = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(s);
  if (v4m) return v4m[1];
  if (!s.includes(':')) return s;
  const halves = s.split('::');
  if (halves.length > 2) return s;
  const left = halves[0] ? halves[0].split(':') : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const fill = halves.length === 2 ? 8 - (left.length + right.length) : 0;
  if (fill < 0 || left.length + fill + right.length !== 8) return s;
  const groups = [...left, ...Array(fill).fill('0'), ...right];
  if (groups.some(g => !/^[0-9a-f]{1,4}$/i.test(g))) return s;
  return groups.slice(0, 4).map(g => g.toLowerCase().padStart(4, '0')).join(':') + '/64';
}

export function validateFeedback(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return {error: 'Invalid JSON body'};
  const keys = Object.keys(body);
  if (keys.some(k => k !== 'text' && k !== 'page' && k !== 'kind')) return {error: 'Unexpected fields'};
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const page = typeof body.page === 'string' ? body.page.trim() : '';
  const kind = typeof body.kind === 'string' ? body.kind.trim() : '';
  if (text.length < 3 || text.length > 2000) return {error: 'text must be 3..2000 chars'};
  /* the page you came from: a normalised route or pokemon=<slug>; anything else (or anything with contact info) becomes "other" so a player's note is never lost (M18, outside audit M-1) */
  const cleanPage = /^(?:[a-z0-9-]{1,30}|pokemon=[a-z0-9-]{1,40})$/.test(page) && scrubContact(page).text === page ? page : 'other';
  if (!kind || kind.length > 20 || !ALLOWED_KINDS.has(kind)) return {error: 'invalid kind'};
  return {ok: {text, page: cleanPage, kind}};
}


// ---------- anonymous counts (/api/count, Nov 25; queue item 4: marketing's baseline from the quiet launch) ----------
// The page sends {"k":"teamcheck"} when a full team gets its Strength Score (once per distinct six per page load, decided in the
// browser). Only a daily total is kept: one row per (day, event name) with n = n + 1. No IP, user agent, headers, cookies, referrer,
// time of day or any id is read or stored. Event names come from this allow-list; anything else is refused.
export const COUNT_KEYS = new Set(['teamcheck']);
// the largest valid body is 17 bytes ({"k":"teamcheck"}); 256 leaves room for spaces and a longer future name, nothing more
export const COUNT_MAX_BYTES = 256;
export function validateCount(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return {error: 'Invalid JSON body'};
  const keys = Object.keys(body);
  if (keys.length !== 1 || keys[0] !== 'k') return {error: 'Unexpected fields'};
  if (typeof body.k !== 'string' || !COUNT_KEYS.has(body.k)) return {error: 'invalid k'};
  return {ok: {k: body.k}};
}
export const COUNT_SQL = 'INSERT INTO counts (day, k, n) VALUES (?, ?, 1) ON CONFLICT(day, k) DO UPDATE SET n = n + 1';
