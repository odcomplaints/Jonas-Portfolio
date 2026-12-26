// Verschlusssache: Nachrichten mit Einmal-Link und ein Passwort-Generator, beides nur mit der Web Crypto API des Browsers.
// Der Tresor liegt im localStorage. Er kennt nur Geheimtext, der Schlüssel steht ausschließlich im Link hinter dem #.
import './vault.css';
import { sound } from './sound.js';

const ID = 'verschlusssache', DAY = 864e5, ROUNDS = 600000, TRIES = 3;
const SETS = { lower: 'abcdefghijklmnopqrstuvwxyz', upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', digit: '0123456789', sign: '!@#$%^&*()_+-=[]{}|;:,.<>?' };
const C = globalThis.crypto, enc = new TextEncoder(), dec = new TextDecoder(), random = (n) => C.getRandomValues(new Uint8Array(n));
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

/* ---------- Tresor ---------- */
const spare = new Map(); // falls der Browser localStorage sperrt: hält dann bis zum Neuladen
const shelf = {
  get(id) { let v = spare.get(id); try { v ??= localStorage.getItem('vs:' + id); } catch {} v = v && JSON.parse(v); if (v && v.until < Date.now()) { this.drop(id); return null; } return v || null; },
  put(id, v) { const s = JSON.stringify(v); try { localStorage.setItem('vs:' + id, s); } catch { spare.set(id, s); } },
  drop(id) { spare.delete(id); try { localStorage.removeItem('vs:' + id); } catch {} },
  sweep() { try { for (const k of Object.keys(localStorage)) if (k.startsWith('vs:')) this.get(k.slice(3)); } catch {} },
};

/* ---------- Verschlüsseln ---------- */
async function lock(raw, salt, pass) {
  if (!pass) return C.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  const extra = enc.encode(pass), both = new Uint8Array(raw.length + extra.length); both.set(raw); both.set(extra, raw.length); // man braucht Link und Passwort
  const base = await C.subtle.importKey('raw', both, 'PBKDF2', false, ['deriveKey']);
  return C.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ROUNDS }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(text, pass) {
  const raw = random(32), iv = random(12), salt = random(16), id = b64(random(6)), data = await C.subtle.encrypt({ name: 'AES-GCM', iv }, await lock(raw, salt, pass), enc.encode(text));
  shelf.put(id, { data: b64(data), iv: b64(iv), salt: b64(salt), pass: !!pass, tries: TRIES, until: Date.now() + DAY });
  return { id, key: b64(raw), data: b64(data), bytes: data.byteLength };
}
async function unseal(id, key, pass) {
  const v = shelf.get(id); if (!v) return { gone: true };
  try {
    const text = dec.decode(await C.subtle.decrypt({ name: 'AES-GCM', iv: unb64(v.iv) }, await lock(unb64(key), unb64(v.salt), pass), unb64(v.data)));
    if (!shelf.get(id)) return { gone: true }; shelf.drop(id); return { text, data: v.data };
  } catch { if (!v.pass) return { broken: true }; v.tries--; if (v.tries > 0) shelf.put(id, v); else shelf.drop(id); return { wrong: true, left: v.tries }; }
}

/* ---------- Passwörter ---------- */
function password(o) {
  const pool = Object.keys(SETS).filter((k) => k === 'lower' || o[k]).map((k) => SETS[k]).join(''), top = 256 - (256 % pool.length); let out = '', skipped = 0;
  while (out.length < o.length) for (const b of random(64)) { if (out.length === o.length) break; if (b < top) out += pool[b % pool.length]; else skipped++; } // Rest verwerfen, sonst kämen manche Zeichen öfter vor
  return { text: out, pool: pool.length, skipped, bits: Math.log2(pool.length) * o.length };
}

const TEXT = {
  de: {
    tabs: ['Nachricht', 'Passwort'], log: 'Was gerade passiert', idle: ['Schreib eine Nachricht und verschlüssele sie. Hier siehst du dann jeden Schritt mit echten Werten.', 'Verändere Länge oder Zeichen, die Rechnung läuft mit.'],
    write: 'Deine Nachricht', sample: 'Der Ersatzschlüssel liegt unter der Monstera.', pass: 'Zusätzliches Passwort', optional: 'freiwillig', make: 'Erzeugen', seal: 'Verschlüsseln', busy: 'Einen Moment …',
    link: 'Dein Einmal-Link', hint: 'Der rote Teil ist der Schlüssel. Ohne ihn ist die Nachricht nur Buchstabensalat.', copy: 'Link kopieren', copied: 'Kopiert', open: 'Als Empfänger öffnen', again: 'Neue Nachricht', where: 'In dieser Fassung liegt der Tresor in deinem Browser. Der Link funktioniert deshalb in jedem Tab dieses Browsers, aber nicht auf einem anderen Gerät. Nach 24 Stunden verfällt er.',
    ready: 'Eine Nachricht wartet auf dich', once: 'Du kannst sie genau einmal lesen. Danach ist sie vernichtet.', need: 'Sie ist zusätzlich mit einem Passwort geschützt.', passHere: 'Passwort', show: 'Lesen und vernichten', wrong: (n) => (n ? `Das Passwort stimmt nicht. Noch ${n} ${n === 1 ? 'Versuch' : 'Versuche'}.` : 'Dreimal falsch. Die Nachricht ist vernichtet.'),
    read: 'Entschlüsselt', retry: 'Link noch mal öffnen', gone: 'Diese Nachricht gibt es nicht mehr', goneHint: 'Sie wurde gelesen, ist abgelaufen oder lag nie in diesem Browser.', broken: 'Der Schlüssel im Link passt nicht zu dieser Nachricht.',
    length: 'Länge', sets: { upper: 'A bis Z', digit: '0 bis 9', sign: 'Sonderzeichen' }, roll: 'Neu würfeln', copyPass: 'Kopieren', send: 'Als Nachricht verschicken', bits: 'Bit', grade: ['schwach', 'mäßig', 'gut', 'stark', 'sehr stark'],
    s: {
      key: ['Schlüssel würfeln', '256 zufällige Bit aus der Web Crypto API.'], mix: ['Passwort einrühren', `Schlüssel und Passwort laufen ${ROUNDS.toLocaleString('de')}-mal durch PBKDF2. Das macht Durchprobieren sehr langsam.`],
      enc: (n, b) => ['Verschlüsseln', `AES-256-GCM macht aus ${n} Zeichen ${b} Byte Geheimtext.`], vault: ['In den Tresor legen', 'Gespeichert wird nur der Geheimtext, nicht der Schlüssel.'], url: ['Link bauen', 'Der Schlüssel steht hinter dem #. Diesen Teil schickt ein Browser nie an einen Server.'],
      fetch: ['Geheimtext holen', 'Die Nummer im Link sagt, welches Fach im Tresor gemeint ist.'], open: ['Prüfen und entschlüsseln', 'GCM merkt, wenn auch nur ein Bit verändert wurde.'], drop: ['Vernichten', 'Das Fach im Tresor ist leer. Der Link führt ins Nichts.'], fail: ['Entschlüsseln scheitert', 'Ohne das richtige Passwort entsteht ein anderer Schlüssel.'], none: ['Fach ist leer', 'Zu dieser Nummer gibt es nichts mehr zu entschlüsseln.'],
      pool: (n) => ['Zeichenvorrat', `${n} verschiedene Zeichen stehen zur Auswahl.`], dice: (n) => ['Würfeln', n ? `Echter Zufall. ${n} ${n === 1 ? 'Wert wurde' : 'Werte wurden'} verworfen, damit jedes Zeichen gleich wahrscheinlich ist.` : 'Echter Zufall, und jedes Zeichen ist gleich wahrscheinlich.'], calc: ['Stärke berechnen', 'Möglichkeiten pro Zeichen, hoch Länge, als Zweierpotenz.'], guess: ['Durchprobieren', 'So lange dauert es im Schnitt bei einer Billion Versuchen pro Sekunde.'],
    },
    time: ['unter einer Sekunde', 'Sekunden', 'Minuten', 'Stunden', 'Tage', 'Jahre', 'Millionen Jahre', 'Milliarden Jahre', 'Billionen Jahre', 'länger als vorstellbar'],
  },
  en: {
    tabs: ['Message', 'Password'], log: 'What is happening', idle: ['Write a message and encrypt it. Every step then shows up here with real values.', 'Change the length or the characters and the maths follows along.'],
    write: 'Your message', sample: 'The spare key is under the monstera.', pass: 'Extra password', optional: 'optional', make: 'Generate', seal: 'Encrypt', busy: 'One moment …',
    link: 'Your one-time link', hint: 'The red part is the key. Without it the message is nothing but gibberish.', copy: 'Copy link', copied: 'Copied', open: 'Open as recipient', again: 'New message', where: 'In this version the vault sits in your browser. The link therefore works in any tab of this browser but not on another device. It expires after 24 hours.',
    ready: 'A message is waiting for you', once: 'You can read it exactly once. After that it is destroyed.', need: 'It is also protected with a password.', passHere: 'Password', show: 'Read and destroy', wrong: (n) => (n ? `Wrong password. ${n} ${n === 1 ? 'attempt' : 'attempts'} left.` : 'Wrong three times. The message is destroyed.'),
    read: 'Decrypted', retry: 'Open the link again', gone: 'This message no longer exists', goneHint: 'It has been read, has expired or was never in this browser.', broken: 'The key in the link does not fit this message.',
    length: 'Length', sets: { upper: 'A to Z', digit: '0 to 9', sign: 'Symbols' }, roll: 'Roll again', copyPass: 'Copy', send: 'Send as a message', bits: 'bits', grade: ['weak', 'fair', 'good', 'strong', 'very strong'],
    s: {
      key: ['Roll a key', '256 random bits from the Web Crypto API.'], mix: ['Stir in the password', `Key and password run through PBKDF2 ${ROUNDS.toLocaleString('en')} times. That makes guessing very slow.`],
      enc: (n, b) => ['Encrypt', `AES-256-GCM turns ${n} characters into ${b} bytes of ciphertext.`], vault: ['Put it in the vault', 'Only the ciphertext is stored, not the key.'], url: ['Build the link', 'The key sits behind the #. A browser never sends that part to a server.'],
      fetch: ['Fetch the ciphertext', 'The number in the link says which box in the vault is meant.'], open: ['Check and decrypt', 'GCM notices if even a single bit has been changed.'], drop: ['Destroy', 'The box in the vault is empty. The link leads nowhere.'], fail: ['Decryption fails', 'Without the right password you end up with a different key.'], none: ['The box is empty', 'There is nothing left to decrypt under this number.'],
      pool: (n) => ['Character pool', `${n} different characters to choose from.`], dice: (n) => ['Roll the dice', n ? `Real randomness. ${n} ${n === 1 ? 'value was' : 'values were'} thrown away so that every character is equally likely.` : 'Real randomness, and every character is equally likely.'], calc: ['Calculate strength', 'Options per character, to the power of the length, as a power of two.'], guess: ['Brute force', 'This is how long it takes on average at a trillion guesses per second.'],
    },
    time: ['less than a second', 'seconds', 'minutes', 'hours', 'days', 'years', 'million years', 'billion years', 'trillion years', 'longer than imaginable'],
  },
};
function duration(bits, t, lang) {
  let s = 2 ** (bits - 1) / 1e12; if (s < 1) return t.time[0];
  const steps = [60, 60, 24, 365.25, 1e6, 1000, 1000, 1000]; let i = 0; while (i < steps.length && s >= steps[i]) s /= steps[i++];
  return i >= 8 ? t.time[9] : `${s.toLocaleString(lang, { maximumFractionDigits: s < 10 ? 1 : 0, maximumSignificantDigits: 2 })} ${t.time[i + 1]}`;
}

/* ---------- Oberfläche ---------- */
const state = { tab: 0, text: null, opts: { length: 16, upper: true, digit: true, sign: true } }; // überlebt den Sprachwechsel
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const incoming = () => { const m = location.hash.match(new RegExp(`^#${ID}/([\\w-]+)\\.([\\w-]+)$`)); return m && { id: m[1], key: m[2] }; };
const clearLink = () => { try { if (incoming()) history.replaceState(null, '', '#' + ID); } catch {} }; // der Schlüssel soll nicht in der Adresszeile stehen bleiben

export function vault(host, { lang, calm }) {
  const t = TEXT[lang], S = t.s; host.className = 'dm vault'; let alive = true; const timers = new Set(); shelf.sweep();
  host.innerHTML = `<div class="tabs" role="tablist">${t.tabs.map((n, i) => `<button type="button" role="tab" data-tab="${i}">${n}</button>`).join('')}</div><div class="work"></div><aside><b>${t.log}</b><ol></ol></aside>`;
  const work = host.querySelector('.work'), ol = host.querySelector('ol'), $ = (s) => work.querySelector(s), wait = (ms) => new Promise((r) => { const q = setTimeout(() => { timers.delete(q); r(); }, calm ? 0 : ms); timers.add(q); });
  if (!C?.subtle) { work.textContent = 'Web Crypto API?'; return; }
  let run = 0; // zählt mit, damit alte Animationen eine neue Ansicht nicht mehr anfassen
  const step = (s, code) => { ol.querySelector('.idle')?.remove(); ol.insertAdjacentHTML('beforeend', `<li><strong>${s[0]}</strong><span>${s[1]}</span>${code ? `<code>${code}</code>` : ''}</li>`); };
  const idle = (i) => { ol.innerHTML = `<li class="idle"><span>${t.idle[i]}</span></li>`; };
  const cut = (s, n = 66) => esc(s.length > n ? s.slice(0, n) + '…' : s);
  /** Zeichen für Zeichen von einem Text in den anderen kippen. */
  async function morph(el, from, to) {
    const mine = run, n = Math.max(from.length, to.length), pool = SETS.upper + SETS.digit + SETS.lower; if (calm) { el.textContent = to; return; }
    for (let k = 0; k <= 14; k++) { if (mine !== run || !alive) return; const cutAt = (n * k) / 14; el.textContent = Array.from({ length: Math.round(from.length + ((to.length - from.length) * k) / 14) }, (_, i) => (i < cutAt - n * 0.25 ? to[i] : i < cutAt + 2 ? pool[(Math.random() * 62) | 0] : from[i]) ?? '').join(''); await wait(38); }
    if (mine === run) el.textContent = to;
  }
  const copy = async (b, s) => { const old = b.textContent; try { await navigator.clipboard.writeText(s); } catch { const a = Object.assign(document.createElement('textarea'), { value: s }); host.append(a); a.select(); document.execCommand('copy'); a.remove(); } b.textContent = t.copied; await wait(1400); b.textContent = old; };

  function write() {
    run++; idle(0); if (state.text === null || Object.values(TEXT).some((x) => x.sample === state.text)) state.text = t.sample;
    work.innerHTML = `<label class="big"><b>${t.write}</b><textarea rows="4" maxlength="600" spellcheck="false">${esc(state.text)}</textarea></label>
      <label><b>${t.pass} <i>${t.optional}</i></b><span class="row"><input type="text" class="pw" maxlength="80" autocomplete="off" spellcheck="false"><button type="button" class="ghost make">${t.make}</button></span></label><button type="button" class="main">${t.seal}</button>`;
    const ta = $('textarea'), go = $('.main'), check = () => { state.text = ta.value; go.disabled = !ta.value.trim(); }; ta.oninput = check; check();
    $('.make').onclick = () => { $('.pw').value = password({ length: 16, upper: true, digit: true, sign: false }).text; };
    go.onclick = async () => { const text = ta.value, pass = $('.pw').value, mine = ++run; go.disabled = true; go.textContent = t.busy; const box = await seal(text, pass); if (!alive || mine !== run) return; sound.play('done', 0.6); state.text = null; sealed(text, pass, box); };
  }
  async function sealed(text, pass, box) {
    const mine = ++run, url = `${location.href.split('#')[0].replace(/arcade\.html.*$/, '')}#${ID}/${box.id}.${box.key}`; ol.innerHTML = '';
    work.innerHTML = `<div class="big"><b>${t.link}</b><p class="link" tabindex="0">…/#${ID}/${box.id}.<em>${box.key}</em></p><small>${t.hint}</small></div><p class="cipher" aria-hidden="true"></p><div class="acts2"><button type="button" class="main">${t.open}</button><button type="button" class="ghost cp">${t.copy}</button><button type="button" class="ghost new">${t.again}</button></div><small>${t.where}</small>`;
    $('.main').onclick = () => receive(box.id, box.key); $('.cp').onclick = (e) => copy(e.currentTarget, url); $('.new').onclick = write;
    morph($('.cipher'), text, box.data.slice(0, 180) + (box.data.length > 180 ? '…' : ''));
    const list = [[S.key, cut(box.key)], ...(pass ? [[S.mix]] : []), [S.enc(text.length, box.bytes), cut(box.data)], [S.vault, `${box.id} → ${cut(box.data, 24)}`], [S.url, `#${ID}/${box.id}.<em>${cut(box.key, 14)}</em>`]];
    for (const q of list) { if (mine !== run || !alive) return; step(...q); await wait(420); }
  }
  function receive(id, key, focus = true) {
    run++; const v = shelf.get(id); if (!v) return gone();
    work.innerHTML = `<form class="big mail"><h4>${t.ready}</h4><p>${t.once}${v.pass ? ' ' + t.need : ''}</p>${v.pass ? `<label><b>${t.passHere}</b><input type="text" class="pw" autocomplete="off" spellcheck="false"></label>` : ''}<p class="note" role="status"></p><button class="main">${t.show}</button></form>`;
    const go = $('.main'); if (focus) ($('.pw') || go).focus({ preventScroll: true });
    $('form').onsubmit = async (e) => {
      e.preventDefault(); go.disabled = true; go.textContent = t.busy; const mine = ++run, r = await unseal(id, key, $('.pw')?.value || ''); if (!alive || mine !== run) return;
      if (r.gone) return gone(); if (r.broken) { $('.note').textContent = t.broken; go.textContent = t.show; return; }
      if (r.wrong) { step(S.fail); ol.lastElementChild.classList.add('bad'); $('.note').textContent = t.wrong(r.left); go.textContent = t.show; go.disabled = !r.left; sound.play('close', 0.5); if (!r.left) clearLink(); return; }
      clearLink(); sound.play('open', 0.6); work.innerHTML = `<div class="big"><b>${t.read}</b><p class="plain" role="status" aria-label="${esc(r.text)}"></p></div><div class="acts2"><button type="button" class="main">${t.retry}</button><button type="button" class="ghost new">${t.again}</button></div>`;
      $('.main').onclick = () => receive(id, key); $('.new').onclick = write; morph($('.plain'), r.data.slice(0, r.text.length), r.text);
      for (const q of [[S.fetch, `${id} → ${cut(r.data, 24)}`], [S.open], [S.drop, `${id} → ∅`]]) { if (mine !== run || !alive) return; step(...q); await wait(420); }
    };
  }
  function gone() { run++; clearLink(); step(S.none); ol.lastElementChild.classList.add('bad'); work.innerHTML = `<div class="big mail"><h4 role="status">${t.gone}</h4><p>${t.goneHint}</p></div><div class="acts2"><button type="button" class="main">${t.again}</button></div>`; $('.main').onclick = write; }

  function generator() {
    run++; const o = state.opts; let cur = null;
    work.innerHTML = `<div class="big"><output class="pass" aria-live="polite"></output><div class="meter"><i></i></div><p class="grade"></p></div>
      <label class="len"><b>${t.length} <span></span></b><input type="range" min="8" max="64" value="${o.length}"></label><div class="sets">${Object.entries(t.sets).map(([k, n]) => `<button type="button" data-set="${k}" aria-pressed="${o[k]}">${n}</button>`).join('')}</div>
      <div class="acts2"><button type="button" class="main">${t.roll}</button><button type="button" class="ghost cp">${t.copyPass}</button><button type="button" class="ghost new">${t.send}</button></div>`;
    const roll = (anim) => {
      run++; const old = cur?.text || ''; cur = password(o); const g = [30, 50, 70, 100].filter((x) => cur.bits >= x).length, n = Math.round(cur.bits), el = $('.pass'); if (anim) morph(el, old, cur.text); else el.textContent = cur.text;
      $('.len span').textContent = o.length; $('.meter i').style.width = Math.min(100, (cur.bits / 128) * 100) + '%'; work.dataset.grade = g; $('.grade').textContent = `${n} ${t.bits}, ${t.grade[g]}`;
      ol.innerHTML = ''; step(S.pool(cur.pool)); step(S.dice(cur.skipped)); step(S.calc, `${cur.pool}<sup>${o.length}</sup> ≈ 2<sup>${n}</sup>`); step(S.guess, duration(cur.bits, t, lang));
    };
    $('input').oninput = (e) => { o.length = +e.target.value; roll(false); }; $('.sets').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; o[b.dataset.set] = !o[b.dataset.set]; b.setAttribute('aria-pressed', o[b.dataset.set]); roll(true); };
    $('.main').onclick = () => roll(true); $('.cp').onclick = (e) => copy(e.currentTarget, cur.text); $('.new').onclick = () => { state.text = cur.text; tab(0); }; roll(true);
  }

  const mark = (i) => { state.tab = i; host.querySelectorAll('[data-tab]').forEach((b, k) => b.setAttribute('aria-selected', k === i)); };
  const tab = (i) => { mark(i); if (i) generator(); else write(); };
  host.querySelector('.tabs').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) tab(+b.dataset.tab); };
  const arrive = () => { const l = incoming(); if (!l) return false; mark(0); idle(0); receive(l.id, l.key, false); setTimeout(() => alive && host.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }), 350); return true; };
  if (!arrive()) tab(state.tab);
  addEventListener('hashchange', arrive);
  return () => { alive = false; run++; timers.forEach(clearTimeout); removeEventListener('hashchange', arrive); };
}
