// Kleine Vorführungen auf den Projektseiten. Jede Funktion füllt ein Element und gibt, wenn nötig, eine Funktion zum Aufräumen zurück.
const say = (lang, de, en) => (lang === 'en' ? en : de);
const make = (host, cls, html) => { host.className = 'dm ' + cls; host.innerHTML = html; return (s) => host.querySelector(s); };
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* Deutschland aus Punkten: Poisson-Disc-Sampling nach Bridson, innerhalb des Umrisses */
function germany(host, { lang, calm, root }) {
  const $ = make(host, 'germany', `<canvas></canvas><div class="ctl"><label>${say(lang, 'Mindestabstand', 'Minimum distance')}<input type="range" min="5" max="22" value="9"></label><output></output><button type="button" class="btn">${say(lang, 'Neu wachsen lassen', 'Grow again')}</button></div>`);
  const cv = $('canvas'), g = cv.getContext('2d'), W = 592, H = 801, PADD = 16; let raf = 0, run = null, shape = null, seen = false, gone = false;
  const dpr = Math.min(2, devicePixelRatio || 1), k = 1.25 * dpr; cv.width = (W + PADD * 2) * k; cv.height = (H + PADD * 2) * k;
  function* grow(R) {
    const cell = R * Math.SQRT1_2, gw = Math.ceil(W / cell), gh = Math.ceil(H / cell), grid = new Array(gw * gh), queue = [];
    const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H && g.isPointInPath(shape, x, y);
    const far = (x, y) => { const i = (x / cell) | 0, j = (y / cell) | 0; for (let b = Math.max(j - 2, 0); b < Math.min(j + 3, gh); b++) for (let a = Math.max(i - 2, 0); a < Math.min(i + 3, gw); a++) { const s = grid[b * gw + a]; if (s && (s[0] - x) ** 2 + (s[1] - y) ** 2 < R * R) return false; } return true; };
    const put = (x, y, d) => { const s = [x, y, d]; grid[((y / cell) | 0) * gw + ((x / cell) | 0)] = s; queue.push(s); return s; };
    // Start im Südwesten, dort bin ich zu Hause
    let x, y, n = 0; do { x = 150 + Math.random() * 150; y = 600 + Math.random() * 150; } while (!inside(x, y) && n++ < 500);
    yield [put(x, y, 0), null];
    while (queue.length) {
      const i = (Math.random() * queue.length) | 0, p = queue[i]; let hit = false;
      for (let t = 0; t < 30; t++) { const a = Math.random() * 6.2832, r = R * Math.sqrt(1 + 3 * Math.random()), u = p[0] + r * Math.cos(a), v = p[1] + r * Math.sin(a); if (inside(u, v) && far(u, v)) { yield [put(u, v, p[2] + 1), p]; hit = true; break; } }
      if (!hit) { const l = queue.pop(); if (i < queue.length) queue[i] = l; }
    }
  }
  function restart() {
    if (!shape || gone) return; cancelAnimationFrame(raf); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    const R = +$('input').value; let n = 0; const it = grow(R), per = calm ? Infinity : Math.max(2, Math.round(190 / R)), out = $('output');
    run = () => {
      g.setTransform(1, 0, 0, 1, 0, 0); // isPointInPath rechnet ohne Verschiebung
      const dots = []; let end = false; for (let i = 0; i < per; i++) { const q = it.next(); if (q.done) { end = true; break; } dots.push(q.value); n++; }
      g.setTransform(k, 0, 0, k, PADD * k, PADD * k); g.lineWidth = Math.max(0.7, R * 0.1);
      for (const [s, p] of dots) { g.strokeStyle = g.fillStyle = `hsl(${2 + Math.min(1, s[2] / (520 / R)) * 16} 72% ${36 + Math.min(1, s[2] / (520 / R)) * 26}%)`; if (p) { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(s[0], s[1]); g.stroke(); } g.beginPath(); g.arc(s[0], s[1], R * 0.24, 0, 7); g.fill(); }
      out.textContent = `${n.toLocaleString(lang)} ${say(lang, 'Punkte', 'points')}`; if (!end) raf = requestAnimationFrame(run);
    }; run();
  }
  import('./germany.js').then((m) => { shape = new Path2D(m.default); if (seen) restart(); });
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) { seen = true; restart(); } }, { root, threshold: 0.2 }); io.observe(cv);
  $('input').oninput = $('button').onclick = () => { seen = true; restart(); };
  return () => { gone = true; io.disconnect(); cancelAnimationFrame(raf); };
}

/* Pi-hole: Anfrage läuft vom Gerät über den Pi, Werbung kommt nicht durch */
function dns(host, { lang, calm }) {
  const list = [['nachrichten.example', 1], ['werbung.example', 0], ['bilder.example', 1], ['tracker.example', 0], ['telemetrie.example', 0], ['musik.example', 1]], EN = ['news', 'ads', 'images', 'tracker', 'telemetry', 'music'];
  const names = list.map(([n, ok], i) => [lang === 'en' ? EN[i] + '.example' : n, ok]);
  const $ = make(host, 'dns', `<div class="chips">${names.map(([n], i) => `<button type="button" data-i="${i}">${n}</button>`).join('')}</div>
  <div class="route"><span class="node">${say(lang, 'Gerät', 'Device')}</span><span class="wire"><i></i></span><span class="node pi">Pi-hole</span><span class="wire"><i></i></span><span class="node web">Internet</span></div><p role="status">${say(lang, 'Tippe eine Domain an.', 'Pick a domain.')}</p><div class="tally"><span><b class="a">0</b> ${say(lang, 'Anfragen', 'requests')}</span><span><b class="b">0</b> ${say(lang, 'geblockt', 'blocked')}</span></div>`);
  let all = 0, no = 0, timer = 0; const route = $('.route');
  host.onclick = (e) => {
    const b = e.target.closest('[data-i]'); if (!b) return; const [n, ok] = names[b.dataset.i]; clearTimeout(timer); route.className = 'route'; void route.offsetWidth; route.classList.add('go', ok ? 'ok' : 'no'); $('[role=status]').textContent = `${n} …`;
    timer = setTimeout(() => { $('.a').textContent = ++all; if (!ok) $('.b').textContent = ++no; route.classList.add('done'); $('[role=status]').textContent = ok ? say(lang, `${n} ist erlaubt und wird geladen.`, `${n} is allowed and loads.`) : say(lang, `${n} steht auf der Blockliste. Hier ist Schluss.`, `${n} is on the blocklist. This is where it ends.`); }, calm ? 0 : ok ? 1300 : 700);
  };
  return () => clearTimeout(timer);
}

/* Messenger: links tippen, in der Mitte sieht der Server nur Buchstabensalat, rechts kommt es wieder an */
function crypto(host, { lang }) {
  const $ = make(host, 'crypto', `<label><b>${say(lang, 'Du schreibst', 'You write')}</b><textarea rows="3" maxlength="120" spellcheck="false">${say(lang, 'Heute Abend zocken?', 'Games tonight?')}</textarea></label><div class="mid"><b>${say(lang, 'Der Server sieht', 'The server sees')}</b><code></code></div><div><b>${say(lang, 'Dein Gegenüber liest', 'Your friend reads')}</b><p></p></div>`);
  const S = globalThis.crypto?.subtle; let turn = 0; if (!S) { $('code').textContent = '…'; return; }
  const key = S.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const run = async () => {
    const mine = ++turn, k = await key, iv = globalThis.crypto.getRandomValues(new Uint8Array(12)), data = await S.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode($('textarea').value)), back = new TextDecoder().decode(await S.decrypt({ name: 'AES-GCM', iv }, k, data));
    if (mine !== turn || !host.isConnected) return; $('code').textContent = btoa(String.fromCharCode(...new Uint8Array(data))); $('p').textContent = back;
  };
  $('textarea').oninput = run; run();
}

/* Kryptographie: Notiz, die sich nach dem ersten Lesen löscht. Gespeichert ist nur der verschlüsselte Teil, der Schlüssel steckt im Link. */
function note(host, { lang }) {
  const $ = make(host, 'crypto note', `<label><b>${say(lang, 'Deine Notiz', 'Your note')}</b><textarea rows="3" maxlength="120" spellcheck="false">${say(lang, 'Der Schlüssel liegt unter der Monstera.', 'The key is under the monstera.')}</textarea><button type="button" class="btn lock">${say(lang, 'Link erzeugen', 'Create link')}</button></label><div class="mid"><b>${say(lang, 'Der Link', 'The link')}</b><code class="link">…</code><b>${say(lang, 'Gespeichert ist nur', 'All that is stored')}</b><code class="data">…</code></div><div><b>${say(lang, 'Empfänger', 'Recipient')}</b><p role="status">${say(lang, 'Wartet auf den Link.', 'Waiting for the link.')}</p><button type="button" class="btn open" disabled>${say(lang, 'Link öffnen', 'Open link')}</button></div>`);
  const S = globalThis.crypto?.subtle, hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''), rnd = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n)); let box = null; if (!S) { $('.lock').disabled = true; return; }
  $('.lock').onclick = async () => {
    const raw = rnd(16), iv = rnd(12), key = await S.importKey('raw', raw, 'AES-GCM', false, ['encrypt']), data = await S.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode($('textarea').value)); if (!host.isConnected) return;
    box = { iv, data, raw }; $('.link').innerHTML = `notiz.example/${hex(rnd(3))}<em>#${hex(raw)}</em>`; $('.data').textContent = hex(data).slice(0, 72) + '…'; $('p').textContent = say(lang, 'Der Link ist da. Er funktioniert genau einmal.', 'The link has arrived. It works exactly once.'); $('.open').disabled = false; $('.open').textContent = say(lang, 'Link öffnen', 'Open link');
  };
  $('.open').onclick = async () => {
    if (!box) { $('p').textContent = say(lang, 'Diese Notiz gibt es nicht mehr.', 'This note no longer exists.'); $('.open').disabled = true; return; }
    const { iv, data, raw } = box; box = null; const key = await S.importKey('raw', raw, 'AES-GCM', false, ['decrypt']), text = new TextDecoder().decode(await S.decrypt({ name: 'AES-GCM', iv }, key, data)); if (!host.isConnected) return;
    $('p').textContent = text; $('.data').textContent = say(lang, 'gelöscht', 'deleted'); $('.open').textContent = say(lang, 'Noch mal öffnen', 'Open again');
  };
}

/* Grill Me: nachgestelltes Interview, eine Frage nach der anderen */
function grill(host, { lang, calm }) {
  const Q = lang === 'en' ? [
    ['Who is your app for? My suggestion: students who cook for themselves for the first time.', ['Yes, exactly', 'Rather shared flats']], ['What should people manage within the first minute? My suggestion: find one recipe with what is in the fridge.', ['Sounds right', 'Plan the whole week']], ['And what do you deliberately leave out? My suggestion: user accounts. The first version doesn’t need them.', ['Good, leave them out', 'I do need them']],
  ] : [
    ['Für wen ist deine App? Mein Vorschlag: für Studierende, die zum ersten Mal selbst kochen.', ['Ja, genau', 'Eher für WGs']], ['Was soll in der ersten Minute gelingen? Mein Vorschlag: ein Rezept finden, das zum Kühlschrank passt.', ['Passt', 'Die ganze Woche planen']], ['Und was lässt du bewusst weg? Mein Vorschlag: Nutzerkonten. Die erste Version braucht sie nicht.', ['Gut, weglassen', 'Die brauche ich']],
  ];
  const $ = make(host, 'grill', '<div class="log" role="log"></div><div class="ans"></div>'), log = $('.log'), ans = $('.ans'); let i = 0, timer = 0;
  const add = (who, text) => log.insertAdjacentHTML('beforeend', `<p class="${who}">${esc(text)}</p>`), begin = say(lang, 'Ich will eine Koch-App bauen. Grill me!', 'I want to build a cooking app. Grill me!');
  const ask = () => { if (i < Q.length) { add('ai', Q[i][0]); ans.innerHTML = Q[i][1].map((a) => `<button type="button">${a}</button>`).join(''); } else { add('ai', say(lang, 'Dann steht der Plan: Zielgruppe, Einstieg und Umfang sind klar. Erst jetzt wird gebaut.', 'Then the plan is set: audience, first step and scope are clear. Only now do we build.')); ans.innerHTML = `<button type="button" class="re">${say(lang, 'Noch mal', 'Once more')}</button>`; } };
  const reset = () => { i = 0; log.innerHTML = ''; add('me', begin); ask(); };
  ans.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.matches('.re')) return reset(); add('me', b.textContent); i++; ans.innerHTML = ''; timer = setTimeout(ask, calm ? 0 : 550); };
  reset(); return () => clearTimeout(timer);
}

/* Dieter Rams: vier Produkte, stark vereinfacht gezeichnet */
function rams(host, { lang }) {
  const grid = (nx, ny, x, y, d, r, c) => Array.from({ length: nx * ny }, (_, i) => `<circle cx="${x + (i % nx) * d}" cy="${y + Math.floor(i / nx) * d}" r="${r}" fill="${c}"/>`).join('');
  const keys = Array.from({ length: 20 }, (_, i) => `<circle cx="${76 + (i % 4) * 16}" cy="${78 + Math.floor(i / 4) * 16}" r="5.600" fill="${i === 19 ? '#e3b521' : i % 4 === 3 ? '#6b4a38' : i < 4 ? '#7d7a76' : '#3a3836'}"/>`).join('');
  const items = [
    ['Phonosuper SK 4', '1956', `<path d="M30 62 44 34h112l14 28Z" fill="#fff" opacity=".55" stroke="#bdb6af"/><rect x="26" y="62" width="148" height="66" rx="3" fill="#f7f5f1"/><rect x="20" y="58" width="8" height="74" rx="2" fill="#b98a5c"/><rect x="172" y="58" width="8" height="74" rx="2" fill="#b98a5c"/>${Array.from({ length: 7 }, (_, i) => `<rect x="40" y="${74 + i * 6.500}" width="54" height="2.400" rx="1" fill="#8d8781"/>`).join('')}<circle cx="122" cy="95" r="13" fill="#e4dfd8" stroke="#a8a19a"/><circle cx="154" cy="95" r="7" fill="#e4dfd8" stroke="#a8a19a"/>`],
    ['T 3', '1958', `<rect x="68" y="30" width="64" height="112" rx="9" fill="#fbfaf7"/>${grid(7, 7, 79, 44, 7, 1.7, '#8d8781')}<circle cx="100" cy="115" r="17" fill="#eeeae4" stroke="#cfc8c0"/><circle cx="100" cy="104" r="2.200" fill="#d92823"/>`],
    ['606', '1960', `<g fill="#b9b2ab">${[40, 80, 120, 160].map((x) => `<rect x="${x - 1.5}" y="24" width="3" height="126"/>`).join('')}</g><g fill="#fbfaf7">${[[40, 46, 80], [120, 46, 40], [40, 78, 40], [80, 96, 80], [40, 122, 120]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="5"/>`).join('')}<rect x="82" y="101" width="36" height="18"/></g><g fill="#d92823"><rect x="46" y="30" width="5" height="16"/><rect x="52" y="26" width="5" height="20" fill="#3a3836"/><rect x="58" y="32" width="5" height="14" fill="#8d8781"/><rect x="126" y="101" width="5" height="21"/><rect x="132" y="106" width="5" height="16" fill="#3a3836"/></g>`],
    ['ET 66', '1987', `<rect x="62" y="28" width="76" height="126" rx="7" fill="#242227"/><rect x="70" y="38" width="60" height="20" rx="2" fill="#aeb8a4"/><text x="126" y="53" text-anchor="end" font-size="13" font-family="monospace" fill="#242227">606</text>${keys}`],
  ];
  make(host, 'rams', items.map(([n, y, s]) => `<div><svg viewBox="0 0 200 172" role="img" aria-label="${n}">${s}</svg><b>${n}</b><span>${y}</span></div>`).join(''));
}
/* Pluto und Charon kreisen um einen gemeinsamen Punkt. Größen, Abstände und Umlaufzeit (km, Tage) stimmen innerhalb eines Systems. */
function orbit(host, { lang, calm, root }) {
  const SYS = {
    pluto: { r: [1188, 606], d: 19596, m: 0.122, t: 6.4, n: ['Pluto', 'Charon'], c: [['#e9d3b4', '#a17c5b'], ['#c9c6c4', '#77726f']],
      say: say(lang, 'Der Schwerpunkt liegt rund 940 km über Plutos Oberfläche, im leeren Raum.', 'The centre of mass lies about 940 km above Pluto’s surface, in empty space.') },
    earth: { r: [6371, 1737], d: 384400, m: 0.0123, t: 27.3, n: [say(lang, 'Erde', 'Earth'), say(lang, 'Mond', 'Moon')], c: [['#7fb4e6', '#2d5f97'], ['#d5d2ce', '#86817d']],
      say: say(lang, 'Der Schwerpunkt liegt tief im Inneren der Erde. Sie wackelt nur ein wenig.', 'The centre of mass lies deep inside Earth. It only wobbles a little.') },
  };
  const $ = make(host, 'orbit', `<canvas role="img" aria-label="${say(lang, 'Zwei Himmelskörper kreisen um ihren gemeinsamen Schwerpunkt', 'Two bodies orbiting their common centre of mass')}"></canvas><div class="foot"><div class="chips"><button type="button" data-s="pluto">${say(lang, 'Pluto und Charon', 'Pluto and Charon')}</button><button type="button" data-s="earth">${say(lang, 'Erde und Mond', 'Earth and Moon')}</button></div><p></p><output></output></div>`);
  const cv = $('canvas'), g = cv.getContext('2d'); let s = SYS.pluto, a = 0.5, w = 0, h = 0, raf = 0, last = 0, on = false, drag = null, spin = 0;
  const stars = Array.from({ length: 90 }, () => [Math.random(), Math.random(), Math.random() * 1.2 + 0.3]);
  const ball = (x, y, r, c, face) => { // heller Fleck: immer dieselbe Stelle, so sieht man die gebundene Rotation
    const q = g.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r); q.addColorStop(0, c[0]); q.addColorStop(1, c[1]); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    if (r > 6) { g.fillStyle = '#ffffff70'; g.beginPath(); g.arc(x + Math.cos(face) * r * 0.55, y + Math.sin(face) * r * 0.55, r * 0.3, 0, 7); g.fill(); }
  };
  const cross = (x, y) => { g.strokeStyle = '#ff5a4f'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x + 7, y); g.moveTo(x, y - 7); g.lineTo(x, y + 7); g.stroke(); };
  function draw() {
    const small = w < 560, L = Math.min(w * 0.4, h * 0.44), k = L / s.d, off = (s.m / (1 + s.m)) * s.d, cx = small ? w / 2 : w * 0.42, cy = small ? h * 0.4 : h / 2, u = [Math.cos(a), Math.sin(a)];
    g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; for (const [x, y, r] of stars) { g.globalAlpha = 0.25 + r * 0.3; g.fillRect(x * w, y * h, r, r); } g.globalAlpha = 1;
    g.strokeStyle = '#ffffff30'; g.lineWidth = 1; for (const r of [off * k, (s.d - off) * k]) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); }
    const A = [cx - u[0] * off * k, cy - u[1] * off * k], B = [cx + u[0] * (s.d - off) * k, cy + u[1] * (s.d - off) * k];
    ball(...A, s.r[0] * k, s.c[0], a + Math.PI); ball(...B, Math.max(2.5, s.r[1] * k), s.c[1], a); cross(cx, cy);
    g.fillStyle = '#fff'; g.font = '600 15px ' + getComputedStyle(host).fontFamily; g.textAlign = 'center';
    g.fillText(s.n[0], A[0], A[1] - Math.max(s.r[0] * k, 12) - 12); g.fillText(s.n[1], B[0], B[1] - Math.max(s.r[1] * k, 6) - 12);
    // Lupe auf den schweren Körper
    const R = small ? 46 : Math.min(84, h * 0.17), lx = w - R * 2.1, ly = h - R * 1.75, z = R / s.r[0] * 0.62; g.save(); g.beginPath(); g.arc(lx, ly, R * 1.5, 0, 7); g.fillStyle = '#1c1a1e'; g.fill(); g.strokeStyle = '#ffffff50'; g.stroke(); g.clip();
    ball(lx - u[0] * off * z * 0.5, ly - u[1] * off * z * 0.5, s.r[0] * z, s.c[0], a + Math.PI); cross(lx + u[0] * off * z * 0.5, ly + u[1] * off * z * 0.5); g.restore();
    $('output').textContent = `${((((a - 0.5) / 6.2832) * s.t % s.t + s.t) % s.t).toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} / ${s.t.toLocaleString(lang)} ${say(lang, 'Tage', 'days')}`;
  }
  const tick = (t) => { const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t; if (!drag) { a += (calm ? 0 : 0.45 * dt) + spin * dt; spin *= Math.exp(-dt * 1.6); } draw(); raf = on ? requestAnimationFrame(tick) : 0; };
  const pick = (id) => { s = SYS[id]; a = 0.5; host.querySelectorAll('[data-s]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.s === id)); $('p').textContent = s.say; draw(); };
  const ang = (e) => { const r = cv.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - h * (w < 560 ? 0.4 : 0.5), e.clientX - r.left - w * (w < 560 ? 0.5 : 0.42)); };
  cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); drag = { p: ang(e), t: e.timeStamp }; spin = 0; };
  cv.onpointermove = (e) => { if (!drag) return; const q = ang(e), d = Math.atan2(Math.sin(q - drag.p), Math.cos(q - drag.p)), dt = Math.max(8, e.timeStamp - drag.t) / 1000; a += d; spin = spin * 0.6 + Math.max(-9, Math.min(9, d / dt)) * 0.4; drag = { p: q, t: e.timeStamp }; };
  cv.onpointerup = cv.onpointercancel = () => (drag = null);
  $('.chips').onclick = (e) => { const b = e.target.closest('button'); if (b) pick(b.dataset.s); };
  const ro = new ResizeObserver(() => { const q = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * q; cv.height = h * q; g.setTransform(q, 0, 0, q, 0, 0); draw(); }); ro.observe(cv);
  const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }, { root }); io.observe(cv);
  pick('pluto'); return () => { on = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
}

/* Pluto-Quiz: Antworten treiben als Asteroiden vorbei, ein Klick schießt */
function quiz(host, { lang }) {
  const Q = [
    [say(lang, 'Wann wurde Pluto entdeckt?', 'When was Pluto discovered?'), ['1846', '1930', '1978'], 1],
    [say(lang, 'Wie heißt Plutos größter Mond?', 'What is Pluto’s largest moon called?'), ['Hydra', 'Styx', 'Charon'], 2],
    [say(lang, 'Welche Sonde flog 2015 vorbei?', 'Which probe flew past in 2015?'), ['New Horizons', 'Voyager 2', 'Cassini'], 0],
    [say(lang, 'Wie lange dauert ein Jahr auf Pluto?', 'How long is a year on Pluto?'), [say(lang, '29 Jahre', '29 years'), say(lang, '248 Jahre', '248 years'), say(lang, '900 Jahre', '900 years')], 1],
  ];
  const $ = make(host, 'quiz', '<p class="q" aria-live="polite"></p><div class="sky"></div><svg class="ship" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 4 44 48 30 40 16 48Z" fill="#fff"/><path d="M25 46h10l-5 11Z" fill="#e5322d"/></svg><i class="beam"></i><small></small>');
  const sky = $('.sky'), ship = $('.ship'), beam = $('.beam'); let i = 0, hits = 0, first = true, busy = false, timer = 0;
  const show = () => {
    busy = false; first = true; $('small').textContent = `${Math.min(i + 1, Q.length)} / ${Q.length}`;
    if (i === Q.length) { $('.q').textContent = say(lang, `${hits} von ${Q.length} beim ersten Schuss getroffen.`, `${hits} of ${Q.length} hit with the first shot.`); sky.innerHTML = `<button type="button" class="again">${say(lang, 'Noch eine Runde', 'Play again')}</button>`; return; }
    $('.q').textContent = Q[i][0]; sky.innerHTML = Q[i][1].map((t, n) => `<button type="button" data-n="${n}" style="--n:${n}"><span>${t}</span></button>`).join('');
  };
  sky.onclick = (e) => {
    const b = e.target.closest('button'); if (!b || busy) return; if (b.matches('.again')) { i = hits = 0; return show(); }
    const r = b.getBoundingClientRect(), s = ship.getBoundingClientRect(), dx = r.left + r.width / 2 - s.left - s.width / 2, dy = r.top + r.height / 2 - s.top - s.height / 2, a = Math.atan2(dx, -dy), ok = +b.dataset.n === Q[i][2];
    ship.style.rotate = beam.style.rotate = a + 'rad'; beam.style.height = Math.hypot(dx, dy) + 'px'; beam.classList.remove('on'); void beam.offsetWidth; beam.classList.add('on'); busy = true;
    b.classList.add(ok ? 'hit' : 'miss'); if (ok) { if (first) hits++; i++; timer = setTimeout(show, 900); } else { first = false; b.disabled = true; timer = setTimeout(() => (busy = false), 350); }
  };
  show(); return () => clearTimeout(timer);
}

/* OD Complaints: Bezahlknopf, den man gedrückt halten muss, danach die Kette im Hintergrund */
function hold(host, { lang, calm }) {
  const STEPS = [
    [say(lang, 'Zahlung bestätigt', 'Payment confirmed'), 'Stripe'], [say(lang, 'Webhook ruft den Server', 'Webhook calls the server'), 'API'],
    [say(lang, 'Status gespeichert', 'Status stored'), 'Upstash Redis'], [say(lang, 'Bestätigung an den Kunden, Nachricht an mich', 'Confirmation to the customer, note to me'), 'Resend'],
  ];
  const $ = make(host, 'hold', `<div><button type="button"><i></i><span>${say(lang, 'Anzahlung zahlen', 'Pay deposit')} · 50 €</span></button><p role="status"></p></div><ol>${STEPS.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol>`);
  const b = $('button'), bar = $('i'), li = [...host.querySelectorAll('li')], T = 1300; let v = 0, down = false, done = false, raf = 0, last = 0, timers = [];
  const hint = () => ($('p').textContent = done ? say(lang, 'Geschafft. Noch mal halten, um von vorn zu beginnen.', 'Done. Hold again to start over.') : say(lang, 'Gedrückt halten, bis der Knopf rot ist.', 'Press and hold until the button is red.'));
  const tick = (t) => {
    const dt = t - last; last = t; v = Math.max(0, Math.min(1, v + (down ? dt / T : -dt / 350))); bar.style.transform = `scaleX(${v})`;
    if (v === 1 && down) { down = false; done = true; raf = 0; hint(); li.forEach((l, n) => timers.push(setTimeout(() => l.classList.add('on'), calm ? 0 : 200 + n * 480))); return; }
    raf = down || v > 0 ? requestAnimationFrame(tick) : 0;
  };
  const press = () => { if (down) return; if (done) { done = false; v = 0; timers.forEach(clearTimeout); timers = []; li.forEach((l) => l.classList.remove('on')); hint(); } down = true; if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }, up = () => { down = false; };
  b.onpointerdown = (e) => { b.setPointerCapture(e.pointerId); press(); }; b.onpointerup = b.onpointercancel = b.onblur = up; b.oncontextmenu = (e) => e.preventDefault();
  b.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) press(); } }; b.onkeyup = up;
  hint(); return () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
}

/* Todesfälle pro Jahr als Balken. Ein Balken ist immer ausgewählt, sein Wert steht groß darüber. */
function years(host, { lang }) {
  const $ = make(host, 'years', `<p class="read" aria-live="polite"><b></b><span></span></p><div class="bars" role="listbox" tabindex="0" aria-label="${say(lang, 'Todesfälle pro Jahr', 'Deaths per year')}"></div>`);
  import('./overdose.js').then(({ DEATHS, FIRST }) => {
    const box = $('.bars'); if (!box) return; const top = 120000, nf = (n) => n.toLocaleString(lang); let at = -1;
    box.innerHTML = [0, 40000, 80000, 120000].map((n) => `<em style="bottom:calc(28px + (100% - 28px)*${n / top})">${n ? nf(n) : ''}</em>`).join('') + DEATHS.map((d, i) => `<div role="option" id="yr${i}" data-i="${i}" aria-label="${FIRST + i}: ${nf(d)}"><i style="height:${(d / top) * 100}%"></i><small>${i % 5 === 0 || i === DEATHS.length - 1 ? FIRST + i : ''}</small></div>`).join('');
    const cells = [...box.querySelectorAll('[data-i]')];
    const pick = (i) => { i = Math.max(0, Math.min(DEATHS.length - 1, i)); if (i === at) return; cells[at]?.removeAttribute('aria-selected'); at = i; cells[i].setAttribute('aria-selected', 'true'); box.setAttribute('aria-activedescendant', 'yr' + i); $('.read b').textContent = nf(DEATHS[i]); $('.read span').textContent = say(lang, `Todesfälle im Jahr ${FIRST + i}, im Schnitt ${nf(Math.round(DEATHS[i] / (new Date(FIRST + i, 1, 29).getMonth() === 1 ? 366 : 365)))} am Tag`, `deaths in ${FIRST + i}, about ${nf(Math.round(DEATHS[i] / (new Date(FIRST + i, 1, 29).getMonth() === 1 ? 366 : 365)))} a day`); };
    box.onpointermove = box.onpointerdown = (e) => { const c = e.target.closest('[data-i]'); if (c) pick(+c.dataset.i); };
    box.onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); pick(at + d); } }; pick(DEATHS.length - 2);
  });
}

/* Heat Map der Bundesstaaten, 2022 und 2023 */
function states(host, { lang }) {
  const STEP = [15, 25, 35, 50], COL = ['#f3c9bf', '#e89080', '#dc4b40', '#a51f22', '#5e1016'], RANGE = ['< 15', '15–25', '25–35', '35–50', '≥ 50'];
  const nf = (n) => n.toLocaleString(lang, { minimumFractionDigits: 1 });
  const $ = make(host, 'states', `<div class="side"><div class="chips"><button type="button" data-y="1">2022</button><button type="button" data-y="2">2023</button></div><p class="read" aria-live="polite"><b></b><span></span></p><ul>${RANGE.map((r, i) => `<li><i style="background:${COL[i]}"></i>${r}</li>`).join('')}</ul></div><svg viewBox="-4 0 985 612" role="group" aria-label="${say(lang, 'Karte der USA', 'Map of the USA')}"></svg><details><summary>${say(lang, 'Alle Werte als Tabelle', 'All values as a table')}</summary><div></div></details>`);
  import('./overdose.js').then(({ STATES }) => {
    const svg = $('svg'); if (!svg) return; let y = 2, at = 'West Virginia', years = [32.6, 31.3];
    svg.innerHTML = STATES.map(([n, , , d]) => `<path d="${d}" data-n="${n}"/>`).join('') + '<path class="ring"/>'; const paths = [...svg.querySelectorAll('[data-n]')], ring = svg.lastElementChild;
    const show = () => {
      paths.forEach((p, i) => p.setAttribute('fill', COL[STEP.filter((v) => STATES[i][y] >= v).length])); host.querySelectorAll('[data-y]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.y === y));
      const s = STATES.find((q) => q[0] === at), rank = STATES.filter((q) => q[y] > s[y]).length + 1; ring.setAttribute('d', s[3]); $('.read b').textContent = nf(s[y]);
      $('.read span').textContent = say(lang, `${at}: Tote je 100.000 Menschen, Platz ${rank} von ${STATES.length}. Ganze USA: ${nf(years[y - 1])}.`, `${at}: deaths per 100,000 people, rank ${rank} of ${STATES.length}. USA overall: ${nf(years[y - 1])}.`);
    };
    $('.chips').onclick = (e) => { const b = e.target.closest('button'); if (b) { y = +b.dataset.y; show(); } };
    svg.onpointermove = svg.onpointerdown = (e) => { const n = e.target.dataset?.n; if (n && n !== at) { at = n; show(); } };
    $('details div').innerHTML = `<table><thead><tr><th>${say(lang, 'Bundesstaat', 'State')}</th><th>2022</th><th>2023</th></tr></thead><tbody>${STATES.map((s) => `<tr><td>${s[0]}</td><td>${nf(s[1])}</td><td>${nf(s[2])}</td></tr>`).join('')}</tbody></table>`; show();
  });
}

/* Begriffe der dritten Kartenebene mit kurzen Erklärungen */
function terms(host, { lang }) {
  const T = [
    [say(lang, 'Sucht', 'Addiction'), say(lang, 'Medizin', 'Medicine'), say(lang, 'Opioide dämpfen Schmerz und lösen Wohlgefühl aus. Der Körper gewöhnt sich daran und verlangt nach mehr. Sucht ist eine Krankheit und keine Frage des Willens.', 'Opioids dull pain and trigger a sense of well-being. The body gets used to it and asks for more. Addiction is an illness, not a question of willpower.')],
    ['OxyContin', say(lang, 'Medizin und Wirtschaft', 'Medicine and business'), say(lang, 'Schmerzmittel mit dem Wirkstoff Oxycodon, 1996 von Purdue Pharma eingeführt. 2007 zahlte die Firma 600 Millionen Dollar Strafe, weil sie das Suchtrisiko falsch dargestellt hatte.', 'A painkiller containing oxycodone, introduced by Purdue Pharma in 1996. In 2007 the company paid 600 million dollars in fines for misrepresenting the risk of addiction.')],
    ['Fentanyl', say(lang, 'Medizin', 'Medicine'), say(lang, 'Ein synthetisches Opioid, 50 bis 100 Mal so stark wie Morphin. Schon kleinste Mengen können tödlich sein, und oft wissen Konsumierende nicht, dass es beigemischt ist.', 'A synthetic opioid, 50 to 100 times as strong as morphine. Even tiny amounts can kill, and people often do not know it has been mixed in.')],
    [say(lang, 'Naloxon', 'Naloxone'), say(lang, 'Medizin', 'Medicine'), say(lang, 'Das Gegenmittel. Es verdrängt Opioide von den Rezeptoren und kann eine Überdosis aufheben, zum Beispiel als Nasenspray. Der Notruf bleibt trotzdem nötig.', 'The antidote. It pushes opioids off the receptors and can reverse an overdose, for example as a nasal spray. Calling emergency services is still necessary.')],
    ['Big Pharma', say(lang, 'Wirtschaft', 'Business'), say(lang, 'Schlagwort für die Macht großer Pharmakonzerne. In dieser Krise geht es darum, wie stark Schmerzmittel beworben und wie leicht sie verschrieben wurden.', 'A label for the power of large drug companies. In this crisis it is about how heavily painkillers were marketed and how easily they were prescribed.')],
    [say(lang, 'Lobbyismus', 'Lobbying'), say(lang, 'Politik', 'Politics'), say(lang, 'Hersteller und ihre Verbündeten gaben von 2006 bis 2015 mehr als 880 Millionen Dollar für Lobbyarbeit und Wahlkampfspenden aus. Das ermittelten AP und Center for Public Integrity.', 'From 2006 to 2015, manufacturers and their allies spent more than 880 million dollars on lobbying and campaign donations, according to AP and the Center for Public Integrity.')],
  ];
  const $ = make(host, 'terms', `<div class="cloud">${T.map(([n], i) => `<button type="button" data-i="${i}">${n}</button>`).join('')}</div><div class="text" aria-live="polite"><small></small><p></p></div>`);
  const pick = (i) => { host.querySelectorAll('button').forEach((b, n) => b.setAttribute('aria-pressed', n === i)); $('small').textContent = T[i][1]; $('p').textContent = T[i][2]; };
  $('.cloud').onclick = (e) => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i); }; pick(0);
}
export const DEMOS = { germany, dns, crypto, note, grill, rams, orbit, quiz, hold, years, states, terms };
