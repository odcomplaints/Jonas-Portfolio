# 3D-Portfolio

Start: `npm install`, dann `npm run dev`. Fertige Seite: `npm run build` (Ergebnis in `dist/`).

- Texte, Projekte und Links: `src/content.js`. Leere Links erscheinen nicht auf der Seite. Projektbilder: `public/projects/<id>.webp`.
- Figur (Form, Farben, Posen): `src/three/figure.js`
- Szenen: `src/three/hero.js`, `holo.js`, `contact.js`
- Weg der Figur vom Stuhl aufs Podest: `src/three/actor.js` (Posen und Zeitpunkte stehen in `KEYS`, der Beginn und das Ende des Scans in `SCAN`)
- Wann Name, Text und Skills erscheinen: Liste `cards` in `src/main.js`
- Klimmzug-Pause (Weg, Posen, Anzahl): `src/three/break.js`, die Wartezeit bis dahin steht als `pause` in `src/main.js`
- Effekte: `src/sound.js`, alles wird live im Browser erzeugt, es gibt keine Audiodateien
- Zimmer und Kartons entstehen in Python mit Blender: `blender/room.py`, `blender/boxes.py`. Beide brauchen einen Zielordner, zum Beispiel `python room.py /tmp/bake`. Danach `blender/pack.py <Ordner mit den gebackenen Bildern>`. Zum Ausprobieren `python room.py preview`, nur Formen neu ausgeben `python room.py geo <Ordner>`.

Die Reihenfolge der Gegenstände im Zimmer steht in `GROUPS` in `src/three/stage.js` und muss zur Ausgabe von `room.py` passen.

Der Name im Zimmer: `src/three/name.js`, Modelle aus `blender/name.py wall` und `blender/name.py floor`. In der Vorschau lassen sich beide Varianten unten links umschalten, auf der fertigen Seite erscheint `wall`. Der Tanz beim Kontakt steht in `src/three/hakken.js`.

Die Kleiderstange: `src/three/rack.js`, Großansicht `src/three/shirtview.js`, Modell aus `blender/rack.py`. Neues Shirt: freigestelltes Foto der Vorderseite nach `blender/shirts/`, Dateinamen in `SHIRTS` in `rack.py` eintragen, `python rack.py <Ordner>` und `pack.py <Ordner>` laufen lassen, danach den Eintrag in `SHIRTS` in `src/content.js` an derselben Stelle ergänzen.
