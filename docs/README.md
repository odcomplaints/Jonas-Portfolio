# Portfolio – Projektdokumentation (Admin-Handbuch)

Komplette Ausarbeitung des Portfolios von Jonas Geiger. Alle Dateien liegen in diesem Ordner und sind untereinander verlinkt.

| Datei | Inhalt |
|---|---|
| [01-architektur.md](./01-architektur.md) | Tech-Stack, Ordnerstruktur, Start/Build, Datenfluss, Morph-Animation |
| [02-bereiche.md](./02-bereiche.md) | Alle Seiten, Bereiche und Overlays mit ihren Funktionen |
| [03-komponenten.md](./03-komponenten.md) | Jede Komponente: Zweck, Ort, Verwendung, Status (aktiv / ungenutzt) |
| [04-projekte.md](./04-projekte.md) | Alle 12 Projekte mit Datenstand, Quellen und Lücken |
| [05-design-system.md](./05-design-system.md) | Farben, Typografie, Themes, Animationen, Projekt-Brands |
| [06-assets.md](./06-assets.md) | Bilder, 3D-Modelle, Fonts, Thumbnails |
| [07-admin-anleitung.md](./07-admin-anleitung.md) | Schritt-für-Schritt: Projekt hinzufügen, Texte ändern, Links setzen |
| [08-offene-punkte.md](./08-offene-punkte.md) | Bekannte Probleme, Platzhalter, Aufräum-Liste, Ideen |

## Kurzüberblick

- **Seite:** Single-Page-Portfolio, permanent im **hellen Theme** (Besucher haben keine Wahl).
- **Stack:** React 19, Vite 7, Three.js, GSAP, Motion, OGL, D3, Matter.js.
- **Drei Scroll-Etappen:** Landing (Hyperspeed) → Übersicht (Flowing Menu) → Kontakt (Formular + Herz-Orbit + Footer).
- **Drei Overlays:** Design & Code (Spin/Grid + Projektseiten), Foto & Video (Dome-Galerie), Über mich (Magic Bento).
- **Zentrale Datei für Inhalte:** [`src/content/projects.js`](../src/content/projects.js).
- **Navigation:** Staggered-Menu-Sidebar rechts (Startseite, Design & Code, Foto & Video, Über mich).

Stand: 01.11.2026
