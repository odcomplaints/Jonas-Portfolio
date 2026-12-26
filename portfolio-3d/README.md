# Jonas Geiger, Portfolio

Mein Portfolio als begehbares 3D-Zimmer: Schreibtisch, Fotostudio und Wohnzimmer, eine Figur mit Eigenleben, ein Hologramm mit Lebenslauf und zwölf Projektseiten. Deutsch und Englisch, für Desktop, Ultrawide, Tablet und Handy.

![Das Zimmer](public/og.jpg)

**Technik:** Three.js, GSAP, Lenis und Vite, ohne Framework. Modelle, Figur, Animationen und Texturen sind eigens für diese Seite entstanden (Blender per Python, Licht vorab gebacken). Alle Geräusche erzeugt der Browser live, es gibt keine Audiodateien.

## Starten

```sh
npm install
npm run dev      # Entwicklung
npm run build    # fertige Seite in dist/
```

## Online stellen

Vercel baut die Seite bei jedem Push auf `main` neu (Einstellungen in `vercel.json`). Suchmaschinen sind noch ausgesperrt: Soll die Seite gefunden werden, in `vercel.json` die Zeile mit `X-Robots-Tag` löschen. Eigene Domain: in Vercel unter Settings, Domains eintragen.

## Ordner

| Ordner | Inhalt |
| --- | --- |
| `src/` | Seite, Texte, Projektseiten, Geräusche |
| `src/three/` | alle 3D-Szenen und die Figur |
| `blender/` | Skripte, aus denen die Modelle und Texturen entstehen |
| `public/` | fertige Modelle, Projektbilder, Fotos |
| `scripts/` | Hilfsskript für neue Fotos |

## Inhalte und Szenen

- Texte, Projekte und Links: `src/content.js`. Leere Links erscheinen nicht auf der Seite. Projektbilder: `public/projects/<id>.webp`.
- Figur (Form, Farben, Posen): `src/three/figure.js`
- Szenen: `src/three/hero.js`, `holo.js`, `contact.js`
- Weg der Figur vom Stuhl aufs Podest: `src/three/actor.js` (Posen und Zeitpunkte stehen in `KEYS`, der Beginn und das Ende des Scans in `SCAN`)
- Wann Name, Text, Skills und Lebenslauf erscheinen: Liste `cards` in `src/main.js`
- Aufsteh-Aktionen (Automat, Liegestütze, in die Kamera schauen): `src/three/idle.js`, Klimmzüge und Gehen: `src/three/break.js`. Wie oft sie kommen, steht unter `Eigenleben` in `src/main.js`
- Effekte: `src/sound.js`, alles wird live im Browser erzeugt, es gibt keine Audiodateien

## Zimmer

- Zimmer und Kartons entstehen in Python mit Blender: `blender/room.py`, `blender/boxes.py`. Beide brauchen einen Zielordner, zum Beispiel `python room.py /tmp/bake`. Danach `blender/pack.py <Ordner mit den gebackenen Bildern>`. Zum Ausprobieren `python room.py preview`, nur Formen neu ausgeben `python room.py geo <Ordner>`.

Die Reihenfolge der Gegenstände im Zimmer steht in `GROUPS` in `src/three/stage.js` und muss zur Ausgabe von `room.py` passen.

Die Post-it-Wand über dem Schreibtisch: `src/three/notes.js` (Liste `NOTES`: Motiv, Farbe, Platz, Drehung; Kritzeleien in `D`), kein Bake nötig. Der Lebenslauf im Hologramm: Liste `CV` in `src/content.js`.

Titelbilder von Verschlusssache und Private Messenger Server: `python blender/covers.py <Ordner> cipher` und `messenger`. Die Hände der Figur entstehen beim Laden in `src/three/hand.js`.

Der Name im Zimmer: `src/three/name.js`, Modell aus `blender/name.py wall`. Das O ist der Basketballkorb, darunter steht der Mülleimer, ein Klick auf einen von beiden startet einen Wurf mit Stepback (`src/three/shoot.js`), genauso die Taste W. Würfe lassen sich beliebig schnell hintereinander auslösen. Dribblings und andere Balltricks stehen in `src/three/tricks.js`. Schaut die Figur im Stehen in die Kamera, wirft sie bei jedem Klick. Schrift für das Skript: Gabarito in Stärke 850 als TTF. Danach `python blender/pack.py <Ordner>` und `npx @gltf-transform/cli quantize` für `name_wall.glb`. Den Stepback gibt es nur zu Beginn eines frischen Wurfs, nie zweimal von derselben Stelle (`fresh` in `actor.js`).

Outfits: Oberteile, Mützen, Hosen und Schuhe stehen in `src/outfits.js`, dort auch das Startoutfit (`START`). Neue Shirts aus `SHIRTS` (`src/content.js`) erscheinen von selbst im Umkleide-Menü hinter dem Spiegel (`src/three/dressing.js`). Die Formen und Farben dazu baut `src/three/figure.js`. Der Tanz beim Kontakt steht in `src/three/hakken.js`.

## Fotostudio

Im Fotostudio fährt die Figur vor dem Teppich Skateboard und grindet eine Rail: Maße in `src/three/skate.js`, Ablauf in `ride()` und `skate()` in `visitor.js`.

Das Fotostudio nebenan: `src/three/studio.js` (Kameraschwenk in `hero.js`), Großansicht `src/three/shirtview.js`, Modelle aus `blender/studio.py` (Zielordner angeben, danach `pack.py`, dann `studio.glb`, `shirt.glb` und `can.glb` mit `npx @gltf-transform/cli quantize <datei> <datei>` verkleinern). Neues Shirt:

1. Freigestelltes Foto der Vorderseite (PNG mit Transparenz) als `blender/shirts/<id>.png` ablegen und in `SHIRTS` in `blender/shirts.py` als `('<id>', None, None)` eintragen, dann `python shirts.py` laufen lassen. Neu backen muss man dafür nichts.
2. Text und Stofffarbe in `SHIRTS` in `src/content.js` ergänzen oder einen Platzhalter (`draft: true`) ersetzen. Die Reihenfolge dort ist die Reihenfolge an der Stange, die Abstände passen sich an.

## Wohnzimmer

Das Wohnzimmer rechts: `src/three/lounge.js` (roter Bodenpfeil in `hero.js`, Fernseher, Polaroids in `POLA`, Basstest, Lampe für Abendstimmung, Fußball), Modell aus `blender/lounge.py`. Tag und Abend sind getrennt gebacken: `python lounge.py <ordner> day`, dann `python lounge.py <ordner> night`, danach `pack.py <ordner>` und `npx @gltf-transform/cli quantize` für `lounge.glb`. Die Farbe, die `pack.py` als DUSK ausgibt, gehört in `lounge.js`. Boxen und Sideboard sind eigene Entwürfe aus Beton. Das DJ-Pult in der Mitte ist gebacken, nur Drehteller, Anzeigen und Pads kommen aus `src/three/dj.js` (gleiche Maße wie im Skript); aufgelegt wird in `dj()` in `visitor.js`. Solange aufgelegt wird, zeigt der Fernseher den Pegel. Das Clublicht beim Auflegen (Traverse, Scheinwerfer, Blitze, Laser auf den Boxen; kein Strahl kreuzt die Figur) steht in `src/three/club.js`; der Abstand der Blitze (`GAP`) darf wegen Epilepsiegefahr nicht kürzer werden, bei reduzierter Bewegung bleiben sie aus. Der Ball ruht immer in der Fläche `PITCH` (vor dem Teppich, zur Kamera hin) und bewegt sich nur durch einen Klick oder die Figur, die ihn beim Dribbeln durchs ganze Zimmer führt.

In beiden Nachbarräumen kommt die Figur kurz nach der Kamera dazu: `src/three/visitor.js`. Jede Beschäftigung ist dort eine Generatorfunktion, neue kommen einfach in `ACTS` dazu.

Von allein steht die Figur für einen No-Look-Wurf auf (`solo` in `src/three/idle.js` und `shoot.js`).

## Projektseiten

- Jede Kachel öffnet eine eigene, bildschirmfüllende Seite (`src/project.js`, `src/project.css`). Die Adresse trägt die Projekt-ID, zum Beispiel `#od-complaints`, so lässt sich jede Seite direkt verlinken.
- Ein Klick auf den Arcade-Automaten (Adresse `#automat`) zeigt dieselbe Seite auf seinem Bildschirm: Die Kamera fährt heran (`flex` und `st.tube()` in `src/three/hero.js`), `src/cabinet.js` legt `arcade.html` mit `src/arcade.js` als Rahmen genau über den Bildschirm. Über die Kacheln geöffnet bleibt alles bildschirmfüllend.
- Alle Texte (Deutsch und Englisch) und die Reihenfolge der Bausteine stehen in `src/cases.js`. Oben in der Datei steht, welche Bausteine es gibt. Titel, Farbe, Schlagworte und Zahlen kommen aus `src/content.js`.
- Bilder und Videos liegen in `public/projects/<id>/`. Bilder als WebP (höchstens etwa 1700 px breit), Videos als MP4 ohne Ton. `src/media.json` enthält die Bildgrößen, damit beim Laden nichts springt. Fehlt dort ein neues Bild, funktioniert es trotzdem.
- `public/projects/magnetic-watchfaces/live/` ist der originale Code der zwei Ziffernblätter. Er startet erst auf Klick.
- `src/vault.js` ist die App im Projekt Verschlusssache: Einmal-Nachrichten und Passwort-Generator, komplett im Browser. Der Tresor liegt im localStorage und enthält nur Geheimtext, der Schlüssel steht ausschließlich im Link.
- Die kleinen Vorführungen (Deutschlandkarte, Pi-hole, Verschlüsselung, Grill Me, Rams-Zeichnungen, Pluto-Umlauf und Quiz, Bezahlknopf, Opioid-Karte) stehen in `src/demos.js`.

## Fotografie

- Die Polaroid im Zimmer, die Kamera im Fotostudio und der Knopf unter den Projekten öffnen dieselbe Seite. Adresse: `#fotografie`.
- Neue Bilder: `npm run photos -- <Ordner oder Bilder>` (JPG, PNG, WebP, AVIF, TIFF; HEIC vorher als JPG exportieren). Das Skript dreht sie richtig, entfernt alle Metadaten samt Aufnahmeort und legt zwei Größen in `public/photos/` ab. Danach erscheinen sie von selbst am Ende der Seite. Gleicher Dateiname ersetzt das alte Bild.
- Reihenfolge, Bildtexte und Serien (mit Titel und Text) stehen in `src/photos.js`. Hoch- und Querformate dürfen gemischt sein, die Zeilen füllen sich von selbst, ohne Bilder zu beschneiden.
- Zum Entfernen den Eintrag in `src/photos.js`, `src/photos.json` und die beiden Dateien löschen.

## Rechte

© 2026 Jonas Geiger. Alle Rechte vorbehalten. Gruppenprojekte nennen ihr Team auf der jeweiligen Projektseite.

Verwendete Software und Daten von anderen:

- [Three.js](https://threejs.org) und [Lenis](https://lenis.dev) (MIT), [GSAP](https://gsap.com) (Standard License)
- Schriften Gabarito und Martian Mono (SIL Open Font License), Permanent Marker (Apache License 2.0)
- In den Ziffernblättern: [p5.js](https://p5js.org) (LGPL 2.1) und [Matter.js](https://brm.io/matter-js/) (MIT)
- Opioid-Karte: Zahlen der US-Gesundheitsbehörde CDC (gemeinfrei), Umrisse aus us-atlas
