# 07 – Admin-Anleitung

## Lokales Admin-Panel

1. Im Projektordner `npm run dev` starten und die vom Terminal angezeigte lokale Adresse mit `/admin` öffnen, z. B. `http://localhost:5173/admin`. Auf der Desktop-Startseite führt im Entwicklungsmodus auch der Link **Admin** dorthin.
2. Projekte suchen, bearbeiten, sortieren und über **Auf der Website sichtbar** ein- oder ausblenden. Die Vorschau zeigt auch ungespeicherte Änderungen.
3. Neue Projekte beginnen ausgeblendet und benötigen einen eindeutigen Titel und ein Thumbnail. Bilder und Galerie lassen sich als PNG, JPEG oder WebP bis 5 MB hochladen; Galerieeinträge können sortiert und entfernt werden.
4. **Änderungen speichern** schreibt die Einstellungen nach [`src/content/project-settings.json`](../src/content/project-settings.json). Hochgeladene Bilder werden sofort unter `public/admin-media/` abgelegt, auch wenn danach nicht gespeichert wird.
5. Einstellungen und hochgeladene Bilder mit dem Projekt sichern bzw. beim Deployment mitnehmen. Anschließend `npm run build` ausführen und die Website neu veröffentlichen. Änderungen sind nicht automatisch online.

Das Panel und seine Schreib-API sind nur im lokalen Vite-Entwicklungsserver verfügbar, nicht im Produktions-Build. Es gibt keinen Login; andere lokale Programme und Nutzer desselben Rechners können darauf zugreifen. Den Entwicklungsserver nicht als öffentliches Admin-System betreiben. Ausgeblendete oder entfernte Projekte sind keine vertraulichen Daten und können weiterhin in Quelldateien oder im Build enthalten sein.

Ausgeblendete Projekte erscheinen weder in Grid und Spin noch im Kontakt-Orbit oder unter „Weitere Projekte“. Das Spin-Menü unterstützt höchstens 42 sichtbare Projekte. Löschen entfernt den Eintrag aus der Website, löscht aber keine Bilddateien; nicht mehr benötigte hochgeladene Bilder können nach Prüfung ihrer Verwendung manuell entfernt werden.

Bei gleichzeitig geöffneten Admin-Tabs wird ein Konflikt beim Speichern gemeldet; dann die Seite neu laden und Änderungen erneut vornehmen. Für eine Sicherung vor größeren Änderungen `project-settings.json` und `public/admin-media/` kopieren. Spezielle Projektinhalte wie Story, Design, lokale Videos und interaktive Komponenten bleiben beim Bearbeiten erhalten, werden aber weiterhin im Code gepflegt.

## Datenformat eines Projekts

```js
{
  "image": project14Thumb,              // Pflicht
  "thumbnailFit": "contain",           // optional: Logo vollständig in der Vorschau einpassen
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

## Projekte im Code pflegen

[`src/content/projects.js`](../src/content/projects.js) enthält die ursprünglichen Projekte und ihre importierten Medien. Das Panel speichert bearbeitbare Felder und die Reihenfolge separat in `project-settings.json`; gespeicherte Werte überschreiben die entsprechenden Angaben aus `projects.js`. Neue Basiseinträge erscheinen am Ende. Die ursprünglichen Titel dienen als interne Zuordnung und dürfen nach einer Speicherung nicht direkt in `projects.js` geändert werden. Titel stattdessen im Panel ändern. Original-Galeriebilder werden anhand ihrer Position in der ursprünglichen Galerie zugeordnet; diese Reihenfolge im Code nach einer Speicherung nicht verändern.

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
