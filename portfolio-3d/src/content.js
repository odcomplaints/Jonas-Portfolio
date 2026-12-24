// Alle Texte und Links an einem Ort.
export const CONTACT = {
  mail: 'jonas.geiger.26@gmail.com',
  // Leere Einträge werden auf der Seite nicht angezeigt.
  github: '',
  linkedin: '',
  instagram: '',
};

export const UI = {
  de: {
    about: 'Über mich', projects: 'Projekte', contact: 'Kontakt', cta: 'Schreib mir', sound: 'Ton an', soundOn: 'Ton ausschalten', soundOff: 'Ton einschalten',
    place: 'Deutschland', holoText: 'Gestaltet und baut digitale Erlebnisse, die intuitiv sind und hängen bleiben.',
    skills: 'Skills', selected: 'Ausgewählte', projectsTitle: 'Projekte',
    more: 'Mehr Projekte', less: 'Weniger zeigen', open: 'Projekt öffnen', shirtFrom: 'Aus meinem Shop-Projekt OD Complaints.', shirtDraft: 'Entwurf für mein Shop-Projekt OD Complaints.', toStudio: 'Zu den Shirts im Fotostudio', toRoom: 'Zurück ins Zimmer', shopLink: 'Zum Shop: OD Complaints', shop: 'Zum Shop', about2: 'Mehr zum Projekt', drag: 'Zum Drehen ziehen', close: 'Schließen',
    contactTitle: ['Lass uns was', 'bauen!'], contactText: 'Die Kisten sind gepackt. Fehlt nur noch deine Idee.',
    top: 'Nach oben', imprint: 'Impressum', privacy: 'Datenschutz', scroll: 'Weiter scrollen', facts: 'Fakten', lang: 'EN', langLabel: 'Switch to English',
  },
  en: {
    about: 'About', projects: 'Projects', contact: 'Contact', cta: 'Get in touch', sound: 'Sound on', soundOn: 'Turn sound off', soundOff: 'Turn sound on',
    place: 'Germany', holoText: 'Designs and builds digital experiences that feel intuitive and stick with you.',
    skills: 'Skills', selected: 'Selected', projectsTitle: 'Projects',
    more: 'More projects', less: 'Show less', open: 'Visit project', shirtFrom: 'From my shop project OD Complaints.', shirtDraft: 'Draft for my shop project OD Complaints.', toStudio: 'To the shirts in the photo studio', toRoom: 'Back to the room', shopLink: 'Visit the shop: OD Complaints', shop: 'Visit the shop', about2: 'About the project', drag: 'Drag to rotate', close: 'Close',
    contactTitle: ['Let’s build', 'something!'], contactText: 'The boxes are packed. All that’s missing is your idea.',
    top: 'Back to top', imprint: 'Legal notice', privacy: 'Privacy', scroll: 'Scroll on', facts: 'Facts', lang: 'DE', langLabel: 'Auf Deutsch umschalten',
  },
};

export const SKILLS = ['Three.js & GSAP', 'React & Vite', 'Node.js & Docker', 'Figma & Photoshop', 'Blender & After Effects'];

// T-Shirts an der Kleiderstange im Fotostudio, von links nach rechts. Bild: models/shirt_<id>.webp aus blender/shirts.py, cloth = Stofffarbe hinten.
// draft: Platzhalter, bis es das echte Shirt gibt.
export const SHIRTS = [
  { id: 'git-push', cloth: '#ece4d8', draft: true, title: 'git push --force', de: 'Helles Boxy-Shirt mit rotem Pixel-Print. Für alle, die sich ganz sicher sind.', en: 'Off-white boxy tee with a red pixel print. For people who are absolutely sure.' },
  { id: 'od-world', cloth: '#242227', draft: true, title: 'World', de: 'Schwarzes Boxy-Shirt mit der Weltkugel aus OD Complaints.', en: 'Black boxy tee with the globe from OD Complaints.' },
  { id: '404-sleep', cloth: '#d62c26', draft: true, title: 'sleep not found', de: 'Rotes Boxy-Shirt mit hellem Pixel-Print. Fehler 404, wieder zu spät geworden.', en: 'Red boxy tee with a light pixel print. Error 404, stayed up too late again.' },
  { id: 'dialog', cloth: '#c4beba', draft: true, title: 'ok / no', de: 'Graues Boxy-Shirt mit einem Fehlerfenster, das nicht mehr weggeht.', en: 'Grey boxy tee with an error window that just won’t go away.' },
  { id: 'sudo-coffee', cloth: '#242227', draft: true, title: 'sudo make coffee', de: 'Schwarzes Boxy-Shirt mit hellem Pixel-Print. Der wichtigste Befehl am Morgen.', en: 'Black boxy tee with a light pixel print. The most important command of the morning.' },
  { id: 'npm-run-dev', cloth: '#242227', title: 'npm run dev', de: 'Schwarzes Boxy-Shirt mit rotem Terminal-Print: einmal abbrechen, neu starten, weiter geht’s.', en: 'Black boxy tee with a red terminal print: cancel, restart, carry on.' },
];

export const PROJECTS = [
  {
    id: 'projekt-134340', title: 'Projekt 134340', bg: '#0d0c0e', link: 'https://pluto-neu-p88w.vercel.app/', tags: ['Three.js', 'React', 'GSAP', 'Scrollytelling'],
    de: ['Scrollytelling über Pluto', 'Pluto: The Fallen King. Eine interaktive Scrollytelling-Seite über den Zwergplaneten, seine Reise durchs Sonnensystem und den Vorbeiflug von New Horizons.'],
    en: ['Scrollytelling about Pluto', 'Pluto: The Fallen King. An interactive scrollytelling site about the dwarf planet, its journey through the solar system and the New Horizons flyby.'],
    facts: [['248', 'Jahre pro Umlauf', 'years per orbit'], ['−229 °C', 'Mitteltemperatur', 'mean temperature'], ['2015', 'New-Horizons-Vorbeiflug', 'New Horizons flyby']],
  },
  {
    id: 'od-complaints', title: 'OD Complaints', bg: '#f1ece6', link: 'https://odcomplaints.com', tags: ['React', 'TypeScript', 'Stripe', 'WebGL'],
    de: ['Tattoo-Studio und Second-Hand-Shop', 'Portfolio, Terminbuchung und Streetwear-Shop unter einer dunklen, rohen Markenwelt. Die Anzahlung läuft über Stripe, Apple Pay und Google Pay. Jedes Stück gibt es nur einmal und wird nach dem Kauf automatisch als ausverkauft markiert.'],
    en: ['Tattoo studio and second-hand shop', 'Portfolio, booking and streetwear shop within one dark, raw brand world. Deposits run through Stripe, Apple Pay and Google Pay. Every piece exists only once and is marked as sold automatically after purchase.'],
    facts: [['75+', 'Unikate im Shop', 'one-off pieces'], ['7', 'Serverless-APIs', 'serverless APIs'], ['2', 'Sprachen', 'languages']],
  },
  {
    id: 'magnetic-watchfaces', title: 'Magnetic Watchfaces', bg: '#d5cec8', tags: ['p5.js', 'matter.js', 'Physics'],
    de: ['Ziffernblätter mit echter Physik', 'Interaktive, physikalisch animierte Ziffernblätter für die Smartwatch. p5.js zeichnet, matter.js simuliert. Entstanden im Kurs Programmiertes Entwerfen als Teamprojekt mit Theo Hönig und Luzian Häbe.'],
    en: ['Watch faces with real physics', 'Interactive, physically animated watch faces for the smartwatch. p5.js draws, matter.js simulates. Created in the course Programmed Design as a team project with Theo Hönig and Luzian Häbe.'],
    facts: [['p5.js', 'Zeichnen und Animation', 'drawing and animation'], ['matter.js', 'Physik-Engine', 'physics engine'], ['2025', 'Sommersemester', 'summer term']],
  },
  {
    id: 'data-visualisation', title: 'Data Visualisation', bg: '#fbf9f6', tags: ['Three.js', 'D3.js', 'Python'],
    de: ['Handelsrouten auf dem 3D-Globus', 'Ein interaktiver 3D-Globus erzählt die Handelsrouten Neuseelands als fließende Bögen. Dicke und Farbe zeigen Volumen und Warengruppe, Filter isolieren einzelne Branchen, ein Klick auf einen Hafen zoomt heran.'],
    en: ['Trade routes on a 3D globe', 'An interactive 3D globe tells the story of New Zealand’s trade routes as flowing arcs. Width and colour show volume and type of goods, filters isolate industries, and a click on a port zooms in.'],
    facts: [['3D', 'Globus mit Handelsrouten', 'globe with trade routes'], ['D3.js', 'Datenaufbereitung', 'data preparation'], ['Three.js', 'WebGL-Rendering', 'WebGL rendering']],
  },
  {
    id: 'the-opioid-epidemic', title: 'The Opioid Epidemic', bg: '#f0cbc3', tags: ['Svelte', 'Data Journalism', 'Storytelling'],
    de: ['Datenjournalismus in Karten', 'Die Opioid-Krise in den USA als Scrollytelling mit interaktiven Karten und Diagrammen. Ziel war ein Aha-Moment: nicht nur Zahlen sehen, sondern Zusammenhänge begreifen.'],
    en: ['Data journalism in maps', 'The US opioid crisis as scrollytelling with interactive maps and charts. The goal was an aha moment: not just seeing numbers, but understanding how they connect.'],
    facts: [['CDC', 'Datenquelle', 'data source'], ['Svelte', 'Framework', 'framework'], ['Karte', 'nach Landkreis', 'by county', 'Map']],
  },
  {
    id: 'private-messenger-server', title: 'Private Messenger Server', bg: '#e5322d', tags: ['Matrix', 'Docker', 'Raspberry Pi'],
    de: ['Messenger im Arcade-Automaten', 'Ein selbst gehosteter Matrix-Messenger, der auf einem Raspberry Pi in einem Arcade-Automaten läuft. Zugang gibt es nur auf Einladung, so bleibt der Dienst ein privater Kommunikationsraum.'],
    en: ['A messenger inside an arcade cabinet', 'A self-hosted Matrix messenger running on a Raspberry Pi inside an arcade cabinet. Access is by invitation only, which keeps the service a private space.'],
    facts: [['Matrix', 'Protokoll', 'protocol'], ['Docker', 'Serverbetrieb', 'server runtime'], ['64-Bit', 'Linux-System', 'Linux system']],
  },
];

export const MORE = [
  { id: 'component-library', title: 'Component Library', bg: '#fbf9f6', tags: ['React', 'UI'], de: ['Eigene Komponenten', 'Eine Sammlung eigener Komponenten für Web-Projekte, gebaut mit Fokus auf Flexibilität und Performance.'], en: ['My own components', 'A collection of my own components for web projects, built with a focus on flexibility and performance.'], facts: [] },
  { id: 'cipher-craft', title: 'Cipher Craft', bg: '#e6e0da', tags: ['React', 'TypeScript', 'Web Crypto API'], de: ['Passwort-Generator', 'Ein interaktiver Passwort-Generator mit anpassbaren Zeichenklassen und Stärkeanalyse.'], en: ['Password generator', 'An interactive password generator with adjustable character classes and strength analysis.'], facts: [] },
  { id: 'pi-hole-ad-block', title: 'Pi-Hole AD-Block', bg: '#1d1c1e', tags: ['Raspberry Pi', 'DNS'], de: ['Werbefilter fürs Heimnetz', 'Pi-hole läuft als DNS-Filter auf einem Raspberry Pi im Arcade-Automaten und blockt Werbung und Tracking im ganzen Netz.'], en: ['Ad filter for the home network', 'Pi-hole runs as a DNS filter on a Raspberry Pi inside the arcade cabinet and blocks ads and tracking across the whole network.'], facts: [] },
  { id: 'grill-me-skill', title: 'Grill Me Skill', bg: '#171717', tags: ['AI', 'Prompt Design'], de: ['Prompt-Vorlage für KI-Agenten', 'Eine Prompt-Vorlage, die KI-Agenten durch gezielte Rückfragen zu durchdachten Ergebnissen führt.'], en: ['Prompt template for AI agents', 'A prompt template that leads AI agents to well-considered results through targeted questions.'], facts: [] },
  { id: 'adipositas-agent', title: 'Adipositas Agent', bg: '#000000', tags: ['Health', 'AI Concept'], de: ['Konzept für einen Health-Agenten', 'Konzept für einen unterstützenden Agenten mit Fokus auf verständliches Wissen und alltagstaugliche Routinen.'], en: ['Concept for a health agent', 'Concept for a supportive agent focused on clear knowledge and routines that work in daily life.'], facts: [] },
  { id: 'dieter-rams', title: 'Dieter Rams', bg: '#ffffff', tags: ['Designgeschichte', 'Braun'], de: ['Designgeschichte', 'Eine Ausarbeitung über Dieter Rams, seine zehn Thesen und den Einfluss auf gutes Produktdesign.'], en: ['Design history', 'A study of Dieter Rams, his ten principles and their influence on good product design.'], facts: [] },
];
