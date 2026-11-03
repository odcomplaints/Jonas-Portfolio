# 07 – Admin-Anleitung

## Projekt hinzufügen
1. Thumbnail (quadratisch PNG) nach `src/components/InfinitMenu/projects/<neue Nr>/thumbnail.png` legen. Weitere Bilder daneben ablegen.
2. In [`src/content/projects.js`](../src/content/projects.js) oben importieren:
   ```js
   import project14Thumb from '../components/InfinitMenu/projects/14/thumbnail.png';
   import shotX from '../components/InfinitMenu/projects/14/shot-x.jpg';
   ```
3. Neues Objekt ans Array hängen (Reihenfolge = Anzeigereihenfolge). **Für `image` den Import verwenden, nicht den String-Pfad** (siehe [08](./08-offene-punkte.md), Punkt 1).
4. `npm run dev` → Design & Code öffnen, prüfen. Dann `npm run build`.

## Datenformat eines Projekts

```js
{
  "image": project14Thumb,              // Pflicht
  "title": "Name",                      // Pflicht
  "description": "Ein Satz",            // Lead unter Titel
  "link": "https://…",                  // optional: aktiviert Button + CTA „… ist online"
  "video": "https://www.youtube.com/embed/ID?rel=0",   // optional
  "tags": ["React", "WebGL"],           // auch für „Weitere Projekte"
  "facts": [{ "value": "75+", "label": "Produkte" }],
  "features": [{ "title": "…", "text": "…" }],          // CardSwap-Karten
  "gallery": [
    { "src": shotX, "caption": "…" },
    { "src": shotM, "caption": "…", "device": "mobile" } // Handy-Rahmen
  ],
  "design": {
    "tagline": "…", "intro": "…",
    "colors": [{ "name": "…", "hex": "#000000", "role": "…" }],
    "fonts": [{ "name": "…", "role": "…" }],
    "principles": [{ "title": "…", "text": "…" }]
  },
  "details": "Absatz 1\n\nTitel:\nAbsatz 2"  // Absätze durch Leerzeile; „Titel:"-Zeile am Anfang = Überschrift
}
```

Alle Felder außer `image`/`title` sind optional – fehlende Abschnitte werden einfach nicht angezeigt.

## Projekt ändern / entfernen
- Texte: Eintrag in `projects.js` bearbeiten.
- Entfernen: Objekt löschen. Folgende Stellen aktualisieren sich automatisch (Spin, Grid, Orbit, „Weitere Projekte").
- Thumbnail tauschen: Datei ersetzen oder Import-Pfad ändern.

## Admin-Panel (UI)
1. Auf der Landing-Seite unten links neben „Datenschutzerklärung" den fast unsichtbaren Link **Admin** klicken.
2. Editierbar sind nur: Title, Description, Tags, Details, Link; dazu „Add New Project" und „Remove Project".
3. **Generate Code** gibt `export const projects = [...]` als JSON aus, das du **manuell** in `projects.js` einfügst. Achtung: Es ist reines JSON – Bild-Imports (`image`, `gallery[].src`) werden zu aufgelösten URL-Strings und die `import`-Zeilen fehlen. `facts`, `features`, `gallery`, `design`, `video` bleiben zwar erhalten, sind aber nicht editierbar. Bei komplexen Einträgen deshalb **direkt `projects.js` bearbeiten** und das Panel höchstens als Ansicht nutzen.
4. Es gibt **keinen Passwortschutz**; geschützt ist nur durch Unauffälligkeit.

## Häufige Anpassungen

| Wunsch | Wo |
|---|---|
| Social-Links setzen | `App.jsx` (`socialItems`, Home-Footer), `Footer.jsx` (`href="#"`) |
| Kontakt-Mail ändern | `Contact.jsx` (`CONTACT_MAIL`), `Impressum.jsx` |
| Begrüßungstexte | `App.jsx` (`greetings`, `introductions`, `fontList`) |
| Landing-Text | `App.jsx` (Typewriter in `.description-text`) |
| Landing-Farben | `Hyperspeed.jsx` (`hyperspeedPresets.one`) oder DebugColors-Panel |
| Sidebar-Farben | `App.jsx` `<StaggeredMenu colors accentColor …>` |
| Sidebar-Einträge | `App.jsx` `menuItems` |
| Werdegang / Hobbys / Tech-Stack | `MagicBento.jsx` (Timeline ab ca. Zeile 483, `techStacks` ca. 346) |
| Fotos | Dateien in `src/components/photography/` legen/löschen |
| Orbit-Form | `Contact.jsx` (`shape="heart"` oder `"ellipse"`, `radius`, `itemSize`) |
| Footer-Wort | `Footer.jsx` (`wordmark`) |
| Impressum / Datenschutz | `Legal/Impressum.jsx`, `Legal/Datenschutz.jsx` |
| Maximale Slots Spin-Menü | `App.jsx` `designItems` (`42`) |
| Hero-Layout Projektseite | `ProjectDetail.css` (`.project-detail-shell`) |

## Qualitätssicherung vor Veröffentlichung
1. `npm run lint`
2. `npm run build` (muss ohne Fehler laufen) und `npm run preview` → alle Thumbnails sichtbar?
3. Jedes Projekt öffnen: Hero, Facts, Features, Galerie, Link.
4. Mobil testen (< 900 px).
5. Impressum/Datenschutz prüfen.
