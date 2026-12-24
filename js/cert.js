/* AVI · Certificados verificáveis (assinatura digital ECDSA P-256, Web Crypto).
   Pedido (AVI-P1.…): criado no aparelho do estudante e enviado à AVI pelo próprio estudante.
   Certificado (AVI1.…): dados + assinatura da AVI. Qualquer pessoa o verifica com a chave pública,
   sem servidor; se uma letra for alterada, a assinatura deixa de bater certo. */
(function (root) {
'use strict';
const enc = new TextEncoder(), dec = new TextDecoder();
function b64u(bytes) {
  let s = ''; bytes = new Uint8Array(bytes);
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function unb64u(s) {
  s = String(s).replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const b = atob(s), u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return u;
}
const jenc = o => b64u(enc.encode(JSON.stringify(o)));
const jdec = s => JSON.parse(dec.decode(unb64u(s)));
const ALF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newId() {
  const r = new Uint8Array(8); (root.crypto || {}).getRandomValues ? crypto.getRandomValues(r) : r.forEach((_, i) => r[i] = Math.random() * 256);
  let s = ''; r.forEach((b, i) => { s += ALF[b % ALF.length]; if (i === 3) s += '-'; });
  return s;
}
function clean(code) { return String(code || '').trim().replace(/^.*[#?&]verificar=/, '').replace(/\s+/g, ''); }

function makeRequest(o) { return 'AVI-P1.' + jenc({ v: 1, id: o.id, n: o.n, c: o.c, ct: o.ct, s: o.s, t: o.t, x: o.x, d: o.d }); }
function parseRequest(code) {
  code = clean(code); const m = /AVI-P1\.([A-Za-z0-9_-]+)/.exec(code);
  if (!m) throw new Error('pedido');
  const p = jdec(m[1]);
  if (!p || p.v !== 1 || !p.n || !p.id) throw new Error('pedido');
  return p;
}
function parseCert(code) {
  code = clean(code);
  const m = /^AVI1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(code);
  if (!m) return null;
  try { return { p: jdec(m[1]), msg: 'AVI1.' + m[1], sig: unb64u(m[2]), code }; } catch (e) { return null; }
}
const ALG = { name: 'ECDSA', namedCurve: 'P-256' }, SIG = { name: 'ECDSA', hash: 'SHA-256' };
function subtle() { return root.crypto && root.crypto.subtle; }
async function verify(code) {
  const c = parseCert(code);
  if (!c) return { ok: false, reason: 'formato' };
  const cfg = root.AVI_CFG || { keys: [] };
  const key = cfg.keys.find(k => k.kid === c.p.k);
  if (!key) return { ok: false, reason: 'chave', p: c.p };
  if (!subtle()) return { ok: false, reason: 'navegador', p: c.p };
  try {
    const pub = await subtle().importKey('jwk', { kty: 'EC', crv: 'P-256', x: key.x, y: key.y, ext: true }, ALG, false, ['verify']);
    const ok = await subtle().verify(SIG, pub, c.sig, enc.encode(c.msg));
    return ok ? { ok: true, test: !!key.test, p: c.p, code: c.code } : { ok: false, reason: 'assinatura', p: c.p };
  } catch (e) { return { ok: false, reason: 'assinatura', p: c.p }; }
}
async function sign(privJwk, kid, req, extra) {
  const p = Object.assign({ v: 1, k: kid, id: req.id, n: req.n, c: req.c, ct: req.ct, s: req.s, t: req.t, x: req.x, d: req.d }, extra || {});
  const msg = 'AVI1.' + jenc(p);
  const key = await subtle().importKey('jwk', privJwk, ALG, false, ['sign']);
  const sig = await subtle().sign(SIG, key, enc.encode(msg));
  return msg + '.' + b64u(sig);
}
async function newKeyPair() {
  const k = await subtle().generateKey(ALG, true, ['sign', 'verify']);
  return { pub: await subtle().exportKey('jwk', k.publicKey), prv: await subtle().exportKey('jwk', k.privateKey) };
}
function verifyUrl(code, base) {
  const cfg = root.AVI_CFG || {};
  const b = base || cfg.base || (root.location ? root.location.href.split('#')[0] : '');
  return b + '#verificar=' + clean(code);
}
root.AVICERT = { b64u, unb64u, newId, makeRequest, parseRequest, parseCert, verify, sign, newKeyPair, verifyUrl, clean };
})(typeof window !== 'undefined' ? window : globalThis);
