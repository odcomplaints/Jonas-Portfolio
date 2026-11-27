// Import project thumbnails
import project1Thumb from '../components/InfinitMenu/projects/1/thumbnail.png';
import project2Thumb from '../components/InfinitMenu/projects/2/thumbnail-transparent.png';
import project3Thumb from '../components/InfinitMenu/projects/3/thumbnail.png';
import project4Thumb from '../components/InfinitMenu/projects/4/thumbnail.png';
import project5Thumb from '../components/InfinitMenu/projects/5/thumbnail.png';
import project6Thumb from '../components/InfinitMenu/projects/6/thumbnail.png';
import project7Thumb from '../components/InfinitMenu/projects/7/thumbnail.png';
import project9Thumb from '../components/InfinitMenu/projects/9/thumbnail.png';
import project10Thumb from '../components/InfinitMenu/projects/10/thumbnail.png';
import project11Thumb from '../components/InfinitMenu/projects/Pi-hole_vector_logo.svg.webp';
import project12Thumb from '../components/InfinitMenu/projects/Raspberry_Pi_Logo.svg';
import project13Thumb from '../components/InfinitMenu/projects/thumbnailv8-1600x900.png';
import shotHome from '../components/InfinitMenu/projects/2/shot-home.jpg';
import shotHomeWork from '../components/InfinitMenu/projects/2/shot-home-work.jpg';
import shotHomeProcess from '../components/InfinitMenu/projects/2/shot-home-process.jpg';
import shotWork from '../components/InfinitMenu/projects/2/shot-work.jpg';
import shotBooking from '../components/InfinitMenu/projects/2/shot-booking.jpg';
import shotShop from '../components/InfinitMenu/projects/2/shot-shop.jpg';
import shotShopGrid from '../components/InfinitMenu/projects/2/shot-shop-grid.jpg';
import shotProduct from '../components/InfinitMenu/projects/2/shot-product.jpg';
import shotAbout from '../components/InfinitMenu/projects/2/shot-about.jpg';
import shotMobileHome from '../components/InfinitMenu/projects/2/shot-mobile-home.jpg';
import shotMobileShop from '../components/InfinitMenu/projects/2/shot-mobile-shop.jpg';
import shotMobileBooking from '../components/InfinitMenu/projects/2/shot-mobile-booking.jpg';

// Import components if needed
import Project9 from '../components/InfinitMenu/projects/4/Project9';

import plutoInterface from '../components/InfinitMenu/projects/7/interface-1-1095x.png';
import plutoResearch from '../components/InfinitMenu/projects/7/recherche-1095x.jpg';
import plutoSurface from '../components/InfinitMenu/projects/7/pluto-surface.webp';
import plutoImages from '../components/InfinitMenu/projects/7/pluto-images.webp';
import plutoCharon from '../components/InfinitMenu/projects/7/charon.webp';
import plutoKuiper from '../components/InfinitMenu/projects/7/kuiperbelt.webp';
import plutoHorizons from '../components/InfinitMenu/projects/7/new-horizons.webp';
import plutoDwarfs from '../components/InfinitMenu/projects/7/dwarf-planets.webp';
import plutoDiscoveryStory from '../components/InfinitMenu/projects/7/pluto-discovery-story.webp';
import plutoKuiperStory from '../components/InfinitMenu/projects/7/pluto-kuiper-story.webp';
import plutoKuiperStudy from '../components/InfinitMenu/projects/7/pluto-kuiper-study.webp';
import plutoNewHorizonsStory from '../components/InfinitMenu/projects/7/pluto-new-horizons-story.webp';
import plutoSurfaceStory from '../components/InfinitMenu/projects/7/pluto-on-the-surface.webp';
import plutoIntro from '../components/InfinitMenu/projects/7/pluto-intro.mp4';
import caseUsers from '../components/InfinitMenu/projects/13/skrtskrti-1095x.png';
import caseProblem from '../components/InfinitMenu/projects/13/group-16-1095x.png';
import caseResearch from '../components/InfinitMenu/projects/13/group-23-1095x.png';
import casePersonas from '../components/InfinitMenu/projects/13/group-19-1095x.png';
import caseCanvas from '../components/InfinitMenu/projects/13/group-15-1-1095x.png';
import caseAdjectives from '../components/InfinitMenu/projects/13/group-25-1095x.png';
import casePrinciples from '../components/InfinitMenu/projects/13/group-21-1095x.png';
import caseMoodboard from '../components/InfinitMenu/projects/13/group-24-1095x.png';
import caseResult from '../components/InfinitMenu/projects/13/image-6-1095x.png';
import praxis1 from '../components/InfinitMenu/projects/13/praxis-1.jpg';
import praxis2 from '../components/InfinitMenu/projects/13/praxis-2.jpg';
import praxis3 from '../components/InfinitMenu/projects/13/praxis-3.jpg';
import praxis4 from '../components/InfinitMenu/projects/13/praxis-4.jpg';
import praxisChair from '../components/InfinitMenu/projects/13/stuhl-3d.png';
import watchface2 from '../components/watchfaces/Magentic2.png';
import watchface3 from '../components/watchfaces/Magentic3.png';
import watchfaceDemo2 from '../components/watchfaces/watchface_2.mov';
import watchfaceDemo3 from '../components/watchfaces/watchface_3.mov';
import patternPreview from '../components/pattern/pattern-preview.svg';
import cipherCraftThumb from '../assets/pwprojekt-hero.png';
import pdfAdipositas from '../assets/projects/pdf-backlog/pdf-adipositas-agent.jpg';
import pdfClaudeCode from '../assets/projects/pdf-backlog/pdf-claude-code.jpg';
import pdfDieterRams from '../assets/projects/pdf-backlog/pdf-dieter-rams.jpg';
import pdfGrillMeSkill from '../assets/projects/pdf-backlog/pdf-grill-me-skill.jpg';
import pdfOdComplaints from '../assets/projects/pdf-backlog/pdf-od-complaints.jpg';
import pdfOpioid from '../assets/projects/pdf-backlog/pdf-opioid-epidemic.jpg';
import pdfPatternStudies from '../assets/projects/pdf-backlog/pdf-pattern-generator.jpg';
import pdfPiHole from '../assets/projects/pdf-backlog/pdf-pi-hole.jpg';
import pdfPluto from '../assets/projects/pdf-backlog/pdf-pluto.jpg';
import pdfPrivateMessenger from '../assets/projects/pdf-backlog/pdf-private-messenger.jpg';
import pdfWatchfaces from '../assets/projects/pdf-backlog/pdf-watchfaces.jpg';
import douglasNlsDiagram from '../assets/projects/pdf-backlog/douglas-engelbart-nls.svg';
export const projects = [
  {
    "image": project1Thumb,
    "hideStack": true,
    "title": "Magentic Watchfaces",
    "description": "Interaktive, physikalisch animierte Ziffernblätter für die Apple Watch, entstanden mit p5.js und matter.js.",
    "tags": [
      "Code",
      "Physics",
      "Web App"
    ],
    "facts": [
      { "value": "p5.js", "label": "Zeichnen & Animation" },
      { "value": "matter.js", "label": "Physik-Engine" },
      { "value": "Smart Watch", "label": "Zielgerät" }
    ],
    "localVideos": [
      { "src": watchfaceDemo2, "variant": 2, "title": "Watchface 2", "poster": watchface2, "text": "Im zweiten Watchface wird ein Netz dargestellt. Dazu kommen drei unterschiedlich große Punkte, die auf Kreisbahnen wie Uhrzeiger ihre Runden drehen und die aktuelle Stunde, Minute und Sekunde abstrakt zeigen.\n\nZusätzlich verbinden Trapeze die verschiedenen Punkte miteinander. So entsteht bei jeder Zeigerstellung ein neues, individuelles Dreieck.\n\nBei jeder halben Umdrehung wird das Netz kurz losgelassen und danach wieder aufgegriffen. Dadurch entsteht ein Effekt, der an ein aufgespanntes Textil erinnert." },
      { "src": watchfaceDemo3, "variant": 3, "title": "Watchface 3", "poster": watchface3, "text": "Unser drittes Watchface stellt die Uhrzeit auf besonders abstrakte Weise dar. Anstelle von klassischen Ziffern oder Zeigern kommen hier Ellipsen in verschiedenen Größen und Farben zum Einsatz. Die weißen Ellipsen stehen für die Stunden, die schwarzen Ellipsen zeigen die Minuten, und die pinken Ellipsen repräsentieren die Sekunden.\n\nDas Ablesen der Uhrzeit erfordert dabei einen kleinen Moment der Konzentration, da dieses Watchface den höchsten Grad an Abstraktion in unserer Serie besitzt. Durch die ungewöhnliche Darstellung wird der Blick auf die Uhr zu einem bewussteren und fast schon spielerischen Akt.\n\nAls zusätzliches Highlight bietet dieses Watchface Partikeleffekte, die für eine lebendige und dynamische Optik sorgen. Außerdem gibt es eine Magnet-Funktion, die sich an- und ausschalten lässt und dem Nutzer eine weitere interaktive Möglichkeit bietet, das Zifferblatt individuell zu gestalten." }
    ],
    "watchfaces": [
      { "variant": 2 },
      { "variant": 3 }
    ],
    "gallery": [
      { "src": pdfWatchfaces, "caption": "Projektabbildung aus der PDF" }
    ],
    "details": "Im Rahmen des Kurses Programmiertes Entwerfen haben wir interaktive und animierte Ziffernblätter für eine Smart Watch entwickelt. Ziel war es, trotz technischer Einschränkungen wie begrenzter Rechenleistung und reduzierter grafischer Möglichkeiten, kreative und funktionale Watch Faces zu gestalten. Die dabei entstandenen Entwürfe verbinden visuelle Gestaltung mit physikalischer Simulation und eröffnen neue Perspektiven auf Zeitdarstellung und Interaktion.\n\nMagentic Watchfaces entstand im Kurs IG1 Programmiertes Entwerfen im Sommersemester 2025 als Teamprojekt mit Theo Hönig, Jonas Geiger und Luzian Häbe. p5.js übernimmt Zeichnung und Animation, matter.js die physikalische Simulation."
  },
  {
    "image": project2Thumb,
    "title": "OD Complaints",
    "description": "Tattoo-Studio und Second-Hand-Shop in einem: Buchung mit Anzahlung, Stripe-Checkout und 75+ Streetwear-Unikate.",
    "link": "https://odcomplaints.com",
    "tags": [
      "React",
      "TypeScript",
      "Stripe",
      "WebGL"
    ],
    "facts": [
      { "value": "13", "label": "Seiten & Routen" },
      { "value": "75+", "label": "Shop-Produkte" },
      { "value": "7", "label": "Serverless-APIs" },
      { "value": "24", "label": "Flash-Designs" },
      { "value": "2", "label": "Sprachen DE/EN" }
    ],
    "features": [
      { "title": "Buchung mit Anzahlung", "text": "Terminanfrage mit Motiv, Körperstelle und Größe. Eine Anzahlung von 50 € sichert den Termin und wird auf den Endpreis angerechnet. Bezahlt wird per Stripe, Apple Pay oder Google Pay." },
      { "title": "Verfügbarkeits-Kalender", "text": "Der eigene Date-Picker liest den Uni-Kalender als ICS-Feed ein und sperrt belegte Tage automatisch, damit nur freie Termine buchbar sind." },
      { "title": "Shop mit 75+ Unikaten", "text": "Second-Hand-Streetwear von BAPE über Supreme bis Trikots: Kategorien, Suche, Filter, Favoriten, Warenkorb und Produktseiten mit Zoom-Bild." },
      { "title": "Automatisch ausverkauft", "text": "Ein Stripe-Webhook markiert gekaufte Unikate über Upstash Redis sofort als ausverkauft, ohne dass ich etwas pflegen muss." },
      { "title": "Bestell-E-Mails", "text": "Nach jeder Zahlung gehen über Resend eine Bestätigung an den Kunden und eine Benachrichtigung an mich. Tracking-Nummern verschicke ich per Admin-Panel." },
      { "title": "WebGL-Atmosphäre", "text": "Der Hintergrund ist ein Fire-Eye-Shader (ogl), dazu kommen ein Warp-Text, Specular-Buttons, Click-Sparks, ein 3D-Karussell und ein Moodboard aus Flashes." },
      { "title": "Zweisprachig", "text": "Die komplette Oberfläche gibt es auf Deutsch und Englisch, umschaltbar über einen Globus-Button." },
      { "title": "Admin-Bereich", "text": "Ein passwortgeschützter Bereich, in dem ich Versandbestätigungen mit Tracking-Link per Klick als gebrandete E-Mail an Kunden verschicke." },
      { "title": "Rechtssicher & SEO", "text": "Impressum, Datenschutz, Sitemap, robots.txt und Meta-Tags pro Seite über react-helmet-async." }
    ],
    "design": {
      "tagline": "Consumed by desire. Unmoved by reality.",
      "intro": "Die Marke lebt von Besessenheit und Wahn. Alles ist schwarz, roh und in einem einzigen Rot gehalten. Ein feines rotes Raster, das Auge als Symbol und eine antike Serifenschrift in Versalien geben der Seite den Ton eines Tattoo-Studios, nicht eines Shops von der Stange.",
      "colors": [
        { "name": "Void", "hex": "#0A0A0A", "role": "Hintergrund" },
        { "name": "Regret Red", "hex": "#FF3939", "role": "Akzent, Headlines" },
        { "name": "Evil Eye", "hex": "#FF6F37", "role": "WebGL-Auge" },
        { "name": "Bone", "hex": "#F5F5F5", "role": "Hover, Kontrast" },
        { "name": "Ash", "hex": "#A3A3A3", "role": "Fließtext" },
        { "name": "Soot", "hex": "#171717", "role": "Flächen, Felder" }
      ],
      "fonts": [
        { "name": "Optimus Princeps", "role": "Brand-Schrift, immer in Versalien", "sample": "Get your next regret", "family": "OD Optimus" },
        { "name": "Geist", "role": "UI-Sans für Formulare und Details", "sample": "Booking, 50 EUR deposit", "family": "Inter, sans-serif" }
      ],
      "principles": [
        { "title": "Ein Akzent", "text": "Nur Überschriften und Buttons tragen das Rot. Text bleibt neutral, damit Kontrast und Lesbarkeit stimmen." },
        { "title": "Rotes Raster", "text": "Ein 96-px-Raster aus feinen roten Linien liegt unscharf über dem Schwarz und erinnert an Tattoo-Vorlagen." },
        { "title": "Roh statt glatt", "text": "Eckige Buttons, dünne Rahmen und keine Schatten. Bewegung gibt es nur dezent bei Hover und im WebGL-Hintergrund." },
        { "title": "Mobile first", "text": "Besucher kommen über Instagram. Layout, Touch-Ziele und Bilder sind zuerst für das Handy entworfen." }
      ]
    },
    "gallery": [
      { "src": shotHome, "caption": "Startseite: Fire-Eye-Hintergrund und Call-to-Action" },
      { "src": shotHomeWork, "caption": "Latest Work als Akkordeon-Galerie" },
      { "src": shotWork, "caption": "Work-Archiv" },
      { "src": shotBooking, "caption": "Buchung mit Anzahlung, Apple Pay und Google Pay" },
      { "src": shotShop, "caption": "Shop mit Kategorien und Hero" },
      { "src": shotShopGrid, "caption": "Produktraster mit Favoriten" },
      { "src": shotProduct, "caption": "Produktseite mit Details und Warenkorb" },
      { "src": shotAbout, "caption": "About und Identity Core" },
      { "src": shotHomeProcess, "caption": "Ablauf und Studio-Philosophie" },
      { "src": shotMobileHome, "caption": "Startseite mobil", "device": "mobile" },
      { "src": shotMobileShop, "caption": "Shop mobil", "device": "mobile" },
      { "src": shotMobileBooking, "caption": "Buchung mobil", "device": "mobile" },
      { "src": pdfOdComplaints, "caption": "Projektabbildung aus der PDF" }
    ],
    "details": "OD Complaints ist die Website und der Online-Shop eines Tattoo-Studios in einem. Die Seite verbindet Portfolio, Terminbuchung und Second-Hand-Streetwear-Shop unter einer dunklen, rohen Markenwelt. Besucher kommen vor allem über Instagram, deshalb ist alles mobile-first gebaut.\n\nDie Marke dreht sich um Besessenheit und Wahn: „Consumed by desire. Unmoved by reality.“ Dieser Ton zieht sich durch Texte, Rot-Schwarz-Farbwelt, Serifenschrift und den WebGL-Hintergrund.\n\nBuchung: Wer tätowiert werden möchte, füllt Kontakt, Motiv, Körperstelle und Größe aus und wählt einen freien Tag. Die Anzahlung läuft über Stripe Checkout, Apple Pay und Google Pay. Die Verfügbarkeit stammt aus einem Kalender-Feed, der über eine Serverless-Funktion gelesen wird.\n\nShop: Über 75 Unikate in Kategorien wie Hoodies, Jacken, Trikots, High Fashion und Schmuck. Jedes Stück gibt es nur einmal. Nach dem Kauf setzt ein Stripe-Webhook es automatisch auf ausverkauft und verschickt Bestätigungen an Kunde und Studio.\n\nTechnik: React 19, TypeScript, Vite und Tailwind CSS 4, Routing mit React Router, Animationen mit Motion und GSAP, WebGL mit ogl und three.js. Das Backend besteht aus sieben Serverless-Funktionen auf Vercel und Cloudflare Pages. Dazu kommen Stripe, Resend und Upstash Redis."
  },
  {
    "image": project3Thumb,
    "title": "Data Visualisation",
    "description": "Interaktiver 3D-Globus, der Handelsrouten als fließende Bögen sichtbar macht.",
    "tags": [
      "Data Viz",
      "Dashboard",
      "Interactive"
    ],
    "facts": [
      { "value": "3D", "label": "Globus mit Handelsrouten" },
      { "value": "D3.js", "label": "Datenaufbereitung" },
      { "value": "Three.js", "label": "WebGL-Rendering" }
    ],
    "features": [
      { "title": "Handelsrouten als Bögen", "text": "Dicke und Farbe der Bögen zeigen Handelsvolumen und Warengruppe." },
      { "title": "Filter nach Branche", "text": "Nutzer isolieren einzelne Industrien wie Milchprodukte, Holz oder Technologie." },
      { "title": "Zoom auf Häfen", "text": "Ein Klick fährt die Kamera heran und zeigt Importe und Exporte im Seitenpanel." },
      { "title": "Performantes Rendering", "text": "Instanced Meshes halten tausende Datenpunkte flüssig." }
    ],
    "details": "Ziel:\nTrockene Handelsstatistik soll für ein breites Publikum verständlich und spannend werden. Die Visualisierung erzählt die Handelsrouten Neuseelands als Geschichte.\n\nUmsetzung:\nAuf einem 3D-Globus (WebGL, Three.js, D3.js) werden Handelsrouten als fließende Bögen dargestellt. Dicke und Farbe der Bögen zeigen Handelsvolumen und Warengruppe, so lassen sich Größenordnung und Richtung der Warenströme intuitiv erfassen.\n\nInteraktion:\nFilter isolieren einzelne Branchen wie Milchprodukte, Holz oder Technologie. Ein Klick auf einen Hafen zoomt die Kamera heran und zeigt Importe und Exporte in einem Seitenpanel.\n\nHerausforderungen:\nTausende Datenpunkte in Echtzeit verlangten Optimierung. Instanced Meshes in Three.js halten die Bildrate flüssig. Die Rohdaten waren uneinheitlich und wurden vorab mit einem Python-Skript bereinigt.\n\nTechnik:\nFrontend mit Three.js und D3.js, Datenaufbereitung in Python (Flask liefert aggregierte JSON-Daten). So lässt sich der Datensatz unabhängig von der Visualisierung aktualisieren."
  },
  {
    "image": project4Thumb,
    "component": Project9,
    "title": "Germany Algo Visualization",
    "description": "Generative Deutschlandkarte: Der Bridson-Algorithmus (Poisson Disc Sampling) verteilt gleichmäßig zufällige Punkte innerhalb der Landesgrenzen.",
    "tags": [
      "JavaScript",
      "Algorithmus",
      "Generative Art",
      "SVG"
    ],
    "facts": [
      { "value": "O(n)", "label": "Laufzeit des Algorithmus" },
      { "value": "SVG", "label": "Karte als Vektorpfad" },
      { "value": "Poisson", "label": "Disc Sampling" }
    ],
    "features": [
      { "title": "Bridson-Algorithmus", "text": "Punkte halten einen Mindestabstand ein und wirken trotzdem organisch, nicht wie ein starres Raster." },
      { "title": "Deutschlandkarte als Maske", "text": "Der Umriss Deutschlands wird als SVG-Pfad eingelesen. Nur Punkte innerhalb der Grenzen werden gesetzt." },
      { "title": "Live-Aufbau", "text": "Die Punkte entstehen nacheinander, man sieht dem Algorithmus beim Wachsen zu." }
    ],
    "details": "Algorithmus:\nPoisson Disc Sampling nach Robert Bridson erzeugt Punktverteilungen mit garantiertem Mindestabstand in linearer Laufzeit. Das Ergebnis wirkt natürlich und wird in der Computergrafik etwa für das Platzieren von Objekten genutzt.\n\nUmsetzung:\nAls Grundlage diente ein Observable-Notebook zum Bridson-Algorithmus. Ich habe es mit dem Umriss von Deutschland (SVG-Pfad) kombiniert, sodass die Punkte die Form des Landes füllen."
  },
  {
    "image": project5Thumb,
    "title": "The Opioid Epidemic",
    "video": "https://www.youtube-nocookie.com/embed/5-nSdBQOE6g?rel=0&modestbranding=1&playsinline=1",
    "description": "Datenjournalismus als Scrollytelling: Die Opioid-Krise in interaktiven Karten und Diagrammen.",
    "tags": [
      "Social Impact",
      "Data Journalism",
      "Storytelling"
    ],
    "facts": [
      { "value": "Scrolly", "label": "Scrollytelling" },
      { "value": "Svelte", "label": "Framework" },
      { "value": "Karte", "label": "Choropleth nach Landkreis" }
    ],
    "features": [
      { "title": "Scrollytelling", "text": "Beim Scrollen passt sich die Visualisierung dem erzählten Zeitraum an." },
      { "title": "Interaktive Karten", "text": "Choropleth-Karten zeigen die Betroffenheit regional und lassen sich zoomen." },
      { "title": "Zurückhaltende Farben", "text": "Eine gedeckte Palette, Akzente nur an kritischen Wendepunkten." },
      { "title": "Erklärvideo", "text": "Ein eingebettetes Video führt in das Thema ein." }
    ],
    "gallery": [
      { "src": pdfOpioid, "caption": "Projektabbildung aus der PDF" }
    ],
    "details": "Im Rahmen des Kurses „Dreidimensionale Grundlagen im medialen Raum“ bei Prof. Franklin Hernandez-Castro setzten wir uns mit der Gestaltung und Visualisierung komplexer Datensätze im digitalen Raum auseinander. Ziel des Kurses war es nicht, Daten lediglich technisch korrekt darzustellen, sondern durch visuelle und interaktive Gestaltung ein tieferes Verständnis beim Publikum zu erzeugen. Besonders wichtig war dabei, einen Aha-Moment zu erzeugen. Einen Moment, in dem Betrachter:innen nicht nur Zahlen sehen, sondern Zusammenhänge begreifen und emotional mit dem Thema in Verbindung treten.\\n\\nIdeenfindung:\\nFür unser Hauptprojekt entschieden wir uns für die Opioid-Epidemie in den USA als zentrales Thema. Diese Wahl war sowohl inhaltlich als auch datenbezogen begründet. Einerseits handelt es sich um eine der gravierendsten Gesundheitskrisen der letzten Jahrzehnte mit tiefgreifenden sozialen, politischen und wirtschaftlichen Dimensionen. Andererseits stellt die Opioid-Krise ein Beispiel dar, bei dem große Mengen öffentlich zugänglicher Daten existieren, insbesondere über das Centers for Disease Control and Prevention (CDC). Da in Europa strenge Datenschutzrichtlinien den freien Zugriff auf vergleichbare Gesundheitsdaten erschweren, war der US-Datensatz besonders geeignet für unser Vorhaben.\\n\\nWährend der Konzeptphase beschäftigten wir uns intensiv mit möglichen Darstellungsformen. In mehreren Runden fertigten wir Skizzen und Zeichnungen an, testeten unterschiedliche Metaphern und Bildideen und diskutierten deren Wirkung. Die Darstellung sollte nicht nur informieren, sondern auch erschüttern und ein Gefühl der Dringlichkeit hervorrufen.\\n\\nDarstellung:\\nUnser Ziel war es, die Entwicklung der drogenbedingten Todesfälle von 1999 bis 2023 über alle 50 Bundesstaaten hinweg darzustellen. Dafür entschieden wir uns für eine interaktive Karte der USA mit drei Ebenen.\\n\\nHeat Map:\\nHier wird die Sterberate pro 100 000 dargestellt, also wie viele Menschen aus einer Gruppe von 100 000 Menschen an einem Drogentod sterben, genauer gesagt an einer Überdosis mit Opioiden. Je höher die Zahl, desto roter der Bundesstaat. Es ist verblüffend, wie hoch manche dieser Zahlen sind, wenn man sie vergleicht mit der Sterberate bei z. B. Auto-Unfällen.\\n\\nSpike Map:\\nHier werden die absoluten jährlichen Zahlen der Drogentoten genommen, da die Sterberate manchmal wenig aussagekräftig ist, wenn z. B. ein Bundesstaat (z. B. Kalifornien) sehr viele Einwohner hat und die Massen an Drogentoten durch die schiere Anzahl der dort lebenden Menschen nicht mehr herausstechen.\\n\\nWord Cloud:\\nDie Zahlen sind zwar schrecklich hoch und schockieren, aber es fehlt Kontext, um wirklich das Gefühl zu haben, weitreichend informiert zu werden. Das Konzept der Word Cloud fanden wir sehr interessant und konnten schließlich eine Kombination aus kartografischer Datenvisualisierung und zusätzlicher kontextueller Ebene erstellen. Diese dritte Ebene ist eine weitere Karte der USA, beinhaltet aber eine Ansammlung zentraler Begriffe rund um das Thema Opioide wie z. B. Sucht, OxyContin, Naloxon, Big Pharma und Lobbyismus.\\n\\nDie Word Cloud ist interaktiv gestaltet: Beim Anklicken eines Begriffs öffnet sich ein Fenster mit einem kurzen erklärenden Text. Dadurch können Nutzer:innen selbstständig tiefer in das Thema eintauchen und sowohl die medizinischen als auch die politischen und gesellschaftlichen Hintergründe der Krise verstehen.\\n\\nFazit:\\nRückblickend hat das Projekt gezeigt, wie wirkungsvoll Datenvisualisierung als Mittel der gesellschaftlichen Kommunikation sein kann. Durch die Kombination aus kartografischer Darstellung, zeitlicher Entwicklung und kontextueller Information gelang es uns, ein vielschichtiges Bild der Opioid-Epidemie zu vermitteln, das über reine Statistik hinausgeht. Die Visualisierung machte nicht nur das Ausmaß der Krise sichtbar, sondern eröffnete auch einen Raum für Reflexion über die Ursachen und Folgen dieser Entwicklung.\\n\\nBesonders deutlich wurde für uns, dass Gestaltung nie neutral ist: Jede Entscheidung – von der Wahl der Darstellung über Farbgebung bis hin zur Interaktivität – beeinflusst, wie ein Thema wahrgenommen und interpretiert wird. In diesem Sinne war das Projekt nicht nur eine technische oder ästhetische Übung, sondern auch eine Auseinandersetzung mit Verantwortung in der visuellen Kommunikation.\\n\\nDie Verbindung aus Heat Map, Spike Map und Word Cloud erwies sich als wirkungsvolles Mittel, um sowohl emotionale Betroffenheit als auch analytisches Verständnis zu fördern. Damit erfüllte das Projekt das zentrale Ziel des Kurses: Daten nicht nur darzustellen, sondern erfahrbar zu machen – und beim Publikum jenen Aha-Moment zu erzeugen, in dem aus Zahlen ein begreifbares gesellschaftliches Problem wird."
  },
  {
    "image": project6Thumb,
    "title": "Private Messenger Server",
    "description": "Ein selbst gehosteter Matrix-Messenger auf einem Raspberry Pi im Arcade-Automaten.",
    "tags": [
      "Matrix",
      "Docker",
      "Self-hosted"
    ],
    "facts": [
      { "value": "Matrix", "label": "Messenger-Protokoll" },
      { "value": "64-Bit", "label": "Linux-System" },
      { "value": "Docker", "label": "Serverbetrieb" },
      { "value": "Einladung", "label": "Zugang nur auf Einladung" }
    ],
    "features": [
      { "title": "Matrix-Homeserver", "text": "Ein eigener Matrix-Server stellt die private Messenger-Infrastruktur bereit." },
      { "title": "Im Arcade-Automaten", "text": "Der Homeserver läuft auf einem integrierten Raspberry Pi." },
      { "title": "Docker-Betrieb", "text": "Der Server wird in Containern auf einem 64-Bit-Linux-System betrieben." },
      { "title": "Einladungspflicht", "text": "Der Zugang ist auf eingeladene Personen beschränkt." }
    ],
    "gallery": [
      { "src": pdfPrivateMessenger, "caption": "Projektabbildung aus der PDF" }
    ],
    "details": "Konzept:\nEin eigener Matrix-Homeserver stellt die private Messenger-Infrastruktur bereit. Der Server ist in einen Arcade-Automaten integriert und läuft auf einem 64-Bit-Linux-System.\n\nBetrieb:\nDocker wird für den Serverbetrieb verwendet. Die Anmeldung ist auf eingeladene Personen beschränkt, damit der Dienst ein privater Kommunikationsraum bleibt.\n\nSchwerpunkt:\nDas Projekt verbindet Self-Hosting und private Kommunikation mit einem eigens betriebenen Homeserver."
  },
  {
    "image": project7Thumb,
    "title": "Projekt 134340",
    "description": "Pluto: The Fallen King. Eine interaktive Scrollytelling-Seite über den Zwergplaneten.",
    "link": "https://pluto-neu-p88w.vercel.app/",
    "tags": [
      "Three.js",
      "React",
      "GSAP",
      "Scrollytelling"
    ],
    "facts": [
      { "value": "2.374 km", "label": "Pluto-Durchmesser" },
      { "value": "248 Jahre", "label": "Umlaufzeit" },
      { "value": "−229 °C", "label": "Mitteltemperatur" },
      { "value": "5", "label": "Monde im System" },
      { "value": "2015", "label": "New-Horizons-Vorbeiflug" },
      { "value": "9,5 Jahre", "label": "Reisezeit von New Horizons" }
    ],
    "story": [
      { "title": "Vision", "text": "Unsere Vision war es, Pluto nicht nur als wissenschaftliches Objekt zu vermitteln, sondern als erlebbare Umgebung. Wir wollten einen Raum schaffen, in dem Besucher:innen in den Kosmos „eintreten“ können und Wissenschaft emotional wie spielerisch erfahrbar wird." },
      { "title": "Skizzen / Raumkonzept", "text": "In unseren Entwurfsskizzen war es uns wichtig, dass das Interface das Thema Pluto nicht nur darstellt, sondern auch haptisch erfahrbar macht. Zentrale Idee war eine große Kugel, die Pluto verkörpert und wie ein überdimensionaler Trackball zur Navigation genutzt werden kann. Dieses physische Interface soll im Zentrum eines immersiv konzipierten Raums stehen, der Besucher:innen visuell und räumlich in eine Weltraumatmosphäre versetzt." },
      { "title": "Physisches Interface", "text": "Ausgehend von der Erkenntnis, dass Charon – Plutos größter Mond – etwa halb so groß ist wie der Planet selbst, entstand die Idee einer computermaus-ähnlichen Steuerung. Mit vier kugelförmigen Lenkrollen hielten wir die Kugel, die Pluto darstellt, schwebend in Position. Darunter haben wir die Unterseite einer optischen Computermaus montiert. Charon wurde an ein Hebelsystem geschraubt, das die linke Maustaste derselben Maus betätigte. So entstand ein einfaches, aber wirkungsvolles Interface: Eine Art Trackball zur Navigation sowie ein zweites Element als Trigger für Interaktionen.", "images": [plutoInterface] },
      { "title": "Recherche", "text": "Die Fülle an Informationen über Pluto war verblüffend. Viele Podcasts und YouTube-Videos waren voll mit interessanten Fakten und Anekdoten. Auch in der Bücherei gab es viele Möglichkeiten, Informationen zusammenzutragen, aber oft waren die Bücher nicht auf dem aktuellen Stand.", "images": [plutoResearch] },
      { "title": "Technische Umsetzung", "text": "Pluto 3D-Exploration\nKonzept & Technik: Ziel war eine immersive Web-Anwendung zur Erkundung von Pluto, umgesetzt mit Three.js und Threlte.\nErgebnis: Eine stabile, performante Anwendung, die Pluto ästhetisch und informativ in den Mittelpunkt stellt." },
      { "title": "Unser Exponat", "text": "Durch die Kombination von kuratiertem Erzählstrang, explorativen Deep-Dives und immersiver 3D-Umgebung gelingt es, Pluto sowohl inhaltlich als auch räumlich erlebbar zu machen. Wir haben den Fokus bewusst auf Detailtiefe und Atmosphäre gelegt, um die Aufmerksamkeit der Besucher:innen zu lenken und gleichzeitig die Inhalte verständlich zu vermitteln. Die technische Umsetzung mit modernen Web-Technologien ermöglicht eine interaktive Erfahrung, die Lernen, Entdecken und spielerische Elemente miteinander verbindet. So entsteht ein Ausstellungskonzept, das Pluto nicht nur als wissenschaftliches Objekt zeigt, sondern als zugängliche, erlebbare Welt." }
    ],
    "localVideo": plutoIntro,
    "gallery": [
      { "src": plutoSurfaceStory, "caption": "Pluto-Kapitel mit der Tombaugh-Regio" },
      { "src": plutoDiscoveryStory, "caption": "Die Entdeckung: Fotoplatten und Blinkkomparator" },
      { "src": plutoNewHorizonsStory, "caption": "Das Kapitel über New Horizons" },
      { "src": plutoKuiperStory, "caption": "Einblick in die Kuipergürtel-Asteroiden" },
      { "src": plutoKuiperStudy, "caption": "Kuipergürtel-Visualisierung aus der ergänzenden Studie" },
      { "src": plutoSurface, "caption": "Plutos Oberfläche mit der Tombaugh Regio" },
      { "src": plutoImages, "caption": "Die ersten hochauflösenden Bilder von New Horizons" },
      { "src": plutoCharon, "caption": "Pluto und Charon als Doppelsystem" },
      { "src": plutoHorizons, "caption": "Die Sonde New Horizons" },
      { "src": plutoKuiper, "caption": "Der Kuipergürtel jenseits von Neptun" },
      { "src": plutoDwarfs, "caption": "Zwergplaneten im Vergleich" },
      { "src": pdfPluto, "caption": "Projektabbildung aus der Pluto-PDF" }
    ]
  },
  {
    "image": project9Thumb,
    "title": "Component Library",
    "description": "Eine Bibliothek eigener Komponenten für Web-Projekte.",
    "tags": [
      "React",
      "Komponenten",
      "UI"
    ],
    "facts": [
      { "value": "React", "label": "Komponenten" },
      { "value": "Props", "label": "Konfigurierbar" }
    ],
    "features": [
      { "title": "Selbst gebaut", "text": "Alle Komponenten sind von mir entwickelt und nicht aus einem Baukasten übernommen." },
      { "title": "Flexibel", "text": "Props steuern Farben, Größen und Verhalten, so lassen sich Komponenten in jedem Projekt wiederverwenden." },
      { "title": "Performant", "text": "Animationen und Rendering sind auf flüssige 60 FPS ausgelegt." }
    ],
    "details": "Eine Sammlung eigener Komponenten für Web-Projekte, gebaut mit Fokus auf Flexibilität und Performance. Viele der Bausteine sind in meinen anderen Projekten und in diesem Portfolio im Einsatz."
  },
  {
    "image": project10Thumb,
    "title": "Data ViZ",
    "description": "Ein Balkendiagramm, das Daten ungewöhnlich und auffällig inszeniert.",
    "tags": [
      "D3.js",
      "React",
      "Data Vis"
    ],
    "facts": [
      { "value": "D3.js", "label": "Skalen & Daten" },
      { "value": "React", "label": "Rendering" }
    ],
    "features": [
      { "title": "Ungewöhnliches Balkendiagramm", "text": "Statt trockener Rechtecke setzt die Visualisierung auf auffällige Formen und Effekte." },
      { "title": "Daten bleiben lesbar", "text": "Trotz der Optik lassen sich Werte klar vergleichen." },
      { "title": "Animierte Übergänge", "text": "Änderungen der Daten werden weich animiert." }
    ],
    "details": "Ein Experiment, wie weit sich ein klassisches Balkendiagramm gestalterisch treiben lässt, ohne die Aussage der Daten zu verlieren. Gebaut mit D3.js für Skalen und Daten und React fürs Rendering."
  },
  {
    "image": project11Thumb,
    "thumbnailFit": "contain",
    "title": "Pi-Hole AD-Block",
    "description": "Pi-hole-DNS-Filter auf einem Raspberry Pi im Arcade-Automaten.",
    "tags": [
      "Network",
      "Raspberry Pi",
      "DNS"
    ],
    "facts": [
      { "value": "Raspberry Pi", "label": "im Arcade-Automaten" },
      { "value": "Feste IP", "label": "im Heimnetz" },
      { "value": "DNS", "label": "Filter auf Netzwerkebene" }
    ],
    "features": [
      { "title": "Netzwerkweiter DNS-Filter", "text": "Die Router-DNS-Konfiguration leitet Anfragen über Pi-hole, bevor Werbung und Tracking geladen werden." },
      { "title": "Blocklisten und Ausnahmen", "text": "Blocklisten filtern bekannte Domains; bei Bedarf lassen sich Ausnahmen auf eine Whitelist setzen." },
      { "title": "Im Arcade-Automaten", "text": "Der Pi-hole-Dienst läuft auf einem Raspberry Pi mit fester IP-Adresse." },
      { "title": "Statistiken", "text": "Das Dashboard zeigt DNS-Anfragen und blockierte Domains." }
    ],
    "gallery": [
      { "src": pdfPiHole, "caption": "Projektabbildung aus der Pi-hole-PDF" }
    ],
    "details": "Aufbau:\nPi-hole läuft auf einem Raspberry Pi, der in einen Arcade-Automaten integriert ist. Eine feste IP-Adresse sorgt dafür, dass der Router den Dienst dauerhaft als DNS-Filter verwenden kann.\n\nFilterung:\nWerbe- und Tracking-Anfragen werden über Blocklisten gefiltert. Benötigte Domains können als Ausnahmen auf eine Whitelist gesetzt werden.\n\nÜberblick:\nDas Pi-hole-Dashboard macht DNS-Anfragen und blockierte Domains in Statistiken sichtbar."
  },
  {
    "image": project12Thumb,
    "thumbnailFit": "contain",
    "title": "Raspberry Pi Heim Server",
    "description": "Localer Tunnel zugriff auf Heimserver über Raspberry Pi",
    "tags": [
      "Server",
      "Raspberry Pi",
      "Tunneling"
    ],
    "facts": [
      { "value": "24/7", "label": "Selbst gehosteter Betrieb" },
      { "value": "Tunnel", "label": "Sicherer Fernzugriff" },
      { "value": "Lokal", "label": "Daten bleiben im Heimnetz" }
    ],
    "features": [
      { "title": "Fernzugriff per Tunnel", "text": "Dienste sind von überall erreichbar, ohne Ports im Router zu öffnen." },
      { "title": "Self-Hosting", "text": "Eigene Anwendungen und Dateien laufen auf eigener Hardware." },
      { "title": "Datenhoheit", "text": "Die Daten verlassen das eigene Netzwerk nicht." },
      { "title": "Stromsparend", "text": "Ein Raspberry Pi läuft dauerhaft mit minimalem Verbrauch." }
    ],
    "details": "Ein dedizierter Raspberry Pi Heim Server mit sicherem Remote-Zugang durch Tunneling-Technologie. Dieser Server ermöglicht den Zugriff auf lokale Dienste von überall auf der Welt, während die Daten sicher im eigenen Netzwerk bleiben. Perfekt für Self-Hosting von Anwendungen und Dateien."
  },
  {
    "image": project13Thumb,
    "title": "Dentist Website",
    "description": "Moderne Website für eine Zahnarztpraxis: schnell, barrierearm, SEO-optimiert und mit 3D-Zahnarztstuhl.",
    "tags": [
      "React",
      "Vite",
      "Tailwind",
      "Three.js",
      "SEO"
    ],
    "facts": [
      { "value": "6", "label": "Leistungs-Detailseiten" },
      { "value": "React 18", "label": "mit Vite & Tailwind" },
      { "value": "3D", "label": "Zahnarztstuhl & Werkzeuge" },
      { "value": "DSGVO", "label": "2-Klick-Karte" }
    ],
    "details": "Dieses Projekt verbindet eine moderne Website für eine Zahnarztpraxis mit dem Konzept einer digitalen Anamnese. Ausgangspunkt waren veraltete, wenig strukturierte Papierformulare, die Patient:innen und Praxisteam die Datenerfassung erschwerten und wichtige Gesundheitsangaben übersehen lassen konnten. Auf Basis von Fragebögen, Nutzergruppen- und Problemrecherche, Value Proposition Canvas, Ideation, Informationsarchitektur und Wireframes entstand ein digitales Konzept für Neu- und Bestandspatient:innen sowie Minderjährige mit Einbindung ihrer Eltern. Das UI setzt auf klare Abläufe, Vertrauen, barrierearme Gestaltung und einen verantwortungsvollen Umgang mit sensiblen Gesundheitsdaten.",
    "story": [
      { "title": "Problem", "text": "Die Anamnese lief bisher komplett auf Papier – und das hat im Alltag einige Probleme mit sich gebracht. Die Formulare waren nicht mehr aktuell und kaum vorsortiert, was das Erfassen der Daten unnötig umständlich gemacht hat. Dazu kam das Risiko, dass wichtige gesundheitliche Faktoren mal übersehen werden – und genau das macht es dem Zahnarzt oder der Zahnärztin schwer, eine sichere und gut durchdachte Behandlung zu planen.", "images": [caseProblem] },
      { "title": "Research", "text": "Damit mein Redesign auf einer soliden Basis steht, habe ich mir selbst ein paar Fragebögen zusammengestellt und ausgedruckt. Damit wollte ich herausfinden, was Patient:innen bei einer Anamnese wirklich wichtig ist – und was gleichzeitig für die Praxis in diesem Ablauf zählt.", "images": [caseResearch] },
      { "title": "Nutzer:in", "text": "Beim Umstieg von der Papier-Anamnese auf eine digitale Lösung hatte ich vor allem drei Nutzergruppen im Kopf, an denen ich mich konsequent orientiert habe: Neupatient:innen, die ihre Daten zum ersten Mal komplett eingeben und deshalb von einer klaren, Schritt-für-Schritt-Führung profitieren; Bestandspatient:innen, die ihre bereits gespeicherten Angaben schnell checken und bei Bedarf aktualisieren wollen; und Kinder bzw. Minderjährige, bei denen es auf eine altersgerechte Aufbereitung ankommt – und natürlich darauf, die Eltern bzw. gesetzlichen Vertreter:innen mit einzubinden.", "images": [caseUsers, casePersonas] },
      { "title": "Value Proposition Canvas", "text": "Mit dem Value Proposition Canvas ist mir schnell klar geworden, worum es im Kern geht: Der bisher ziemlich mühsame Papierkram rund um Anamnese, Dokumentation und Aufklärung soll durch eine intuitive digitale Lösung mit passenden User Flows abgelöst werden. So lassen sich die eigentlichen Ziele erreichen – nämlich Zeit sparen, das Praxisteam entlasten, die Bürokratie schlanker machen und am Ende für zufriedenere Patient:innen und mehr Vertrauen sorgen.", "images": [caseCanvas] },
      { "title": "Entwicklungsprozess", "text": "Bei der Entwicklung bin ich Schritt für Schritt vorgegangen. Los ging es mit einer offenen Ideation-Phase, in der ich erst einmal möglichst viele Ideen gesammelt habe. Diese habe ich dann in schnellen Scribbles festgehalten, anschließend über eine durchdachte Informationsarchitektur (IA) sinnvoll strukturiert und das Ganze schließlich in konkreten Wireframes ausgearbeitet – so entstand nach und nach ein tragfähiges Grundgerüst für die digitale Anamnese." },
      { "title": "Design Principles & UI Design", "text": "Auch bei den Design Principles und beim UI-Design bin ich strukturiert vorgegangen:\nDen Anfang machte eine Sammlung von Adjektiven, die das gewünschte Erscheinungsbild auf den Punkt bringen sollten: intuitiv, schnell, vertrauen, gesundheit, reduziert und anbietend.", "images": [caseAdjectives] },
      { "text": "Im nächsten Schritt habe ich diese Eigenschaften mit den ganz konkreten Bedürfnissen meiner Personas abgeglichen – zum Beispiel dem Zeitmangel und der geringen Frustrationstoleranz, der Unsicherheit im Umgang mit komplexen Interfaces (auch mal bei nachlassender Sehkraft) und der berechtigten Sorge um sensible Daten.\nAus diesem Abgleich haben sich am Ende vier zentrale Design Principles ergeben:", "images": [casePrinciples] },
      { "title": "Moodboard und Ergebnis", "text": "Ergänzend habe ich ein Moodboard erstellt, um die gewünschte Wirkung und Stimmung der Lösung schon früh greifbar zu machen. Dort habe ich verschiedene visuelle Eindrücke zu Farben, Bildsprache, Typografie und Gesamtstimmung zusammengetragen und miteinander in Beziehung gesetzt, bis ein stimmiges Gesamtbild entstanden ist. Das Moodboard hat mir dann eine klare gestalterische Richtung gegeben, die als Grundlage für alle weiteren Design- und UI-Entscheidungen gedient hat – damit die fertige Anamnese-Lösung durchgehend intuitiv, vertrauenswürdig und angenehm reduziert wirkt.", "images": [caseMoodboard] },
      { "text": "Als Ergebnis ist eine durchdachte Digitale Anamnese entstanden, die eine strukturierte, vollständige und rechtssichere Erfassung der Patientendaten ermöglicht. Darüber hinaus bietet das Konzept noch deutliches Potenzial, um in Zukunft weiter ausgebaut und noch spezifischer auf einzelne Behandlungsfälle zugeschnitten zu werden.", "images": [caseResult] }
    ],
    "gallery": [
      { "src": praxis1, "caption": "Praxis" },
      { "src": praxis2, "caption": "Behandlungsraum" },
      { "src": praxis3, "caption": "Empfang" },
      { "src": praxis4, "caption": "Details" },
      { "src": praxisChair, "caption": "3D-Zahnarztstuhl" }
    ],
    "design": {
      "tagline": "Klar, warm, vertrauenerweckend",
      "intro": "Eine reduzierte Farbwelt mit einer einzigen Akzentfarbe, großzügigem Weißraum und freundlicher Typografie (Poppins für Überschriften, Inter für Text).",
      "colors": [
        { "name": "Akzent", "hex": "#ef4444", "role": "Buttons, Highlights" },
        { "name": "Soft", "hex": "#f87171", "role": "Hover, Akzent" },
        { "name": "Tint", "hex": "#fee2e2", "role": "Flächen" },
        { "name": "Deep", "hex": "#7f1d1d", "role": "Überschriften, Kontrast" }
      ],
      "fonts": [
        { "name": "Poppins", "role": "Überschriften" },
        { "name": "Inter", "role": "Fließtext" }
      ],
      "principles": [
        { "title": "Vertrauen zuerst", "text": "Ärztin, Räume und Leistungen stehen früh im Blick." },
        { "title": "Barrierearm", "text": "Gute Kontraste, klare Struktur und große Klickflächen." },
        { "title": "Mobile first", "text": "Die meisten Patienten suchen die Praxis per Handy." }
      ]
    }
  },
  {
    "image": patternPreview,
    "title": "Pattern Studies",
    "description": "Vier generative SVG-Parkettierungen, deren Raster, Versatz und Farbwelt sich live verändern lassen.",
    "gallery": [
      { "src": pdfPatternStudies, "caption": "Pattern-Entwurf aus der PDF" }
    ],
    "tags": [
      "Svelte",
      "SVG",
      "Generative Art",
      "Creative Coding"
    ],
    "facts": [
      { "value": "04", "label": "Pattern-Varianten" },
      { "value": "08", "label": "Farbpaletten" },
      { "value": "20 px", "label": "SVG-Tiefenversatz" },
      { "value": "Live", "label": "Interaktive Parameter" }
    ],
    "features": [
      { "title": "Vier eigenständige Muster", "text": "Vier Svelte-Kompositionen untersuchen Kachelung, Spiegelung, Rotation und unterschiedliche Tile-Größen." },
      { "title": "Raster in Bewegung", "text": "Tile Count, Versatz, Rotation und Skalierung verändern die Geometrie unmittelbar." },
      { "title": "Farbwelten", "text": "Acht kuratierte Paletten reichen von Moonlight und Forest bis Neon Party und Cosmic Candy; Farben lassen sich zusätzlich anpassen." },
      { "title": "Parallelogramm als Ausgangspunkt", "text": "Die erste Studie wiederholt eine einzelne SVG-Grundform zu einer lückenlosen Parkettierung." },
      { "title": "Vektorbasiert mit Tiefe", "text": "Versetzte Schattenflächen erzeugen einen einfachen 3D-Eindruck, ohne die Muster aus dem SVG-Rendering herauszunehmen." },
      { "title": "Vom Sketch zum Vektormuster", "text": "Die Entwürfe werden zunächst skizziert und anschließend in Figma oder Illustrator ausgearbeitet." },
      { "title": "Color Theme Picker", "text": "Ein Farbschema-Picker ergänzt die kuratierten Paletten um direkte Anpassungsmöglichkeiten." }
    ],
    "details": "Pattern Studies ist eine Sammlung generativer Parkettierungen aus dem Kurs Programmiertes Entwerfen. Eine erste Studie wiederholt ein Parallelogramm auf einem SVG-Raster; vier weitere Varianten erweitern das Prinzip mit Spiegelung, Rotation und variierenden Tile-Größen.\n\nInteraktion: Über Regler lassen sich Kachelanzahl, Versatz, Rotation, Größe und Skalierung verändern. In der ersten Variante verschiebt ein Tiefenregler zusätzlich die Schattenebene. Die Komposition aktualisiert sich direkt im Browser.\n\nFarbe: Acht Paletten – darunter Moonlight, Senegal, Forest, Miami, Amber Glow, Neon Party, Electric Sunset und Cosmic Candy – können ausgewählt und mit eigenen Farben kombiniert werden. Die erste Version erzeugt Farbverläufe mit chroma.js.\n\nTechnik: Svelte rendert die Muster als SVG. Die Tile-Logik hält die Fläche auch bei unterschiedlichen Größen gefüllt."
  },
  {
    "image": pdfAdipositas,
    "title": "Adipositas Agent",
    "description": "Konzept für einen unterstützenden Agenten mit Fokus auf verständliches Wissen und alltagstaugliche Routinen.",
    "tags": [
      "Health",
      "AI Concept",
      "Research"
    ],
    "features": [
      { "title": "Wissen verständlich machen", "text": "Komplexe wissenschaftliche Inhalte sollen einfach und zugänglich kommuniziert werden." },
      { "title": "Routinen im Alltag", "text": "Gesunde Gewohnheiten sollen nachhaltig in den Alltag integrierbar sein." },
      { "title": "Unterstützen statt bewerten", "text": "Motivation und Beistand ohne Schuldzuweisungen oder Stigmatisierung." }
    ],
    "details": "Problemraum:\nDie Unterlagen fragen, wie Betroffene dabei unterstützt werden können, Adipositas zu überwinden und gesunde Gewohnheiten in den Alltag zu integrieren. Sie thematisieren außerdem Ursachen, gesundheitliche Risiken, Diagnose und die Frage, warum Veränderungen so schwer umzusetzen sind.\n\nAnsatz:\nKomplexes Wissen soll verständlich vermittelt werden. Als Schwerpunkte nennt die PDF alltagstaugliche Tipps, nachhaltigen Beistand sowie Motivation und Mindset.\n\nHaltung:\nDie Kommunikation soll Schuldzuweisungen, Stigmatisierung und ungefragte Ratschläge vermeiden. Diäten und Verbote, Wunderlösungen, Abnehmspritzen, Operationen und Crash-Diäten werden als kritische Themen eingeordnet, nicht als Empfehlungen.\n\nErgänzende Unterlage:\nFrame 5.pdf enthält nur die Überschrift „Status Quo /“ und keine weiteren Projektinformationen."
  },
  {
    "image": pdfDieterRams,
    "title": "Dieter Rams",
    "description": "Designgeschichtliche Ausarbeitung über Dieter Rams, seine zehn Thesen und den Einfluss auf gutes Produktdesign.",
    "tags": [
      "Designgeschichte",
      "Industriedesign",
      "Braun"
    ],
    "facts": [
      { "value": "1955", "label": "Beginn bei Braun" },
      { "value": "10", "label": "Thesen für gutes Design" },
      { "value": "Weniger, aber besser", "label": "Gestaltungsleitsatz" }
    ],
    "features": [
      { "title": "Historischer Kontext", "text": "Rams' Arbeit wird im Zusammenhang mit der Bauhaus-Tradition, der HfG Ulm und der Nachkriegsmoderne betrachtet." },
      { "title": "Produktanalysen", "text": "Untersucht werden unter anderem der Phonosuper SK 4, das Taschenradio T 3, das Regalsystem 606 und der Taschenrechner ET 66." },
      { "title": "Einfluss bis heute", "text": "Die Ausarbeitung ordnet Rams' Formensprache und ihre Wirkung auf digitale Produkte sowie Nachhaltigkeitsdebatten ein." }
    ],
    "details": "Thema:\nDie Ausarbeitung untersucht das Werk, die gestalterische Haltung und die historische Bedeutung des deutschen Industriedesigners Dieter Rams. Im Mittelpunkt stehen sein Wirken für Braun und Vitsœ seit den 1950er-Jahren und die Entwicklung eines funktionalistischen, reduzierten Produktdesigns.\n\nGestaltungsprinzipien:\nRams' Leitsatz „Weniger, aber besser“ und seine zehn Thesen für gutes Design werden in den historischen Kontext des deutschen Funktionalismus, der Bauhaus-Tradition und der Hochschule für Gestaltung Ulm eingeordnet.\n\nProduktanalysen:\nAn ausgewählten Entwürfen werden Materialwahl, Farbgebung, Typografie, Rasteraufbau und Bedienlogik untersucht: darunter der Phonosuper SK 4, das Taschenradio T 3, das Regalsystem 606 und der Taschenrechner ET 66.\n\nNachwirkung:\nDie Arbeit betrachtet den Einfluss auf spätere Produktgestaltung, darunter die erkennbare Inspiration für Apple-Produkte, sowie heutige Fragen zu Nachhaltigkeit, Reparierbarkeit und Wegwerfdesign."
  },
  {
    "image": douglasNlsDiagram,
    "title": "Douglas Engelbart",
    "description": "Das oN-Line System (NLS) und die Ideen hinter der „Mother of All Demos“.",
    "tags": [
      "Computer History",
      "Interaction Design",
      "NLS"
    ],
    "facts": [
      { "value": "1960er", "label": "Entwicklung am Stanford Research Institute" },
      { "value": "1968", "label": "The Mother of All Demos" }
    ],
    "features": [
      { "title": "Computermaus", "text": "Das NLS führte eine neue Form der direkten Interaktion mit dem Computer vor." },
      { "title": "Hypertext", "text": "Informationen und Dokumente konnten miteinander verknüpft werden." },
      { "title": "Zusammenarbeit in Echtzeit", "text": "Das System verband gemeinsame Dokumentbearbeitung mit Videokonferenzen." }
    ],
    "details": "Das oN-Line System:\nDouglas Engelbart entwickelte das NLS in den 1960er-Jahren am Stanford Research Institute. Das System verband neuartige Interaktions- und Kollaborationsideen und gilt als wichtiger Schritt auf dem Weg zum modernen Personal Computing.\n\nWegweisende Ideen:\nZu den im NLS vereinten Innovationen gehörten die Computermaus, Hypertext, Videokonferenzen und die gemeinsame Bearbeitung von Dokumenten in Echtzeit.\n\nPräsentation:\nInternationale Bekanntheit erlangte das System durch die Präsentation „The Mother of All Demos“ im Jahr 1968."
  },
  {
    "image": pdfGrillMeSkill,
    "title": "Grill Me Skill",
    "description": "Prompt-Vorlage, die KI-Agenten durch gezielte Rückfragen zu durchdachten Ergebnissen führt.",
    "tags": [
      "AI",
      "Prompt Design",
      "Claude Code",
      "Cursor"
    ],
    "facts": [
      { "value": "Terminal", "label": "Installation in Coding-Tools" },
      { "value": "System-Prompt", "label": "Auch in Browser-Chats" }
    ],
    "features": [
      { "title": "Erst fragen, dann lösen", "text": "Der Agent soll vage Ideen mit einzelnen Rückfragen und Vorschlägen präzisieren, statt vorschnell eine Lösung zu liefern." },
      { "title": "Für Studium und Projekte", "text": "Der Skill hilft beim Strukturieren von Hausarbeiten und Programmierideen sowie beim Lernen mit Vorlesungsfolien." },
      { "title": "Ergebnisse selbst durchdringen", "text": "Hartnäckige Rückfragen helfen, Denkfehler früh zu erkennen und KI-Ergebnisse später sicher zu vertreten." }
    ],
    "details": "Idee:\nGrill Me Skill ist eine Prompt-Vorlage für KI-Agenten. Statt voreilig Lösungen zu erzeugen, soll der Agent mit gezielten Rückfragen und eigenen Antwortvorschlägen so lange nachhaken, bis eine Idee bis ins Detail durchdacht ist.\n\nEinsatz:\nIm Studium unterstützt der Skill dabei, vage Ideen für Hausarbeiten oder Programmierprojekte zu strukturieren und sich anhand von Vorlesungsfolien auf Prüfungen vorzubereiten.\n\nIntegration:\nDer Skill wird per Terminal in Coding-Tools wie Claude Code oder Cursor installiert. Zusätzlich ist er als fester System-Prompt in Browser-Chats hinterlegt.\n\nZiel:\nDie Rückfragen sollen helfen, Denkfehler frühzeitig zu erkennen, Nacharbeit zu reduzieren und die Inhalte so gut zu verstehen, dass sich die Ergebnisse selbstständig vertreten lassen."
  },
  {
    "image": pdfClaudeCode,
    "title": "Claude Code",
    "description": "Pixel-Art-Motiv aus der Projekt-PDF; eine inhaltliche Beschreibung folgt.",
    "tags": [
      "Claude Code",
      "Platzhalter"
    ],
    "details": "Materiallage:\nDie bereitgestellte PDF enthält ausschließlich Pixel-Art und keine erläuternden Angaben zur Projektidee oder Umsetzung. Diese Seite bleibt deshalb ausdrücklich ein Platzhalter, bis weitere Projektinformationen vorliegen."
  },
  {
    "image": cipherCraftThumb,
    "title": "Cipher Craft",
    "description": "Ein interaktiver Passwort-Generator mit anpassbaren Zeichenklassen, Stärkeanalyse und lokaler Verarbeitung im Browser.",
    "link": "/projects/cipher-craft/",
    "tags": [
      "React",
      "TypeScript",
      "Web Crypto API",
      "Security"
    ],
    "facts": [
      { "value": "Web Crypto", "label": "Zufallsquelle" },
      { "value": "Lokal", "label": "Verarbeitung" },
      { "value": "Live", "label": "Stärkeanalyse" }
    ],
    "features": [
      { "title": "Passwort nach Wunsch", "text": "Länge und verwendete Zeichenklassen lassen sich direkt im Generator konfigurieren." },
      { "title": "Stärke auf einen Blick", "text": "Eine Live-Analyse zeigt die geschätzte Entropie und ordnet die Passwortstärke ein." },
      { "title": "Im Browser erzeugt", "text": "Die Anwendung nutzt die Web Crypto API und verarbeitet Passwörter lokal, ohne sie an einen Server zu senden." },
      { "title": "Direkt kopieren", "text": "Das generierte Passwort lässt sich mit einem Klick in die Zwischenablage übernehmen." }
    ],
    "details": "Cipher Craft ist ein interaktiver Passwort-Generator. Die Zeichenklassen und Länge des Passworts lassen sich anpassen; eine Live-Anzeige ordnet die Stärke ein und gibt Rückmeldung zur geschätzten Entropie.\n\nDie Zufallswerte werden über die Web Crypto API des Browsers bezogen. Die Generierung und Analyse laufen lokal im Browser; das Passwort wird nicht an einen Server übertragen. Mit der Kopierfunktion lässt es sich direkt in die Zwischenablage übernehmen.\n\nTechnik: React, TypeScript und Vite. Die Anwendung ist als eigenständige Demo in das Portfolio eingebunden."
  }
];