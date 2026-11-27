# 02 – Bereiche & Seiten

## Scroll-Etappen (Hauptseite)

### Etappe 1 – Landing `#home`
- **Hintergrund:** [Hyperspeed](../src/components/Hyperspeed/Hyperspeed.jsx), Preset `one` (links lila, rechts blau).
- **Inhalt:** wechselnde Begrüßung in 6 Sprachen (Hallo, 你好, Hello, Ciao, こんにちは, 안녕하세요) mit Glitch-Effekt und Font-Wechsel alle 3 s; Typewriter-Untertitel „Ich bin Jonas …"; Beschreibung „Interaction-Design Student …".
- **Warp:** Maus gedrückt halten → Hyperspeed beschleunigt, Text „Let's build something amazing together".
- **Home-Footer:** Impressum, Datenschutzerklärung, unsichtbarer **Admin**-Link (10 % Deckkraft, neben Datenschutz), Scroll-Pfeil, Social-Links (aktuell `#`).
- **Debug:** [DebugColors](../src/components/DebugColors/DebugColors.jsx) Panel für Hyperspeed-Farben.

### Etappe 2 – Übersicht `#overview`
[FlowingMenu](../src/components/FlowingMenu/FlowingMenu.jsx) mit drei Einträgen (weiß/schwarz, Marquee mit Bildern):

| Eintrag | Öffnet | Marquee-Bilder |
|---|---|---|
| Design & Code | Design-Overlay | Thumbnails Projekt 1–4 |
| Foto & Video | Foto-&-Video-Overlay | 4 Fotos |
| Über Mich | Über-mich-Overlay | Profilbild |

### Etappe 3 – Kontakt `#contact-page`
- **Links:** Kontaktformular ([Contact](../src/components/Contact/Contact.jsx)) – Name, E-Mail, Nachricht → öffnet `mailto:` an `jonas.geiger.26@gmail.com` (kein Backend).
- **Rechts:** [OrbitImages](../src/components/OrbitImages/OrbitImages.jsx) im **Herz-Preset** mit allen Projekt-Thumbnails (`shape="heart" radius=500 itemSize=150 duration=45`).
- **Unten:** [Footer](../src/components/Footer/Footer.jsx) mit großer Wortmarke „FOOTER", darunter Impressum, Datenschutz, LinkedIn, GitHub, Instagram.

## Overlays

### Design & Code
- Vollbild-Overlay (z-index 9999) mit **Zurück-Pfeil** und **Toggle spin | grid** oben mittig.
- **Spin:** [InfiniteMenu](../src/components/InfinitMenu/src/InfiniteMenu.jsx) – 3D-Kugel aus Scheiben (WebGL), bis 42 Plätze; leere Plätze zeigen „Demnächst" (nicht klickbar).
- **Grid:** [ProjectGrid](../src/components/ProjectGrid/ProjectGrid.jsx) – runde Thumbnails, nur echte Projekte.
- **Projektseite:** [ProjectDetail](../src/components/ProjectDetail/ProjectDetail.jsx) legt sich darüber.

### Projektseite (ProjectDetail) – Abschnitte in Reihenfolge
1. **Hero:** Thumbnail links (quadratisch bei Bildern, 16:9 bei interaktiver Komponente), rechts Titel, Beschreibung, Tags, Live-Button (falls `link`).
2. **Facts:** Kennzahlen-Leiste (`facts`).
3. **Video:** YouTube-Embed (`video`).
4. **Body:** Detailtext in Absätzen, „Titel:"-Zeilen werden zu Überschriften (`details`).
5. **Features:** [CardSwap](../src/components/CardSwap/CardSwap.jsx)-Kartenstapel (`features`).
6. **Design System:** Tagline, Farbpalette, Fonts, Prinzipien (`design`).
7. **Galerie:** Desktop-Screenshots als Akkordeon, Mobile-Screenshots in Handy-Rahmen (`gallery`, `device:'mobile'`).
8. **CTA:** „… ist online" mit Besuchen-Button (`link`).
9. **Weitere Projekte:** Vorschläge anhand gleicher Tags.

Responsiv: unter 900 px alles untereinander.

### Foto & Video
[PhotoVideo](../src/components/PhotoVideo/PhotoVideo.jsx) enthält nur noch die [DomeGallery](../src/components/PhotoVideo/DomeGallery.jsx) (drehbare 3D-Kuppel). Alle Bilder aus `src/components/photography/*` werden per `import.meta.glob` automatisch geladen – **neues Foto in den Ordner legen genügt**.

### Über mich
[MagicBento](../src/components/MagicBento/MagicBento.jsx) – Bento-Raster mit Spotlight/Tilt/Sparkle:
- **Mein Werdegang:** Zeitleiste (03/2025 – aktuell Student Interaktionsgestaltung, Hochschule für Gestaltung; Ausbildung/Praktika 2013–2024).
- **Über Mich:** Text + „Wo ich zuhause bin".
- **Tech-Stack-Karte:** rotiert alle 3 s durch 6 Stacks (KI-Tools, Frontend, Design/Video, Backend, Dev-Tools …).
- **Meine Hobbys.**
- **Portrait/3D:** Profilbild, [Model3DViewer](../src/components/MagicBento/Model3DViewer.jsx) (Tattoo-Maschine, Polaroid-Kamera, Tastatur, Klimmzugstange), [PixelTransition](../src/components/MagicBento/PixelTransition.jsx) (Biometrie-Pass-Bild).
- Wird per `ResizeObserver` so skaliert, dass **keine Scrollbar** nötig ist.

## Modale

| Modal | Datei | Inhalt |
|---|---|---|
| Impressum | [Impressum.jsx](../src/components/Legal/Impressum.jsx) | Angaben nach § 5 TMG, Kontakt `jonas.geiger.26@gmail.com` |
| Datenschutz | [Datenschutz.jsx](../src/components/Legal/Datenschutz.jsx) | Datenschutzerklärung |
| Admin | [AdminPanel.jsx](../src/components/Admin/AdminPanel.jsx) | Projekte bearbeiten und `projects.js` generieren (kein Passwortschutz im Code, nur versteckter Link) |

## Navigation

**StaggeredMenu** (rechts, Farben `#B497CF` / `#5227FF`, Akzent `#8400ff`): Startseite · Design & Code · Foto & Video · Über mich + Social-Links (aktuell `#`). Jeder Eintrag schließt zuerst alle Overlays (`closeOverlays`).
