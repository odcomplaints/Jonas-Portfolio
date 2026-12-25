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
export const DEMOS = { germany, dns, crypto, grill, rams };
