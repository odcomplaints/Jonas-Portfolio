# 08 – Offene Punkte & Aufräum-Liste

## Kritisch
1. **Thumbnail-Pfade in `projects.js` sind Strings** (`"/src/components/InfinitMenu/projects/N/thumbnail.png"`) statt der importierten Variablen (`project1Thumb` …). Im Dev-Server funktioniert das, im **Produktions-Build** können diese Pfade ins Leere laufen (nur Projekt 2 nutzt den Import). Lösung: bei jedem Eintrag `"image": projectNThumb` setzen. Vor dem Deployment mit `npm run preview` prüfen.
2. **Admin-Panel ohne Passwort** (siehe 07). Vor Veröffentlichung entfernen oder schützen.
3. **Social-Links** (LinkedIn, GitHub, Instagram) zeigen auf `#` in Sidebar, Home-Footer und Footer.
4. **Kontaktformular** nutzt `mailto:` – öffnet nur das Mail-Programm des Besuchers, kein Versand per Server.

## Inhalte
| Thema | Stand |
|---|---|
| Watchfaces | `description` lautet noch „blabla mit p5.js + matter.js" |
| Data Visualisation, Opioid, Messenger | englische Platzhalter-Details („Project Gamma/Epsilon/Zeta") |
| Component Library, Data ViZ, Pi-Hole, Raspberry Pi | generisch; Component Library/Data ViZ haben identische Tags |
| Projekte 1, 3, 5, 6, 8–11 | keine Galerien, keine Links, keine echten Bilder |
| OD Complaints Link | `odcomplaints.com` aus Sitemap, bestätigen |
| Dentist | Kein Link, Praxisdaten bewusst weggelassen |
| Pluto | Zuordnung „Projekt 134340 = Pluto" bestätigen |
| Interaktive Heros | `Project7` (Pluto-3D) und `Project9` (Germany) sind importiert, aber in keinem Eintrag als `component` gesetzt; Hero zeigt nur das Thumbnail |
| Über mich | Tech-Stack-Karte enthält teils Tools, die evtl. nicht (mehr) zutreffen (Express, MongoDB, Firebase, Docker) – prüfen |
| Footer | „FOOTER" ist als Platzhalter-Wortmarke gesetzt |

## Technische Schulden
- **Große Assets:** `tattoo_machine.glb` 63 MB, Fotos ≈ 378 MB, `thumbnail.png` Dentist 2,3 MB / Pluto 1,3 MB, `Sections-1.pdf` 3,8 MB. Komprimieren (WebP, Draco/Meshopt für GLB) oder lazy-loaden.
- **Bundle > 500 kB** (Vite-Warnung): Code-Splitting per `import()` für Hyperspeed, InfiniteMenu, MagicBento.
- **Grid-Modus:** kein Zurückfliegen des Thumbnails, nur Fade.
- **Spin-Menü:** 42 Plätze fest; leere Plätze „Demnächst".
- **Landing:** `DebugColors`-Panel ist im Produktivbetrieb unnötig (nur Entwickler).
- **Dark-Mode-Variablen** in `App.css` ungenutzt.
- **Fonts** werden von Google Fonts geladen (DSGVO: besser lokal hosten, im Datenschutz erwähnen).
- **Playwright/HMR:** nach Änderungen manchmal alte Fehler, Seite neu laden.

## Aufräum-Liste (löschbar ohne Funktionsverlust)
- `src/components/Model3D/` (BMW, ungenutzt) und `src/assets/3D/*bmw*.glb` (40 MB)
- `src/components/FluidGlass/`, `src/components/TextPressure/` (leer)
- `src/components/FlowingMenu/BosshaftesPortfolio.code-workspace`
- `src/components/InfinitMenu/{index.html,package.json,package-lock.json,vite.config.js,node_modules,public,src/App.jsx,src/main.jsx}`
- `src/components/InfinitMenu/projects/8/` (verwaist) und `projects/14`–`42`
- `src/App.css_debug_patch`
- `src/assets/react.svg`, `src/assets/PULL.svg`
- ungenutzt: `ClickSpark`, `LightRays`, `Stepper` (behalten, falls Wiederverwendung geplant)
- Dubletten: `projects/7/Sections-1.pdf`, `333333.png`, `Group 28.png` prüfen

## Ideen aus dem Startup-Projekt (noch nicht übernommen)
Quelle: `…\Programmiertes\startup`. Footer und Orbit sind bereits übernommen. Weitere Komponenten dort wurden aufgelistet, aber nicht eingebaut.

## Rechtliches
- Impressum/Datenschutz enthalten reale Personendaten – regelmäßig prüfen.
- YouTube-Embed (Opioid) lädt Google-Inhalte ohne Einwilligung → ggf. 2-Klick-Lösung (wie im Dentist-Projekt) bauen oder `youtube-nocookie.com` nutzen.
- Fotos/Modelle: Lizenz prüfen (z. B. BMW-Modell von vecarz.com).
