// Inhalte der Projektseiten. Jeder Text ist ein Paar [deutsch, englisch], Bilder liegen unter public/projects/<id>/.
// Aufbau: meta = Angaben oben, lead = Einstieg, hero = großes Bild, parts = Abschnitte { h, t, m }.
//   h = Überschrift, t = Absätze, m = Medien und Bausteine in der Reihenfolge der Seite:
//   { img, cap, fit? }  { pair: [medien] }  { video, poster, cap }  { phones: [...] }  { list: [[titel, text]] }
//   { live: [...] }  { app, img, cap }  { demo: 'name', cap }  { quote }  { doDont: [[...], [...]] }  { theses }  { cards }
const HFG = 'HfG Schwäbisch Gmünd';
const TEAM = ['Team', 'Team'], COURSE = ['Kurs', 'Course'], ROLE = ['Umfang', 'Scope'], TECH = ['Technik', 'Technology'], TERM = ['Semester', 'Term'], TUTOR = ['Betreuung', 'Supervision'], WHERE = ['Standort', 'Location'], KIND = ['Art', 'Type'], SCHOOL = ['Hochschule', 'University'];

export const CASES = {
  'projekt-134340': {
    meta: [[COURSE, 'IG2 Interaktive Kommunikationssysteme'], [TEAM, 'Jonas Geiger, Theo Hönig'], [TUTOR, 'Martin Wehl'], [SCHOOL, HFG]],
    lead: ['Ein Ausstellungsstück, das Pluto anfassbar macht: Wer an der Kugel dreht, reist auf dem Bildschirm vom Sonnensystem durch den Kuipergürtel bis zu Pluto und seinen Monden.', 'An exhibit that makes Pluto tangible: turn the sphere and the screen takes you from the solar system through the Kuiper belt to Pluto and its moons.'],
    hero: { img: 'ausstellung', cap: ['Das fertige Exponat mit Pluto (links) und Charon (rechts) als Bedienelementen.', 'The finished exhibit with Pluto (left) and Charon (right) as controls.'] },
    parts: [
      { h: ['Vision', 'Vision'], t: [
        ['Pluto sollte kein Datenblatt sein, sondern eine Umgebung, die man betritt. Wissenschaft emotional und spielerisch, ohne Vorwissen und für jedes Alter.', 'Pluto should not be a data sheet but an environment you step into. Science that is emotional and playful, needs no prior knowledge and works for any age.'],
        ['Gleichzeitig zeigt das Exponat, dass wissenschaftliche Einteilungen keine starren Wahrheiten sind. An Pluto und den Entdeckungen im Kuipergürtel wird nachvollziehbar, warum heute zwischen Planeten und Zwergplaneten unterschieden wird.', 'The exhibit also shows that scientific categories are not fixed truths. Pluto and the discoveries in the Kuiper belt make it clear why we now distinguish between planets and dwarf planets.'],
      ], m: [{ video: 'film', poster: 'haende', controls: true, cap: ['Projektfilm: eine Hand an Pluto, eine an Charon.', 'Project film: one hand on Pluto, one on Charon.'] }] },
      { h: ['Skizzen und Raum', 'Sketches and space'], t: [
        ['Die zentrale Idee war von Anfang an eine große Kugel, die Pluto verkörpert und wie ein überdimensionaler Trackball funktioniert. Davor ein tiefer Sessel, dahinter ein großer Bildschirm, rundherum ein Vorhang, der die restliche Ausstellung ausblendet.', 'From the start the central idea was a large sphere that embodies Pluto and works like an oversized trackball. A deep armchair in front, a large screen behind it, and a curtain all around to shut out the rest of the exhibition.'],
      ], m: [{ pair: [{ img: 'skizze-raum', cap: ['Themen und Aufbau der Reise', 'Topics and structure of the journey'] }, { img: 'skizze-interface', cap: ['Kugel, Hebel und Steuerung', 'Sphere, lever and controls'] }] }, { pair: [{ img: 'skizze-cockpit', cap: ['Frühe Idee: ein Cockpit', 'Early idea: a cockpit'] }, { img: 'skizze-sessel', cap: ['Sessel und Bildschirm im Raum', 'Armchair and screen in the space'] }] }] },
      { h: ['Physisches Interface', 'Physical interface'], t: [
        ['Charon ist etwa halb so groß wie Pluto. Daraus entstand eine Steuerung, die einer Computermaus ähnelt: Vier Kugelrollen halten Pluto in der Schwebe, darunter sitzt eine zerlegte optische Maus. Charon hängt an einem Hebel, der ihre linke Taste drückt.', 'Charon is about half the size of Pluto. That led to controls that resemble a computer mouse: four ball casters keep Pluto floating, with a dismantled optical mouse underneath. Charon sits on a lever that presses its left button.'],
        ['Den Cursor haben wir später bewusst verworfen. Jetzt liegt das Scrollrad der Maus an der Kugel an: Drehen heißt scrollen, ein Druck auf Charon öffnet zusätzliche Informationen. Einfacher zu verstehen und klarer im Bild.', 'We later dropped the cursor on purpose. Now the scroll wheel of the mouse touches the sphere: turning means scrolling, pressing Charon opens additional information. Easier to understand and cleaner on screen.'],
      ], m: [{ img: 'interface-3', cap: ['Das Innenleben: Kugelrollen, Mausplatine und Hebel', 'The inside: ball casters, mouse circuit board and lever'] }, { pair: [{ img: 'interface-1', cap: ['Pluto und Charon im Gehäuse', 'Pluto and Charon in the housing'] }, { img: 'haende', cap: ['Drehen heißt scrollen', 'Turning means scrolling'] }] }] },
      { h: ['Recherche', 'Research'], t: [
        ['Podcasts, YouTube, Bücherei: Über Pluto gibt es verblüffend viel, vor allem seit dem Vorbeiflug von New Horizons im Jahr 2015. Viele Bücher waren dagegen nicht mehr aktuell.', 'Podcasts, YouTube, the library: there is an astonishing amount about Pluto, especially since the New Horizons flyby in 2015. Many books, on the other hand, were out of date.'],
        ['Die eigentliche Arbeit war das Kürzen. Für eine schnelle Lektüre im Museum waren unsere ersten Texte zu lang und zu dicht.', 'The real work was cutting. Our first texts were too long and too dense for quick reading in a museum.'],
      ], m: [{ img: 'recherche', cap: ['Unser Recherche-Board', 'Our research board'] }] },
      { h: ['Die Reise', 'The journey'], t: [
        ['Freie Erkundung oder klare Erzählung? Wir haben uns für einen roten Faden entschieden, der sich in die Tiefe scrollt: vom Blick auf das ganze Sonnensystem durch den Kuipergürtel, vorbei an der Entdeckung 1930 bis zu New Horizons. Wer mehr wissen will, taucht in freiwillige Unterkapitel ab.', 'Free exploration or a clear narrative? We chose a common thread that scrolls into depth: from the view of the whole solar system through the Kuiper belt, past the discovery in 1930 to New Horizons. Anyone who wants to know more can dive into optional sub-chapters.'],
      ], m: [{ rail: [{ img: 'start', cap: ['Am Rande unseres Sonnensystems', 'At the edge of our solar system'] }, { img: 'kuiperguertel', cap: ['Der Kuipergürtel', 'The Kuiper belt'] }, { img: 'entdeckung', cap: ['1930: die Entdeckung', '1930: the discovery'] }, { img: 'pluto', cap: ['Pluto', 'Pluto'] }, { img: 'monde', cap: ['Mehr Monde', 'More moons'] }, { img: 'new-horizons', cap: ['Start von New Horizons', 'Launch of New Horizons'] }, { img: 'zukunft', cap: ['Die Zukunft', 'The future'] }] }] },
      { h: ['Quiz am Ende', 'A quiz to finish'], t: [
        ['Am Schluss testet ein kleines Spiel, was hängen geblieben ist. So bleibt die Aufmerksamkeit bis zum Ende, und das Wissen wird gleich angewendet.', 'At the end a small game tests what stuck. It keeps attention high until the finish and puts the knowledge to use right away.'],
      ], m: [{ img: 'quiz', cap: ['Wann wurde Pluto entdeckt?', 'When was Pluto discovered?'] }] },
      { h: ['Technik', 'Technology'], t: [
        ['Gebaut mit Three.js und Threlte. Zuerst sollte man wie in einem Videospiel frei durchs All fliegen. Das war für den Zeitrahmen zu ambitioniert, also haben wir den Fokus früh eingegrenzt: auf Pluto, seine Umgebung, die Atmosphäre und stabile Performance.', 'Built with Three.js and Threlte. At first you were meant to fly freely through space like in a video game. That was too ambitious for the time frame, so we narrowed the focus early: on Pluto, its surroundings, the atmosphere and stable performance.'],
        ['Die 3D-Modelle kamen in verschiedenen Dateitypen und Größenverhältnissen. Jedes musste von Hand ausgerichtet werden. Dafür haben wir uns eigene Regler gebaut, am Ende waren es Dutzende.', 'The 3D models came in different file types and scales. Each one had to be aligned by hand. We built our own control panels for that, and in the end there were dozens of them.'],
      ], m: [{ pair: [{ img: 'debug', cap: ['Unsere selbst gebauten Debug-Regler', 'Our home-made debug panels'], fit: 'contain' }, { img: 'fehler', cap: ['So sah es zwischendurch aus', 'What it looked like along the way'] }] }, { pair: [{ img: 'asteroiden', cap: ['Asteroiden für den Kuipergürtel', 'Asteroids for the Kuiper belt'] }, { img: 'galaxie', cap: ['Versuch mit einer Partikel-Galaxie', 'Experiment with a particle galaxy'] }] }] },
      { h: ['Fazit', 'Conclusion'], t: [
        ['Klarer Erzählstrang, freiwillige Vertiefung und eine Kugel zum Anfassen: So wird aus einem fernen Zwergplaneten eine zugängliche, erlebbare Welt. Gelernt haben wir vor allem, wie wichtig klare Prioritäten sind, und dass man sich Rat von Fachleuten früher holen sollte.', 'A clear narrative, optional depth and a sphere to touch: that turns a distant dwarf planet into an accessible world. Above all we learned how important clear priorities are, and that it pays to ask experts earlier.'],
      ] },
    ],
  },

  'od-complaints': {
    meta: [[ROLE, ['Marke, UI/UX, Entwicklung, Hosting', 'Brand, UI/UX, development, hosting']], [TECH, 'React, TypeScript, Vite, Tailwind'], [KIND, ['Eigenes Projekt, live', 'Own project, live']]],
    lead: ['Tattoo-Portfolio, Terminbuchung und Second-Hand-Shop unter einem Dach. Von der Anfrage bis zur Bestätigungsmail läuft alles digital.', 'Tattoo portfolio, booking and second-hand shop under one roof. Everything runs digitally, from the first request to the confirmation email.'],
    hero: { img: 'home', frame: 'browser', cap: ['Startseite mit dem Fire-Eye-Shader im Hintergrund', 'Home page with the Fire Eye shader in the background'] },
    parts: [
      { h: ['Die Marke', 'The brand'], t: [
        ['OD Complaints dreht sich um Besessenheit und Wahn. Dieser Ton zieht sich durch Texte, Farbwelt, Serifenschrift und den bewegten Hintergrund. Besucher kommen vor allem über Instagram, deshalb ist alles zuerst fürs Handy gebaut.', 'OD Complaints revolves around obsession and delusion. That tone runs through the copy, the colours, the serif typeface and the moving background. Visitors mostly arrive from Instagram, so everything is built mobile first.'],
      ], m: [{ quote: ['Consumed by desire. Unmoved by reality.', 'Consumed by desire. Unmoved by reality.'] }, { phones: [{ img: 'mobile-home', cap: ['Start', 'Home'] }, { img: 'mobile-shop', cap: ['Shop', 'Shop'] }, { img: 'mobile-booking', cap: ['Buchung', 'Booking'] }] }] },
      { h: ['Buchung mit Anzahlung', 'Booking with a deposit'], t: [
        ['Motiv, Körperstelle, Größe, freier Tag: Mehr braucht es für eine Anfrage nicht. 50 € Anzahlung sichern den Termin und werden auf den Endpreis angerechnet. Bezahlt wird über Stripe, Apple Pay oder Google Pay.', 'Motif, body placement, size, a free day: that is all a request needs. A €50 deposit secures the appointment and counts towards the final price. Payment runs through Stripe, Apple Pay or Google Pay.'],
        ['Der Datumswähler ist selbst gebaut. Er liest einen Kalender-Feed ein und sperrt belegte Tage automatisch, damit nur freie Termine buchbar sind.', 'The date picker is custom-built. It reads a calendar feed and blocks busy days automatically, so only free dates can be booked.'],
      ], m: [{ img: 'booking', frame: 'browser', cap: ['Terminanfrage', 'Booking request'] }] },
      { h: ['Shop mit Unikaten', 'A shop of one-offs'], t: [
        ['Über 75 Einzelstücke, von Hoodies über Trikots bis Schmuck, mit Suche, Filtern, Favoriten und Warenkorb. Weil es jedes Teil nur einmal gibt, markiert ein Stripe-Webhook es nach dem Kauf sofort als ausverkauft.', 'More than 75 one-off pieces, from hoodies to jerseys to jewellery, with search, filters, favourites and a cart. Since each piece exists only once, a Stripe webhook marks it as sold right after purchase.'],
      ], m: [{ img: 'shop', frame: 'browser', cap: ['Einstieg in den Shop', 'Shop entrance'] }, { pair: [{ img: 'shop-grid', cap: ['Produktraster', 'Product grid'] }, { img: 'product', cap: ['Produktseite', 'Product page'] }] }] },
      { h: ['Unter der Haube', 'Under the hood'], t: [
        ['Das Frontend verbindet React und TypeScript mit Animationen in Motion und GSAP und WebGL in ogl und three.js. Dahinter arbeiten Serverless-Funktionen, die Zahlungen, Kalender, Bestand und E-Mails zusammenhalten.', 'The front end combines React and TypeScript with animation in Motion and GSAP and WebGL in ogl and three.js. Behind it, serverless functions hold payments, calendar, stock and emails together.'],
      ], m: [{ list: [
        [['Automatisch ausverkauft', 'Sold automatically'], ['Stripe meldet den Kauf, Upstash Redis merkt sich den Status. Von Hand pflege ich nichts.', 'Stripe reports the purchase, Upstash Redis stores the status. I maintain nothing by hand.']],
        [['Bestell-E-Mails', 'Order emails'], ['Nach jeder Zahlung verschickt Resend eine Bestätigung an den Kunden und eine Nachricht an mich.', 'After every payment Resend sends a confirmation to the customer and a note to me.']],
        [['Admin-Bereich', 'Admin area'], ['Passwortgeschützt. Versandbestätigungen mit Tracking-Link gehen per Klick raus.', 'Password protected. Shipping confirmations with a tracking link go out with one click.']],
        [['Zweisprachig', 'Bilingual'], ['Die komplette Oberfläche gibt es auf Deutsch und Englisch.', 'The whole interface is available in German and English.']],
        [['WebGL-Atmosphäre', 'WebGL atmosphere'], ['Fire-Eye-Shader, Warp-Text, Klickfunken und ein Karussell in 3D.', 'Fire Eye shader, warped text, click sparks and a 3D carousel.']],
        [['SEO und Recht', 'SEO and legal'], ['Sitemap, Meta-Tags pro Seite, Impressum und Datenschutz.', 'Sitemap, meta tags per page, legal notice and privacy policy.']],
      ] }] },
      { h: ['Mehr Einblicke', 'More views'], t: [], m: [{ rail: [{ img: 'home-work', cap: ['Latest Work als Akkordeon', 'Latest work as an accordion'] }, { img: 'work', cap: ['Work-Archiv', 'Work archive'] }, { img: 'home-process', cap: ['Ablauf und Philosophie', 'Process and philosophy'] }, { img: 'about', cap: ['About und Identity Core', 'About and identity core'] }] }] },
    ],
  },

  'magnetic-watchfaces': {
    meta: [[COURSE, 'IG1 Programmiertes Entwerfen'], [TERM, ['Sommersemester 2025', 'Summer term 2025']], [TEAM, 'Theo Hönig, Jonas Geiger, Luzian Häbe'], [SCHOOL, HFG]],
    lead: ['Drei Ziffernblätter, bei denen nicht Zeiger die Zeit anzeigen, sondern Physik: Partikel, Stoff und Kugeln reagieren auf unsichtbare Magnete.', 'Three watch faces where physics tells the time instead of hands: particles, fabric and balls react to invisible magnets.'],
    hero: { live: [
      { src: 'uhr-1', img: 'uhr-1', cap: ['Partikelzeit: Magnete ziehen Formen zu Ziffern zusammen.', 'Particle time: magnets pull shapes together into digits.'] },
      { src: 'uhr-2', img: 'uhr-2', video: 'uhr-2', cap: ['Magnetnetz: Die Zeiger greifen in ein Stoffnetz und verformen es.', 'Magnetic net: the hands grab a fabric net and deform it.'] },
      { src: 'uhr-3', img: 'uhr-3', video: 'uhr-3', cap: ['Kugeluhr: Kugeln sammeln sich um die Zeit.', 'Ball clock: balls gather around the time.'] },
    ] },
    parts: [
      { h: ['Die Aufgabe', 'The brief'], t: [
        ['Im Kurs Programmiertes Entwerfen haben wir interaktive, animierte Ziffernblätter für eine Smartwatch entwickelt. Wenig Rechenleistung, kleine Fläche, reduzierte Grafik: Trotzdem sollten sie funktionieren und überraschen.', 'In the course Programmed Design we developed interactive, animated watch faces for a smartwatch. Little computing power, a small surface, reduced graphics: they still had to work and surprise.'],
      ] },
      { h: ['Die Idee', 'The idea'], t: [
        ['Magnetismus kann man nicht sehen, nur seine Wirkung. Genau das machen die drei Entwürfe zum Prinzip. Man liest die Zeit an dem ab, was sie mit ihrer Umgebung macht.', 'You cannot see magnetism, only its effect. All three designs turn that into their principle. You read the time from what it does to its surroundings.'],
      ] },
      { h: ['So funktioniert es', 'How it works'], t: [
        ['p5.js und Canvas zeichnen, matter.js rechnet Kräfte, Kollisionen und Federn. Beim Netz hängt jeder Knoten an seinen Nachbarn, die Zeiger greifen direkt hinein. Die Uhren oben laufen mit unserem originalen Code, gezeigt wird die echte Uhrzeit.', 'p5.js and canvas do the drawing, matter.js calculates forces, collisions and springs. In the net every node is tied to its neighbours and the hands grab right into it. The watches above run our original code and show the real time.'],
      ], m: [{ list: [
        [['p5.js', 'p5.js'], ['Zeichnen und Animation', 'Drawing and animation']], [['matter.js', 'matter.js'], ['Kräfte, Kollisionen, Federn', 'Forces, collisions, springs']], [['Smartwatch', 'Smartwatch'], ['Kleine Fläche, wenig Leistung', 'Small surface, little power']],
      ] }] },
    ],
  },

  'data-visualisation': {
    meta: [[TECH, 'D3.js, JavaScript, Canvas, SVG'], [KIND, ['Drei Visualisierungen', 'Three visualisations']]],
    lead: ['Drei Wege, aus Daten ein Bild zu machen: ein Kreis voller Handelsströme, eine Bevölkerung im Rund und ein Land aus Punkten.', 'Three ways to turn data into an image: a circle full of trade flows, a population in the round and a country made of dots.'],
    hero: { img: 'chord', fit: 'contain', cap: ['Handelsströme Neuseelands als Chord-Diagramm', 'New Zealand’s trade flows as a chord diagram'] },
    parts: [
      { h: ['Neuseelands Handelsströme', 'New Zealand’s trade flows'], t: [
        ['Ein Chord-Diagramm zeigt Beziehungen in einem einzigen Kreis. Jedes Band verbindet zwei Seiten eines Handels, seine Breite steht für das Volumen. So erkennt man auf einen Blick, welche Ströme dominieren.', 'A chord diagram shows relationships in a single circle. Each ribbon connects two sides of a trade and its width stands for the volume. You can see at a glance which flows dominate.'],
      ] },
      { h: ['Bevölkerung im Kreis', 'Population in the round'], t: [
        ['Die Bevölkerung der US-Bundesstaaten nach Altersgruppen, gestapelt und im Kreis angeordnet. Fünfzig Staaten passen so auf ein Quadrat, und die großen brechen deutlich aus dem Ring aus.', 'The population of the US states by age group, stacked and arranged in a circle. Fifty states fit into a square this way, and the big ones clearly break out of the ring.'],
      ], m: [{ img: 'radial', fit: 'contain', cap: ['Radiales, gestapeltes Balkendiagramm', 'Radial stacked bar chart'] }] },
      { h: ['Deutschland aus Punkten', 'Germany made of dots'], t: [
        ['Der Algorithmus von Robert Bridson verteilt Punkte zufällig, hält aber immer einen Mindestabstand ein. Das wirkt natürlicher als ein Raster. Als Grundlage diente ein Observable-Notebook, das ich mit dem Umriss von Deutschland kombiniert habe. Hier wächst die Karte live.', 'Robert Bridson’s algorithm spreads points at random but always keeps a minimum distance. It looks more natural than a grid. I started from an Observable notebook and combined it with the outline of Germany. Here the map grows live.'],
      ], m: [{ demo: 'germany', cap: ['Mit dem Regler änderst du den Mindestabstand.', 'Use the slider to change the minimum distance.'] }] },
    ],
  },

  'the-opioid-epidemic': {
    meta: [[COURSE, ['Dreidimensionale Grundlagen im medialen Raum', 'Three-dimensional Foundations in Media Space']], [TUTOR, 'Prof. Franklin Hernandez-Castro'], [KIND, ['Teamprojekt', 'Team project']]],
    lead: ['Eine interaktive Karte der USA zeigt, wie sich die drogenbedingten Todesfälle zwischen 1999 und 2023 entwickelt haben. Drei Ebenen, vom Überblick bis zum Hintergrund.', 'An interactive map of the USA shows how drug-related deaths developed between 1999 and 2023. Three layers, from overview to background.'],
    hero: { img: 'laptop', fit: 'contain', cap: ['Die Spike Map im Browser', 'The spike map in the browser'] },
    video: 'https://www.youtube.com/watch?v=5-nSdBQOE6g',
    parts: [
      { h: ['Das Ziel', 'The goal'], t: [
        ['Daten nicht nur korrekt zeigen, sondern begreifbar machen. Der Kurs zielte auf den Aha-Moment, in dem man nicht mehr nur Zahlen sieht, sondern Zusammenhänge versteht und sich davon berühren lässt.', 'Not just showing data correctly but making it graspable. The course aimed for the aha moment, when you stop seeing mere numbers, understand how things connect and let them move you.'],
      ] },
      { h: ['Warum dieses Thema', 'Why this topic'], t: [
        ['Die Opioid-Epidemie ist eine der schwersten Gesundheitskrisen der letzten Jahrzehnte, mit sozialen, politischen und wirtschaftlichen Ursachen. Gleichzeitig stellt die US-Gesundheitsbehörde CDC große Mengen Daten öffentlich bereit. In Europa ist der Zugang zu vergleichbaren Gesundheitsdaten durch den Datenschutz deutlich schwieriger.', 'The opioid epidemic is one of the most serious health crises of recent decades, with social, political and economic causes. At the same time the US health agency CDC publishes large amounts of data. In Europe, data protection makes access to comparable health data much harder.'],
        ['In mehreren Runden haben wir skizziert, Metaphern getestet und über ihre Wirkung diskutiert. Die Darstellung sollte informieren und zugleich Dringlichkeit spürbar machen.', 'Over several rounds we sketched, tested metaphors and discussed their effect. The result had to inform and at the same time convey urgency.'],
      ] },
      { h: ['Ebene 1: Heat Map', 'Layer 1: heat map'], t: [
        ['Die Sterberate pro 100.000 Menschen. Je höher der Wert, desto roter der Bundesstaat. So lassen sich große und kleine Staaten fair vergleichen.', 'The death rate per 100,000 people. The higher the value, the redder the state. That makes large and small states comparable.'],
      ], m: [{ img: 'heatmap', cap: ['Sterberate nach Bundesstaat', 'Death rate by state'] }] },
      { h: ['Ebene 2: Spike Map', 'Layer 2: spike map'], t: [
        ['Die absoluten Zahlen pro Jahr als Spitzen, die aus der Karte wachsen. In bevölkerungsreichen Staaten wie Kalifornien verschwindet das Ausmaß in der Rate, hier wird es wieder sichtbar.', 'The absolute numbers per year as spikes growing out of the map. In populous states such as California the scale disappears in the rate. Here it becomes visible again.'],
      ] },
      { h: ['Ebene 3: Word Cloud', 'Layer 3: word cloud'], t: [
        ['Zahlen erschüttern, erklären aber wenig. Deshalb besteht die dritte Karte aus Begriffen wie Sucht, OxyContin, Naloxon, Big Pharma und Lobbyismus. Ein Klick auf ein Wort öffnet einen kurzen Text zum medizinischen, politischen oder gesellschaftlichen Hintergrund.', 'Numbers are shocking but explain little. So the third map is made of terms such as addiction, OxyContin, naloxone, big pharma and lobbying. Clicking a word opens a short text on the medical, political or social background.'],
      ], m: [{ img: 'wordcloud', cap: ['Begriffe rund um die Krise in Form der USA', 'Terms around the crisis in the shape of the USA'] }] },
      { h: ['Fazit', 'Conclusion'], t: [], m: [{ quote: ['Gestaltung ist nie neutral.', 'Design is never neutral.'] }], after: [
        ['Welche Darstellung, welche Farbe, welche Interaktion: Jede Entscheidung beeinflusst, wie ein Thema wahrgenommen wird. Das Projekt war deshalb auch eine Auseinandersetzung mit Verantwortung in der visuellen Kommunikation.', 'Which form, which colour, which interaction: every decision shapes how a topic is perceived. That made the project a reflection on responsibility in visual communication as well.'],
      ] },
    ],
  },

  'private-messenger-server': {
    meta: [[WHERE, ['Im Arcade-Automaten', 'Inside the arcade cabinet']], [TECH, 'Raspberry Pi, Linux, Docker, Matrix'], [KIND, ['Eigenes Projekt', 'Own project']]],
    lead: ['Außen Retro-Spielkonsole, innen ein eigener Messenger-Server. Ende-zu-Ende-verschlüsselt, nur auf Einladung und mit voller Hoheit über die eigenen Daten.', 'A retro games console on the outside, a private messenger server on the inside. End-to-end encrypted, invitation only and with full control over my own data.'],
    hero: { thumb: true },
    parts: [
      { h: ['Hidden Server', 'Hidden server'], t: [
        ['Der Raspberry Pi steckt direkt im Automaten. Von außen sieht man ein Spielgerät, im Inneren arbeitet ein vollwertiger Kommunikationsknoten. Hardware-Bastelei, Retro-Gaming und Netzwerkadministration in einem Gehäuse, praktisch im Alltag und ein Hingucker mit Geschichte.', 'The Raspberry Pi sits right inside the cabinet. From the outside you see a games machine, on the inside a full communication node is at work. Hardware tinkering, retro gaming and network administration in one housing, useful every day and a conversation piece.'],
      ] },
      { h: ['Was der Server sieht', 'What the server sees'], t: [
        ['Bei Ende-zu-Ende-Verschlüsselung wird eine Nachricht schon auf dem Gerät verschlossen. Der Server reicht sie nur weiter und kann sie nicht lesen. Probier es aus:', 'With end-to-end encryption a message is locked on the device itself. The server only passes it on and cannot read it. Try it:'],
      ], m: [{ demo: 'crypto', cap: ['Vereinfachtes Beispiel mit AES-GCM, gerechnet nur in deinem Browser. Matrix nutzt dafür die Verfahren Olm und Megolm.', 'Simplified example using AES-GCM, calculated only in your browser. Matrix uses the Olm and Megolm protocols for this.'] }] },
      { h: ['Aufbau', 'Setup'], t: [
        ['Auf dem Pi läuft ein schlankes 64-Bit-Linux mit Docker. Der Messenger arbeitet isoliert in eigenen Containern im Hintergrund und bremst das Arcade-System beim Spielen nicht aus.', 'The Pi runs a slim 64-bit Linux with Docker. The messenger works isolated in its own containers in the background and does not slow down the arcade system while playing.'],
        ['Die offene Registrierung ist abgeschaltet. Ein Konto bekommt nur, wer eingeladen ist.', 'Open registration is switched off. Only people who are invited get an account.'],
      ], m: [{ img: 'btop', cap: ['Blick auf den Pi im Betrieb', 'The Pi at work'] }, { list: [
        [['Matrix', 'Matrix'], ['Offenes, dezentrales Protokoll für den Chat', 'Open, decentralised chat protocol']], [['Docker', 'Docker'], ['Trennt den Server vom Spielsystem', 'Keeps the server apart from the games']], [['Einladung', 'Invitation'], ['Keine offene Selbstregistrierung', 'No open self-registration']],
      ] }] },
    ],
    related: 'pi-hole-ad-block',
  },

  'pi-hole-ad-block': {
    meta: [[WHERE, ['Im Arcade-Automaten', 'Inside the arcade cabinet']], [TECH, 'Raspberry Pi, Pi-hole, DNS'], [KIND, ['Eigenes Projekt', 'Own project']]],
    lead: ['Mein Arcade-Automat blockt Werbung. Ein Raspberry Pi in seinem Inneren filtert Werbung und Tracker für das ganze Heimnetz.', 'My arcade cabinet blocks ads. A Raspberry Pi inside it filters ads and trackers for the entire home network.'],
    hero: { thumb: true },
    parts: [
      { h: ['Das Ziel', 'The goal'], t: [
        ['Werbung, Tracking und unerwünschte Telemetrie auf allen Geräten stoppen: Smartphones, Laptops, Smart-TVs, Konsolen. Zentral an einer Stelle, ohne auf jedem Gerät eine Erweiterung oder App zu installieren. Stromsparend, lokal und unter eigener Kontrolle.', 'Stopping ads, tracking and unwanted telemetry on every device: smartphones, laptops, smart TVs, consoles. In one central place, without installing an extension or app on each of them. Energy-saving, local and under my own control.'],
      ] },
      { h: ['So läuft eine Anfrage', 'How a request travels'], t: [
        ['Bevor eine Seite lädt, fragt das Gerät nach der Adresse jeder Domain. Diese Fragen landen beim Pi. Steht die Domain auf einer Blockliste, bekommt das Gerät keine brauchbare Antwort und die Werbung lädt gar nicht erst.', 'Before a page loads, the device asks for the address of each domain. Those questions go to the Pi. If the domain is on a blocklist, the device gets no usable answer and the ad never loads in the first place.'],
      ], m: [{ demo: 'dns', cap: ['Vereinfachte Darstellung mit Beispiel-Domains', 'Simplified illustration with example domains'] }] },
      { h: ['Einrichtung', 'Setup'], t: [
        ['Der Pi hat eine feste lokale Adresse und ist im Router als primärer DNS-Server eingetragen. Damit laufen alle Anfragen im Netz automatisch über Pi-hole.', 'The Pi has a fixed local address and is set as the primary DNS server in the router. That way every request in the network automatically passes through Pi-hole.'],
        ['Dazu kommen passende Blocklisten für Werbung, Tracker und Schadsoftware, eigene Ausnahmen für Dienste, die sonst nicht mehr funktionieren würden, und Statistiken im Webinterface.', 'On top of that come suitable blocklists for ads, trackers and malware, my own exceptions for services that would otherwise stop working, and statistics in the web interface.'],
      ], m: [{ img: 'dns', cap: ['Das Webinterface von Pi-hole', 'The Pi-hole web interface'] }] },
    ],
    related: 'private-messenger-server',
  },

  'cipher-craft': {
    meta: [[TECH, 'React, TypeScript, Web Crypto API'], [KIND, ['Web-App', 'Web app']]],
    lead: ['Ein Passwort-Generator, der nichts verschickt. Länge und Zeichen wählen, Stärke ablesen, kopieren.', 'A password generator that sends nothing. Choose length and characters, read the strength, copy.'],
    hero: { app: 'app/index.html', img: 'app', cap: ['Die echte App, direkt hier zum Ausprobieren', 'The real app, ready to try right here'] },
    parts: [
      { h: ['Echter Zufall', 'Real randomness'], t: [
        ['Die Passwörter entstehen über die Web Crypto API des Browsers, also mit kryptografisch sicherem Zufall. Alles passiert lokal, es werden keine Daten übertragen.', 'Passwords are created with the browser’s Web Crypto API, using cryptographically secure randomness. Everything happens locally and no data is transmitted.'],
      ] },
      { h: ['Stärke ablesen', 'Reading strength'], t: [
        ['Großbuchstaben, Ziffern und Symbole lassen sich einzeln zuschalten, die Länge reicht von 8 bis 64 Zeichen. Eine Anzeige rechnet sofort um, wie viele Bits an Sicherheit dabei herauskommen.', 'Capital letters, digits and symbols can be switched on individually, and the length ranges from 8 to 64 characters. A gauge instantly shows how many bits of security that gives you.'],
      ] },
    ],
  },

  'grill-me-skill': {
    meta: [[TECH, 'Claude Code, Cursor, Browser-Chats'], [KIND, ['Prompt-Vorlage für KI-Agenten', 'Prompt template for AI agents']]],
    lead: ['Eine Vorlage, die den Spieß umdreht: Statt sofort eine Lösung auszuspucken, fragt die KI mich aus, bis meine Idee wirklich durchdacht ist.', 'A template that turns the tables: instead of spitting out a solution right away, the AI questions me until my idea is truly thought through.'],
    hero: { thumb: true, full: true },
    parts: [
      { h: ['Wie es sich anfühlt', 'What it feels like'], t: [
        ['Immer nur eine Frage auf einmal, und zu jeder Frage gleich ein eigener Antwortvorschlag. Man stimmt zu, widerspricht oder denkt weiter.', 'Only one question at a time, and every question comes with a suggested answer. You agree, disagree or keep thinking.'],
      ], m: [{ demo: 'grill', cap: ['Nachgestelltes Beispiel, ohne echte KI', 'Re-enacted example without a real AI'] }] },
      { h: ['Wofür ich ihn nutze', 'What I use it for'], t: [], m: [{ list: [
        [['Hausarbeiten', 'Term papers'], ['Vage Ideen sauber strukturieren, bevor ich anfange zu schreiben.', 'Structuring vague ideas properly before I start writing.']],
        [['Programmierprojekte', 'Coding projects'], ['Entscheidungen klären, bevor Code entsteht.', 'Settling decisions before any code exists.']],
        [['Prüfungen', 'Exams'], ['Mich mit meinen eigenen Vorlesungsfolien abfragen lassen.', 'Being quizzed on my own lecture slides.']],
      ] }] },
      { h: ['Immer griffbereit', 'Always at hand'], t: [
        ['Per Terminal ist der Skill direkt in Coding-Tools wie Claude Code und Cursor installiert. In Browser-Chats liegt er als fester System-Prompt.', 'The skill is installed via the terminal in coding tools such as Claude Code and Cursor. In browser chats it sits there as a fixed system prompt.'],
      ] },
      { h: ['Warum', 'Why'], t: [
        ['Ich will im Studium keine halbgaren KI-Ergebnisse blind kopieren. Die hartnäckigen Rückfragen zeigen mir meine Denkfehler früh, sparen Nacharbeit und bringen mich so tief in den Stoff, dass ich jedes Ergebnis später verteidigen kann.', 'I don’t want to blindly copy half-baked AI results at university. The persistent questions reveal my errors in thinking early, save rework and take me so deep into the material that I can defend every result later.'],
      ] },
    ],
  },

  'adipositas-agent': {
    meta: [[KIND, ['Konzept', 'Concept']], [['Thema', 'Topic'], ['Gesundheit und KI', 'Health and AI']]],
    lead: ['Wie hilft man Menschen mit Adipositas, ohne zu belehren? Ein Konzept für einen Agenten, der Wissen verständlich macht und im Alltag dranbleibt.', 'How do you help people with obesity without lecturing them? A concept for an agent that makes knowledge easy to understand and stays with you day to day.'],
    hero: { thumb: true, full: true },
    parts: [
      { h: ['Die Fragen am Anfang', 'The questions at the start'], t: [], m: [{ cards: [
        ['Wie helfen wir Betroffenen, Adipositas zu überwinden?', 'How do we help people overcome obesity?'],
        ['Wie lassen sich gesunde Gewohnheiten leichter in den Alltag bringen?', 'How can healthy habits fit into everyday life more easily?'],
        ['Was ist das Problem an Diäten und Verboten?', 'What is the problem with diets and bans?'],
        ['Warum ist Adipositas so verbreitet?', 'Why is obesity so widespread?'],
      ] }] },
      { h: ['Tun und lassen', 'Do and don’t'], t: [
        ['Bevor es um Funktionen ging, stand die Haltung fest. Der Agent begleitet, er bewertet nicht.', 'The attitude was settled before any features. The agent accompanies, it does not judge.'],
      ], m: [{ doDont: [[
        ['Komplexes Wissen einfach erklären', 'Explain complex knowledge simply'], ['Tipps und Tricks für den Alltag', 'Tips and tricks for everyday life'], ['Nachhaltig beistehen', 'Lasting support'], ['Motivation und Mindset stärken', 'Strengthen motivation and mindset'],
      ], [
        ['Schuldzuweisungen und Stigmatisierung', 'Blame and stigma'], ['Ungefragte Ratschläge', 'Unsolicited advice'], ['Wunderlösungen und Crash-Diäten', 'Miracle cures and crash diets'], ['Abnehmspritzen oder OPs anpreisen', 'Promoting weight-loss injections or surgery'],
      ]] }] },
      { h: ['Stand der Wissenschaft', 'State of the science'], t: [
        ['Der zweite Teil der Recherche fragt nach den Grundlagen: Was löst Adipositas aus, warum ist sie gefährlich und warum ist es so schwer, dagegen anzukommen? Und wie funktioniert nachhaltiges Abnehmen ohne Jo-Jo-Effekt?', 'The second part of the research asks about the basics: what causes obesity, why is it dangerous and why is it so hard to fight? And how does lasting weight loss work without the yo-yo effect?'],
      ] },
    ],
  },

  'dieter-rams': {
    meta: [[KIND, ['Designgeschichtliche Ausarbeitung', 'Design history paper']], [['Im Fokus', 'In focus'], 'Braun, Vitsœ, HfG Ulm']],
    lead: ['Weniger, aber besser. Eine Ausarbeitung über Dieter Rams, seine Haltung und Produkte, die bis heute als Maßstab gelten.', 'Less, but better. A paper on Dieter Rams, his attitude and products that still set the standard today.'],
    hero: { thumb: true, full: true },
    parts: [
      { h: ['Worum es geht', 'What it is about'], t: [
        ['Rams prägte ab den 1950er-Jahren das Design von Braun und Vitsœ und damit die Nachkriegsmoderne in Deutschland. Ich wollte ihn nicht nur biografisch darstellen, sondern seine Prinzipien in den deutschen Funktionalismus einordnen und an konkreten Produkten belegen.', 'From the 1950s Rams shaped the design of Braun and Vitsœ and with it post-war modernism in Germany. I did not want to present only his biography but to place his principles within German functionalism and prove them with specific products.'],
      ] },
      { h: ['Der Weg dorthin', 'The path there'], t: [
        ['Studium der Architektur und Innenarchitektur in Wiesbaden, 1955 der Einstieg bei Braun, später die Leitung der Designabteilung, parallel die Arbeit für Vitsœ. Großen Einfluss hatte die HfG Ulm um Hans Gugelot und Otl Aicher: weg vom verspielten „Gelsenkirchener Barock“, hin zur Sache.', 'Architecture and interior design studies in Wiesbaden, joining Braun in 1955, later heading its design department while working for Vitsœ in parallel. The HfG Ulm around Hans Gugelot and Otl Aicher had a strong influence: away from ornate post-war taste, towards the essential.'],
      ] },
      { h: ['Vier Klassiker', 'Four classics'], t: [
        ['Material, Farbe, Typografie, Raster und Bedienlogik habe ich an vier Entwürfen im Detail untersucht.', 'I examined material, colour, typography, grid and operating logic in detail using four designs.'],
      ], m: [{ demo: 'rams', cap: ['Vereinfachte Zeichnungen der untersuchten Produkte', 'Simplified drawings of the products examined'] }] },
      { h: ['Zehn Thesen für gutes Design', 'Ten principles for good design'], t: [
        ['Jede These habe ich an konkreten Details belegt, zum Beispiel an der Anordnung von Bedienelementen oder am modularen Aufbau. Gutes Design …', 'I backed up each principle with concrete details, such as the arrangement of controls or modular construction. Good design …'],
      ], m: [{ theses: [['ist innovativ', 'is innovative'], ['macht ein Produkt brauchbar', 'makes a product useful'], ['ist ästhetisch', 'is aesthetic'], ['macht ein Produkt verständlich', 'makes a product understandable'], ['ist unaufdringlich', 'is unobtrusive'], ['ist ehrlich', 'is honest'], ['ist langlebig', 'is long-lasting'], ['ist konsequent bis ins letzte Detail', 'is thorough down to the last detail'], ['ist umweltfreundlich', 'is environmentally friendly'], ['ist so wenig Design wie möglich', 'is as little design as possible']] }] },
      { h: ['Bis heute', 'Until today'], t: [
        ['Seine Formensprache reicht bis zu Apple und Jonathan Ive und in aktuelle Debatten über Reparierbarkeit und Wegwerfdesign. Am Ende steht für mich eine gestalterische Ethik: Ordnung, Verständlichkeit, Langlebigkeit und Verantwortung gegenüber Mensch und Umwelt.', 'His design language reaches as far as Apple and Jonathan Ive and into today’s debates about repairability and throwaway design. What remains for me is a design ethic: order, clarity, longevity and responsibility towards people and the environment.'],
      ] },
    ],
  },

  'component-library': {
    meta: [[TECH, 'React'], [KIND, ['Sammlung', 'Collection']]],
    lead: ['Bausteine, die ich nicht jedes Mal neu bauen will: eine Sammlung von Komponenten für meine Web-Projekte.', 'Building blocks I don’t want to rebuild every time: a collection of components for my web projects.'],
    hero: { thumb: true },
    parts: [
      { h: ['Die Idee', 'The idea'], t: [
        ['Farben, Größen und Verhalten lassen sich über Props steuern. So passt derselbe Baustein in ganz unterschiedliche Projekte, mit Fokus auf Flexibilität und Performance.', 'Colours, sizes and behaviour are controlled through props. The same building block fits very different projects, with a focus on flexibility and performance.'],
      ] },
      { h: ['Im Einsatz', 'In use'], t: [
        ['Viele der Bausteine stecken in meinen anderen Projekten.', 'Many of the building blocks are used in my other projects.'],
      ] },
    ],
    related: 'od-complaints',
  },
};
