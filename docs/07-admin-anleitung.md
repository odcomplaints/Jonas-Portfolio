# 07 – Projekte pflegen

Jedes Projekt ist ein eigener Ordner unter [`src/content/projects/`](../src/content/projects/). Für ein neues Projekt legst du einfach einen neuen Ordner an, eine Registrierung im Code ist nicht nötig.

```
src/content/projects/od-complaints/
  content.md        Texte + Angaben (Pflicht)
  thumbnail.webp    Bild für Kugel, Grid und Karten (Pflicht)
  hero.webp         optional – großes Bild oben, sonst wird das Thumbnail genommen
  01.webp, 02.webp  Bilder für die Abschnitte
  gallery/          alles hier drin erscheint unten in der Galerie
```

## content.md

```md
---
title: OD Complaints
order: 2
visible: true
tags: [React, TypeScript, Stripe]
course: Programmiertes Entwerfen
semester: 4. Semester
team: [Jonas Geiger, Theo Hönig]
supervisors: [Prof. X]
link: https://odcomplaints.com
---

Lead-Text: ein bis drei Sätze, erscheinen groß unter dem Titel und auf den Karten.

## Buchung

Normaler Absatz. **Fett** geht auch.

![Bildunterschrift (optional)](01.jpg)

## Video

![](https://www.youtube-nocookie.com/embed/VIDEO-ID)
```

- **order**: Position auf der Kugel und im Grid (1 = zuerst).
- **visible: false** blendet das Projekt aus, ohne es zu löschen.
- **thumbnailFit: contain** für Logos, die nicht beschnitten werden sollen.
- Leere Felder werden auf der Projektseite einfach weggelassen.
- Bilder per Dateiname ohne Endung zuordnen: `![](01.jpg)` findet auch `01.webp`.
- Videos: YouTube-/Vimeo-Embed-Link oder eine `.mp4` im Ordner, z. B. `![](demo.mp4)`.

## Bilder optimieren

Bilder (PNG, JPG …) einfach in den Projektordner legen und dann ausführen:

```
npm run optimize
```

Das Skript verschiebt die Originale nach `originals/` (nicht im Git) und legt daneben eine WebP-Version an (max. 2000 px, Thumbnails max. 1200 px). Das gilt genauso für Fotos (`originals/components/photography/`) und 3D-Modelle (`originals/assets/3D/`).

Die alten Projektinhalte vor dem Umbau liegen in [`backup/projekte-2026-11-28/`](../backup/projekte-2026-11-28/), die alten Bilder, Videos und PDFs in `originals/alt-projekte/`.
