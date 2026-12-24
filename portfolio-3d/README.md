# 3D-Portfolio

Start: `npm install`, dann `npm run dev`. Fertige Seite: `npm run build` (Ergebnis in `dist/`).

- Texte, Projekte und Links: `src/content.js`. Leere Links erscheinen nicht auf der Seite. Projektbilder: `public/projects/<id>.webp`.
- Figur (Form, Farben, Posen): `src/three/figure.js`
- Szenen: `src/three/hero.js`, `holo.js`, `contact.js`
- Zimmer und Kartons entstehen in Python mit Blender: `blender/room.py`, `blender/boxes.py`. Danach `blender/pack.py <Ordner mit den gebackenen Bildern>`. Zum Ausprobieren `python room.py preview`, nur Formen neu ausgeben `python room.py geo`.
