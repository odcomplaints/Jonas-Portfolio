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
    skills: 'Skills', cv: 'Lebenslauf', selected: 'Ausgewählte', projectsTitle: 'Projekte',
    more: 'Mehr Projekte', less: 'Weniger zeigen', open: 'Projekt öffnen', shirtFrom: 'Aus meinem Shop-Projekt OD Complaints.', shirtDraft: 'Entwurf für mein Shop-Projekt OD Complaints.', toStudio: 'Zu den Shirts im Fotostudio', toLounge: 'Ins Wohnzimmer', toRoom: 'Zurück ins Zimmer', shopLink: 'Zum Shop: OD Complaints', shop: 'Zum Shop', putOn: 'Anziehen', about2: 'Mehr zum Projekt', drag: 'Zum Drehen ziehen', close: 'Schließen',
    outfit: 'Umziehen', mix: 'Zufällig mischen', slots: { top: 'Oberteil', head: 'Kopf', eyes: 'Brille', legs: 'Hose', feet: 'Schuhe' },
    photos: 'Fotografie', back: 'Zurück', nextProject: 'Nächstes Projekt', prev: 'Zurückblättern', next: 'Weiterblättern', zoom: 'Bild vergrößern', tryIt: 'Live ausprobieren', startApp: 'App starten', video: 'Video auf YouTube', does: 'Tun', dont: 'Lassen',
    contactTitle: ['Lass uns was', 'bauen!'], contactText: 'Die Kisten sind gepackt. Fehlt nur noch deine Idee.',
    top: 'Nach oben', imprint: 'Impressum', privacy: 'Datenschutz', scroll: 'Weiter scrollen', facts: 'Fakten', lang: 'EN', langLabel: 'Switch to English',
  },
  en: {
    about: 'About', projects: 'Projects', contact: 'Contact', cta: 'Get in touch', sound: 'Sound on', soundOn: 'Turn sound off', soundOff: 'Turn sound on',
    place: 'Germany', holoText: 'Designs and builds digital experiences that feel intuitive and stick with you.',
    skills: 'Skills', cv: 'My path', selected: 'Selected', projectsTitle: 'Projects',
    more: 'More projects', less: 'Show less', open: 'Visit project', shirtFrom: 'From my shop project OD Complaints.', shirtDraft: 'Draft for my shop project OD Complaints.', toStudio: 'To the shirts in the photo studio', toLounge: 'To the living room', toRoom: 'Back to the room', shopLink: 'Visit the shop: OD Complaints', shop: 'Visit the shop', putOn: 'Wear it', about2: 'About the project', drag: 'Drag to rotate', close: 'Close',
    outfit: 'Change outfit', mix: 'Mix it up', slots: { top: 'Top', head: 'Head', eyes: 'Glasses', legs: 'Pants', feet: 'Shoes' },
    photos: 'Photography', back: 'Back', nextProject: 'Next project', prev: 'Previous', next: 'Next', zoom: 'Enlarge image', tryIt: 'Try it live', startApp: 'Start the app', video: 'Video on YouTube', does: 'Do', dont: 'Don’t',
    contactTitle: ['Let’s build', 'something!'], contactText: 'The boxes are packed. All that’s missing is your idea.',
    top: 'Back to top', imprint: 'Legal notice', privacy: 'Privacy', scroll: 'Scroll on', facts: 'Facts', lang: 'DE', langLabel: 'Auf Deutsch umschalten',
  },
};

/** Lebenslauf im Hologramm, neueste Station zuerst: [Zeitraum, Titel, Ort], jeweils { de, en } oder ein Text für beide Sprachen. */
export const CV = [
  [{ de: 'seit 03/25', en: 'since 03/25' }, { de: 'Studium Interaktionsgestaltung', en: 'Studying Interaction Design' }, 'Hochschule für Gestaltung'],
  ['09/23 – 09/24', { de: 'Ausbildung Industriemechaniker', en: 'Apprenticeship, industrial mechanics' }, 'Bansbach Easylift, Lorch'],
  ['07/23', { de: 'Praktikum IT-Systemintegration', en: 'Internship, IT systems integration' }, 'KuhnIT, Welzheim'],
  ['10/22', { de: 'Praktikum Konstruktionsmechanik', en: 'Internship, metal construction' }, { de: 'DreamsOfSteel, Fichtenberg, 2 Wochen', en: 'DreamsOfSteel, Fichtenberg, 2 weeks' }],
  ['09/19 – 07/22', { de: 'Informations- und Kommunikationstechnischer Assistent', en: 'IT and communications technology assistant' }, { de: 'mit FH-Reife, Progenius, Schwäbisch Gmünd', en: 'Progenius, Schwäbisch Gmünd' }],
  ['09/13 – 07/19', { de: 'Mittlere Reife', en: 'Secondary school certificate' }, 'Hornbergschule, Mutlangen'],
];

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

// de/en: Zeile unter der Kachel. Die Inhalte der Projektseiten stehen in cases.js.
export const PROJECTS = [
  {
    id: 'projekt-134340', title: 'Projekt 134340', bg: '#0d0c0e', link: 'https://pluto-neu-p88w.vercel.app/', tags: ['Three.js', 'Threlte', 'Svelte', 'Physical Computing', 'Scrollytelling'],
    de: ['Interaktives Exponat über Pluto'],
    en: ['Interactive exhibit about Pluto'],
    facts: [['248', 'Jahre braucht Pluto für einen Umlauf', 'years for Pluto to orbit the sun'], ['−229 °C', 'Mitteltemperatur', 'mean temperature'], ['5', 'Monde', 'moons'], ['2015', 'Vorbeiflug von New Horizons', 'New Horizons flyby']],
  },
  {
    id: 'od-complaints', title: 'OD Complaints', bg: '#000000', link: 'https://odcomplaints.com', tags: ['React', 'TypeScript', 'Stripe', 'WebGL'],
    de: ['Tattoo-Studio und Second-Hand-Shop'],
    en: ['Tattoo studio and second-hand shop'],
    facts: [['75+', 'Unikate im Shop', 'one-off pieces'], ['13', 'Seiten und Routen', 'pages and routes'], ['24', 'Flash-Designs', 'flash designs'], ['2', 'Sprachen', 'languages']],
  },
  {
    id: 'magnetic-watchfaces', title: 'Magnetic Watchfaces', bg: '#d5cec8', tags: ['p5.js', 'matter.js', 'Physics'],
    de: ['Ziffernblätter mit echter Physik'],
    en: ['Watch faces with real physics'],
    facts: [],
  },
  {
    id: 'data-visualisation', title: 'Data Visualisation', bg: '#fbf9f6', tags: ['JavaScript', 'Canvas', 'Generative Art', 'SVG'],
    de: ['Deutschland aus Punkten'],
    en: ['Germany made of dots'],
    facts: [],
  },
  {
    id: 'the-opioid-epidemic', title: 'The Opioid Epidemic', bg: '#f0cbc3', tags: ['Data Journalism', 'Social Impact', 'Storytelling'],
    de: ['Datenjournalismus in Karten'],
    en: ['Data journalism in maps'],
    facts: [['50', 'Bundesstaaten', 'states'], ['1999–2023', 'Zeitraum', 'period'], ['3', 'Kartenebenen', 'map layers'], ['CDC', 'Datenquelle', 'data source']],
  },
  {
    id: 'private-messenger-server', title: 'Private Messenger Server', bg: '#e5322d', tags: ['Matrix', 'Docker', 'Raspberry Pi'],
    de: ['Messenger im Arcade-Automaten'],
    en: ['A messenger inside an arcade cabinet'],
    facts: [],
  },
];

export const MORE = [
  { id: 'component-library', title: 'Component Library', bg: '#fbf9f6', tags: ['React', 'UI'], de: ['Eigene Komponenten'], en: ['My own components'], facts: [] },
  { id: 'kryptographie', title: 'Kryptographie-Projekt', titleEn: 'Cryptography project', bg: '#e6e0da', tags: ['React', 'TypeScript', 'Web Crypto API'], de: ['Geheimnisse, die im Browser bleiben'], en: ['Secrets that stay in the browser'], facts: [] },
  { id: 'pi-hole-ad-block', title: 'Pi-Hole AD-Block', bg: '#1d1c1e', tags: ['Raspberry Pi', 'DNS'], de: ['Werbefilter fürs Heimnetz'], en: ['Ad filter for the home network'], facts: [] },
  { id: 'grill-me-skill', title: 'Grill Me Skill', bg: '#171717', tags: ['AI', 'Prompt Design'], de: ['Meine Fassung des bekannten Skills'], en: ['My take on the well-known skill'], facts: [] },
  { id: 'adipositas-agent', title: 'Adipositas Agent', bg: '#000000', tags: ['Health', 'AI Concept'], de: ['Konzept für einen Health-Agenten'], en: ['Concept for a health agent'], facts: [] },
  { id: 'dieter-rams', title: 'Dieter Rams', bg: '#ffffff', tags: ['Designgeschichte', 'Braun'], de: ['Weniger, aber besser'], en: ['Less, but better'], facts: [] },
];
