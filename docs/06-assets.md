# 06 – Assets

## 3D-Modelle (`src/assets/3D/`)
| Datei | Größe | Verwendung |
|---|---|---|
| `tattoo_machine.glb` | 63,6 MB | Über mich (Model3DViewer) |
| `bmw_m4_widebody__www.vecarz.com.glb` | 21,5 MB | ungenutzt (BMWModel) |
| `2021_bmw_m4_competition.glb` | 19,1 MB | ungenutzt (BMWModel) |
| `polaroid_camera.glb` | 12,8 MB | Über mich |
| `outdoor_gymnastics_pullup_bar.glb` | 7,1 MB | Über mich |
| `logitech_mechanical_gaming_keyboard.glb` | 1,7 MB | Über mich |
| `projects/4/pin.glb` | – | Germany-Algo (Project9) |
| `projects/7/pluto(1).glb` | 3,6 MB | Pluto (Project7) |
| `projects/8/pluto(1).glb` | – | Duplikat, ungenutzt |

Hinweis: Das Tattoo-Modell (63 MB) ist der größte Brocken für die Ladezeit.

## Fotos (`src/components/photography/`)
~34 Dateien (≈ 378 MB gesamt) für die Dome-Galerie (alle `png/PNG/jpg` werden automatisch geladen). Zusätzlich: `profilbild.jpg` (Über mich, Übersicht), `Understanding-Biometric-Passports.png` (PixelTransition). Einige Fotos fließen auch in die Marquee der Übersicht (`IMG_9226`, `IMG_0789`, `IMG_1887`, `IMG_6562`).

## Fonts
- `assets/fonts/fonts.css` – Google-Fonts-Importe (Inter, Playfair Display, Space Mono, Righteous, Permanent Marker, Abril Fatface, Anton, Pacifico).
- `assets/fonts/OptimusPrinceps.woff2` – lokale Brand-Schrift für OD Complaints.

## Sonstiges
- `assets/glitch.css` – Glitch-Keyframes.
- `assets/coming-soon.svg` – Platzhalter-Thumbnail.
- `assets/react.svg`, `assets/PULL.svg` – ungenutzt.

## Projekt-Thumbnails & Bilder (`components/InfinitMenu/projects/<Nr>/`)
| Ordner | Projekt | Inhalt |
|---|---|---|
| 1 | Watchfaces | thumbnail.png |
| 2 | OD Complaints | thumbnail.png, **thumbnail-transparent.png** (aktiv), 12 Screenshots `shot-*.jpg` (davon 3 mobile) |
| 3, 5, 6 | Data Viz, Opioid, Messenger | thumbnail.png |
| 4 | Germany Algo | thumbnail.png, `Project9.jsx/.css`, `germanyPath.js`, `pin.glb` |
| 7 | Pluto | thumbnail.png (1,3 MB), 6 Galeriebilder (.webp), `Project7.jsx`, `pluto(1).glb`, `Sections-1.pdf` (3,8 MB), `333333.png`, `Group 28.png` |
| 8 | – | nur `pluto(1).glb`, verwaist |
| 9–12 | Component Library, Data ViZ, Pi-Hole, Raspberry Pi | thumbnail.png |
| 13 | Dentist | thumbnail.png (2,3 MB), `praxis-1..4.jpg`, `stuhl-3d.png` |
| 14–42 | – | nur `title/description/tags.txt` (Demo-Altlast) |

Thumbnail-Empfehlung: quadratisch, PNG/WebP, ≤ 500 KB; für OD Complaints transparenter Hintergrund (RGBA, 1024²).
