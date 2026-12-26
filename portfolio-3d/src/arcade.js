// Projektseite im Bildschirm des Arcade-Automaten. Läuft in einem eigenen Rahmen (arcade.html), damit sich das Layout
// nach dem Bildschirm des Automaten richtet und nicht nach dem ganzen Fenster. Gegenstück auf der Startseite: cabinet.js
import '@fontsource-variable/gabarito';
import '@fontsource-variable/martian-mono';
import './style.css';
import { sound } from './sound.js';
import * as project from './project.js';

// Einzeln aufgerufen (zum Beispiel in einem neuen Tab) geht es zur normalen Seite
if (parent === window) location.replace('./' + location.hash);
else {
  const tell = (m) => parent.postMessage({ arcade: m }, '*');
  let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'de';
  sound.play = (...a) => tell({ play: a }); // Töne spielt die Startseite, dort ist der Ton-Schalter
  document.documentElement.lang = lang;
  document.querySelector('.lang').onclick = () => { lang = lang === 'de' ? 'en' : 'de'; document.documentElement.lang = lang; project.setLang(lang); tell({ lang }); };

  // Wechsel im Automaten ersetzen den Eintrag im Verlauf: "Zurück" im Browser führt so direkt aus dem Automaten heraus
  const go = (id) => location.replace('#' + id);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); go(a.hash.slice(1)); }
    if (e.target.closest('a,button')) sound.play('click');
  });
  document.addEventListener('pointerover', (e) => { const b = e.target.closest?.('a,button'); if (b && e.pointerType === 'mouse' && !b.contains(e.relatedTarget)) sound.play('hover', 1, 0.06); });

  const page = document.getElementById('project'); let y = 0;
  page.addEventListener('scroll', () => { tell({ scroll: page.scrollTop - y }); y = page.scrollTop; }, { passive: true });
  addEventListener('message', (e) => { if (e.source === parent && e.data?.wheel) page.scrollBy({ top: e.data.wheel }); });
  project.start(lang, { go, leave: () => tell({ leave: true }), close: () => tell({ leave: true }) });
  document.fonts.ready.then(() => tell({ ready: true }));
}
