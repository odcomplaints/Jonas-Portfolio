# 04 – Projekte

Datenquellen: [`src/content/projects.js`](../src/content/projects.js) für die ursprünglichen Projekte und [`src/content/project-settings.json`](../src/content/project-settings.json) für Änderungen aus dem lokalen Admin-Panel. Sichtbarkeit und Reihenfolge gelten für Spin, Grid, Orbit und verwandte Projekte. Die ursprünglichen Thumbnail-Pfade stehen in den Bild-Imports.

## Übersicht

| # | Titel | Tags | Facts | Features | Galerie | Design | Video | Link | Qualität der Inhalte |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Watchfaces | Code, Physics, Web App | 3 | 4 | – | – | – | – | Beschreibung echt, `description` noch „blabla", Rest ergänzt |
| 2 | OD Complaints | React, TypeScript, Stripe, WebGL | 5 | 9 | 12 | ✔ | – | odcomplaints.com* | ★ vollständig, aus Quellprojekt |
| 3 | Data Visualisation | Data Viz, Dashboard, Interactive | 3 | 4 | – | – | – | – | englischer Platzhaltertext („Project Gamma") |
| 4 | Germany Algo Visualization | JavaScript, Algorithmus, Generative Art, SVG | 3 | 3 | – | – | – | – | aus Quellprojekt (bridsons-algorithm) |
| 5 | The Opioid Epidemic | Social Impact, Data Journalism, Storytelling | 3 | 4 | – | – | ✔ YouTube | – | englischer Platzhaltertext („Project Epsilon") |
| 6 | Private Messenger Server | Mobile, Security, Socket.io | 3 | 4 | – | – | – | – | englischer Platzhaltertext („Project Zeta") |
| 7 | Projekt 134340 (Pluto) | Three.js, React, GSAP, Scrollytelling | 5 | 8 | 6 | – | – | – | ★ aus Quellprojekt PLUTOBIG |
| 8 | Component Library | D3.js, React, Data Vis | 2 | 3 | – | – | – | – | generisch, Tags passen nicht (D3/Data Vis) |
| 9 | Data ViZ | D3.js, React, Data Vis | 2 | 3 | – | – | – | – | generisch |
| 10 | Pi-Hole AD-Block | Network, Raspberry Pi, DNS | 3 | 4 | – | – | – | – | generisch |
| 11 | Raspberry Pi Heim Server | Server, Raspberry Pi, Tunneling | 3 | 4 | – | – | – | – | generisch |
| 12 | Dentist Website | React, Vite, Tailwind, Three.js, SEO | 4 | 11 | 5 | ✔ | – | – | ★ aus Quellprojekt Dentist |

\* URL stammt aus der Sitemap des Quellprojekts, bitte bestätigen.

Der Eintrag „Project: My Own Shop" (HELLYEAH) wurde entfernt.

## Quellprojekte auf der Festplatte

| Projekt | Quelle |
|---|---|
| OD Complaints | `C:\Users\jonas\Desktop\tattoshopv2c` |
| Pluto | `…\Neuer Ordner\Programmiertes\PLUTOBIG` (React) + Varianten `PlutoNeu`, `PlutoSvelte`, `PlutoCharon`, `kuiperbelt`, `sonnensystrem` |
| Germany Algo | `…\Programmiertes\bridsons-algorithm` |
| Dentist | `…\Programmiertes\Dentist` (+ Next.js-Prototyp `DentistHub`/`denthub`) |
| Startup-Footer, Orbit | `…\Neuer Ordner\Programmiertes\startup` |
| Weitere unverbaute Ideen | `DesignGeschichte`, `pattern`, `LofiTrack`, `threlte-spaceship`, `tezeract`, `HELLYEAH-main` |

Für Projekt 1, 3, 5, 6, 8, 9, 10, 11 wurden **keine Quellen** gefunden; deren Texte sind aus den vorhandenen Kurzbeschreibungen abgeleitet und sollten von dir geprüft werden.

## Projektdetails

### 1 – Watchfaces
Kurs „Programmiertes Entwerfen": interaktive Ziffernblätter für Smart Watches mit p5.js + matter.js. Fakten: p5.js / matter.js / Smart Watch. 4 Features (physikalische Zeit, Interaktion, reduziert gedacht, mehrere Entwürfe).

### 2 – OD Complaints
Tattoo-Studio + Second-Hand-Shop. Stack: React 19, TypeScript, Vite, Tailwind 4, React Router, Motion, GSAP, ogl, three.js, Stripe, Resend, Upstash Redis, 7 Serverless-Funktionen (Vercel/Cloudflare). Features: Buchung mit 50-€-Anzahlung, ICS-Verfügbarkeitskalender, 75+ Unikate, Webhook „ausverkauft", Bestell-Mails, WebGL-Atmosphäre, DE/EN, Admin, Legal & SEO. Thumbnail: `projects/2/thumbnail-transparent.png` (transparenter Hintergrund, Roter Augen-Logo). Design-System siehe [05](./05-design-system.md).

### 3 – Data Visualisation
3D-Globus mit Handelsrouten (Neuseeland) als Bögen, Filter, Zoom auf Häfen. Stack laut Text: WebGL, D3, Three.js (Instanced Meshes), Python/Flask. *Platzhalter-Text, englisch.*

### 4 – Germany Algo Visualization
Bridson-Algorithmus (Poisson Disc Sampling) füllt eine SVG-Deutschlandkarte. Interaktive Komponente existiert (`Project9.jsx`), ist aber nicht als Hero eingebunden.

### 5 – The Opioid Epidemic
Scrollytelling-Datenjournalismus (Svelte, LayerCake, Mapbox laut Text). Enthält eingebettetes YouTube-Video `5-nSdBQOE6g`. *Platzhalter-Text, englisch.*

### 6 – Private Messenger Server
E2EE-Messenger (Signal-Protokoll, Socket.io, PWA, IndexedDB). *Platzhalter-Text, englisch.*

### 7 – Projekt 134340 (Pluto)
„Pluto: The Fallen King": Scrollytelling mit 3D-Pluto, Fakten-Karten, Charon, Monden, Timeline 1930–2015, Galerie. Bilder in `projects/7/` (pluto-surface, pluto-images, charon, kuiperbelt, new-horizons, dwarf-planets). Varianten als Svelte-Prototypen vorhanden.

### 8 / 9 – Component Library, Data ViZ
Kurzeinträge mit generischen Features.

### 10 / 11 – Pi-Hole, Raspberry Pi Server
Heimnetz-Projekte (DNS-Filter, Tunnel-Fernzugriff). Thumbnails: `Pi-hole_vector_logo.svg.webp` und `Raspberry_Pi_Logo.svg`; beide werden in den Projektübersichten vollständig eingepasst.

### 12 – Dentist Website
Praxis-Website (React 18, Vite, Tailwind, Router, Helmet, Lucide, Three.js): Leistungsseiten, SEO/Schema.org, DSGVO-2-Klick-Karte, FAQ, Magic Bento, Dark-Mode, 3D-Stuhl. Galerie `projects/13/praxis-1..4.jpg`, `stuhl-3d.png`. Praxisdaten (Adresse, Telefon) bewusst nicht übernommen. Ausbaustufe DentHub (Next.js, KI-Chatbot, Terminbuchung).

## Projekt-Ordner `projects/`
- `1`–`13`: enthalten Thumbnail + teils Bilder/Komponenten (`2`: 17 Dateien Screenshots, `7`: 15 Dateien, `13`: 9 Dateien).
- `14`–`42`: je `description.txt`, `tags.txt`, `title.txt` – Altlast der Demo, für „Demnächst"-Plätze nicht nötig.
- Thumbnail-Ordnernummern ≠ Listenposition (Ordner 13 gehört zu Dentist, Ordner 7 zu Pluto, Ordner 8 ist nun verwaist, in `projects.js` aber noch als ungenutzter Import `project8Thumb` vorhanden).
