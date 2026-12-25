// Inhalte der Projektseiten. Jeder Text ist ein Paar [deutsch, englisch], Bilder liegen unter public/projects/<id>/.
// Aufbau: meta = Angaben oben, lead = Einstieg, hero = großes Bild, parts = Abschnitte { h, t, m }.
//   h = Überschrift, t = Absätze, m = Medien und Bausteine in der Reihenfolge der Seite:
//   { img, cap, fit?: 'contain' | 'dark' }  { pair: [medien] }  { video, poster, cap }  { phones: [...] }  { list: [[titel, text]] }
//   side: true stellt Text und Medien auf breiten Bildschirmen nebeneinander, { grid: [...] } zeigt drei Bilder pro Reihe.
//   Ohne Überschrift (h leer) schließt ein Abschnitt direkt an den vorigen an.
//   { live: [...] }  { app, img, cap }  { demo: 'name', cap }  { quote }  { doDont: [[...], [...]] }  { theses }  { cards }
const HFG = 'HfG Schwäbisch Gmünd';
const TEAM = ['Team', 'Team'], COURSE = ['Kurs', 'Course'], ROLE = ['Umfang', 'Scope'], TECH = ['Technik', 'Technology'], TERM = ['Semester', 'Term'], TUTOR = ['Betreuung', 'Supervision'], WHERE = ['Standort', 'Location'], KIND = ['Art', 'Type'], SCHOOL = ['Hochschule', 'University'];

export const CASES = {
  'projekt-134340': {
    meta: [[COURSE, 'IG2 Interaktive Kommunikationssysteme'], [TEAM, 'Jonas Geiger, Theo Hönig'], [TUTOR, 'Martin Wehl'], [SCHOOL, HFG]],
    lead: ['Ein Ausstellungsstück, das Pluto anfassbar macht: Wer an der Kugel dreht, reist auf dem Bildschirm vom Sonnensystem durch den Kuipergürtel bis zu Pluto und seinen Monden.', 'An exhibit that makes Pluto tangible: turn the sphere and the screen takes you from the solar system through the Kuiper belt to Pluto and its moons.'],
    hero: { img: 'ausstellung', cap: ['Das fertige Exponat mit Pluto (links) und Charon (rechts) als Bedienelementen.', 'The finished exhibit with Pluto (left) and Charon (right) as controls.'] },
    parts: [
      { h: ['Vision', 'Vision'], side: true, t: [
        ['Pluto sollte kein Datenblatt sein, sondern eine Umgebung, die man betritt. Wissenschaft emotional und spielerisch, ohne Vorwissen und für jedes Alter.', 'Pluto should not be a data sheet but an environment you step into. Science that is emotional and playful, needs no prior knowledge and works for any age.'],
        ['Gleichzeitig zeigt das Exponat, dass wissenschaftliche Einteilungen keine starren Wahrheiten sind. An Pluto und den Entdeckungen im Kuipergürtel wird nachvollziehbar, warum heute zwischen Planeten und Zwergplaneten unterschieden wird.', 'The exhibit also shows that scientific categories are not fixed truths. Pluto and the discoveries in the Kuiper belt make it clear why we now distinguish between planets and dwarf planets.'],
      ], m: [{ video: 'film', poster: 'haende', controls: true, cap: ['Projektfilm: eine Hand an Pluto, eine an Charon.', 'Project film: one hand on Pluto, one on Charon.'] }] },
      { h: ['Die Reise', 'The journey'], side: true, t: [
        ['Freie Erkundung oder klare Erzählung? Wir haben uns für einen roten Faden entschieden, der sich in die Tiefe scrollt: vom Blick auf das ganze Sonnensystem durch den Kuipergürtel, vorbei an der Entdeckung 1930 bis zu New Horizons. Wer mehr wissen will, taucht in freiwillige Unterkapitel ab.', 'Free exploration or a clear narrative? We chose a common thread that scrolls into depth: from the view of the whole solar system through the Kuiper belt, past the discovery in 1930 to New Horizons. Anyone who wants to know more can dive into optional sub-chapters.'],
        ['Zwanzig Kapitel sind es am Ende geworden. Die Hauptstationen erzählen die Geschichte, die Unterkapitel dahinter liefern die Details: welche Arten von Objekten im Kuipergürtel kreisen, wie Clyde Tombaugh Pluto mit einem Blinkkomparator fand oder was Hubble entdeckt hat.', 'It ended up being twenty chapters. The main stops tell the story, the sub-chapters behind them deliver the details: which kinds of objects orbit in the Kuiper belt, how Clyde Tombaugh found Pluto with a blink comparator, or what Hubble discovered.'],
        ['Auch der Streit um den Status kommt vor. Nur 424 von rund 10.000 Mitgliedern der Internationalen Astronomischen Union haben 2006 abgestimmt.', 'The argument about its status is in there too. Only 424 of around 10,000 members of the International Astronomical Union voted in 2006.'],
      ], m: [{ video: 'reise', poster: 'reise', cap: ['Eine Fahrt durch die Website', 'A ride through the website'] }] },
      { h: ['', ''], t: [], m: [{ rail: [{ img: 'start', cap: ['Am Rande unseres Sonnensystems', 'At the edge of our solar system'] }, { img: 'kuiperguertel', cap: ['Der Kuipergürtel', 'The Kuiper belt'] }, { img: 'kap-asteroiden', cap: ['Drei Arten von Objekten im Kuipergürtel', 'Three kinds of objects in the Kuiper belt'] }, { img: 'entdeckung', cap: ['1930: die Entdeckung', '1930: the discovery'] }, { img: 'kap-weg', cap: ['Der Weg zur Entdeckung', 'The road to discovery'] }, { img: 'pluto', cap: ['Pluto', 'Pluto'] }, { img: 'kap-herz', cap: ['Tombaugh Regio, das Herz auf Pluto', 'Tombaugh Regio, the heart on Pluto'] }, { img: 'kap-charon-pluto', cap: ['Pluto und Charon', 'Pluto and Charon'] }, { img: 'monde', cap: ['Mehr Monde', 'More moons'] }, { img: 'kap-hubble', cap: ['Hubble findet neue Monde', 'Hubble finds new moons'] }, { img: 'new-horizons', cap: ['Start von New Horizons', 'Launch of New Horizons'] }, { img: 'kap-start', cap: ['New Horizons auf dem Weg in den Kuipergürtel', 'New Horizons on its way to the Kuiper belt'] }, { img: 'kap-degradierung', cap: ['Die Degradierung 2006', 'The demotion in 2006'] }, { img: 'kap-status', cap: ['Wo die Sonde heute ist', 'Where the probe is today'] }, { img: 'zukunft', cap: ['Die Zukunft', 'The future'] }] }] },
      { h: ['Zwei, die sich umkreisen', 'Two that orbit each other'], t: [
        ['Charon ist so schwer, dass er sich nicht einfach um Pluto dreht. Beide kreisen um einen Punkt, der zwischen ihnen im leeren Raum liegt. Und sie zeigen sich dabei immer dieselbe Seite.', 'Charon is so heavy that it does not simply circle Pluto. Both orbit a point in the empty space between them, and they always show each other the same face.'],
        ['Genau deshalb hat unser Exponat zwei Kugeln und nicht eine. Zieh am System oder vergleiche es mit Erde und Mond.', 'That is exactly why our exhibit has two spheres and not one. Drag the system or compare it with Earth and Moon.'],
      ], m: [{ demo: 'orbit', cap: ['Größen und Abstände im jeweiligen System sind maßstäblich.', 'Sizes and distances within each system are to scale.'] }] },
      { h: ['Von der Skizze zum Exponat', 'From sketch to exhibit'], t: [
        ['Die zentrale Idee war von Anfang an eine große Kugel, die Pluto verkörpert und wie ein überdimensionaler Trackball funktioniert. Davor ein tiefer Sessel, dahinter ein großer Bildschirm, rundherum ein Vorhang, der die restliche Ausstellung ausblendet.', 'From the start the central idea was a large sphere that embodies Pluto and works like an oversized trackball. A deep armchair in front, a large screen behind it, and a curtain all around to shut out the rest of the exhibition.'],
        ['Eine frühe Idee: Besucher sitzen in einem Raumschiff. Aus der Bleistiftskizze wurde ein gezeichnetes Cockpit mit Anzeigen und Reglern, das wir über die fertige Website gelegt haben.', 'An early idea: visitors sit in a spaceship. The pencil sketch became an illustrated cockpit with gauges and controls, which we placed on top of the finished website.'],
        ['In der fertigen Version ist das Cockpit nicht mehr dabei. Dort gehört der ganze Bildschirm Pluto.', 'The final version no longer has the cockpit. There the whole screen belongs to Pluto.'],
      ], m: [{ grid: [{ img: 'skizze-raum', cap: ['Themen und Aufbau der Reise', 'Topics and structure of the journey'] }, { img: 'skizze-interface', cap: ['Kugel, Hebel und Steuerung', 'Sphere, lever and controls'] }, { img: 'skizze-cockpit', cap: ['Frühe Idee: ein Cockpit', 'Early idea: a cockpit'] }, { img: 'skizze-sessel', cap: ['Sessel und Bildschirm im Raum', 'Armchair and screen in the space'] }, { img: 'skizze-reise', cap: ['Die Route: von der Sonne bis in den Kuipergürtel', 'The route: from the sun into the Kuiper belt'] }, { img: 'cockpit', cap: ['Das Cockpit über dem Kapitel zur Tombaugh Regio', 'The cockpit on top of the Tombaugh Regio chapter'] }] }] },
      { h: ['Physisches Interface', 'Physical interface'], side: true, t: [
        ['Charon ist etwa halb so groß wie Pluto. Daraus entstand eine Steuerung, die einer Computermaus ähnelt: Vier Kugelrollen halten Pluto in der Schwebe, darunter sitzt eine zerlegte optische Maus. Charon hängt an einem Hebel, der ihre linke Taste drückt.', 'Charon is about half the size of Pluto. That led to controls that resemble a computer mouse: four ball casters keep Pluto floating, with a dismantled optical mouse underneath. Charon sits on a lever that presses its left button.'],
        ['Den Cursor haben wir später bewusst verworfen. Jetzt liegt das Scrollrad der Maus an der Kugel an: Drehen heißt scrollen, ein Druck auf Charon öffnet zusätzliche Informationen. Einfacher zu verstehen und klarer im Bild.', 'We later dropped the cursor on purpose. Now the scroll wheel of the mouse touches the sphere: turning means scrolling, pressing Charon opens additional information. Easier to understand and cleaner on screen.'],
      ], m: [{ img: 'interface-3', cap: ['Das Innenleben: Kugelrollen, Mausplatine und Hebel', 'The inside: ball casters, mouse circuit board and lever'] }, { pair: [{ img: 'interface-1', cap: ['Pluto und Charon im Gehäuse', 'Pluto and Charon in the housing'] }, { img: 'haende', cap: ['Drehen heißt scrollen', 'Turning means scrolling'] }] }] },
      { h: ['Vier Fragen vorweg', 'Four questions first'], t: [
        ['Zu Beginn standen vier Fragen im Raum. Beantworten konnten wir sie erst, als alle Fakten auf dem Tisch lagen.', 'At the start we faced four questions. We could only answer them once all the facts were on the table.'],
      ], m: [{ list: [
        [['Frei oder geführt?', 'Free or guided?'], ['Soll man den Raum selbst erkunden oder eine Geschichte erzählt bekommen? Es wurde ein klarer Erzählstrang mit freiwilliger Vertiefung.', 'Should you explore the space yourself or be told a story? It became a clear narrative with optional depth.']],
        [['Welche Richtung?', 'Which direction?'], ['Auch seitwärts zu scrollen stand zur Debatte. Jetzt geht es in die Tiefe, damit sich das Scrollen wie eine Reise anfühlt.', 'Scrolling sideways was up for debate too. Now it goes into depth, so scrolling feels like a journey.']],
        [['Wer steht davor?', 'Who is in front of it?'], ['Menschen jeden Alters, die unterschiedlich lernen. Deshalb kann man lesen, schauen, drehen und am Ende spielen.', 'People of all ages who learn in different ways. So you can read, watch, turn and play at the end.']],
        [['Was fällt weg?', 'What goes?'], ['Der sichtbare Cursor und das freie Fliegen durchs All. Das Ergebnis ist ruhiger und läuft stabiler.', 'The visible cursor and free flight through space. The result is calmer and runs more smoothly.']],
      ] }] },
      { h: ['Recherche', 'Research'], side: true, t: [
        ['Podcasts, YouTube, Bücherei: Über Pluto gibt es verblüffend viel, vor allem seit dem Vorbeiflug von New Horizons im Jahr 2015. Viele Bücher waren dagegen nicht mehr aktuell.', 'Podcasts, YouTube, the library: there is an astonishing amount about Pluto, especially since the New Horizons flyby in 2015. Many books, on the other hand, were out of date.'],
        ['Die eigentliche Arbeit war das Kürzen. Für eine schnelle Lektüre im Museum waren unsere ersten Texte zu lang und zu dicht.', 'The real work was cutting. Our first texts were too long and too dense for quick reading in a museum.'],
      ], m: [{ img: 'recherche', cap: ['Unser Recherche-Board', 'Our research board'] }] },
      { h: ['Quiz am Ende', 'A quiz to finish'], side: true, t: [
        ['Am Schluss testet ein kleines Spiel, was hängen geblieben ist: Die Antworten treiben als Asteroiden durchs All, und man schießt auf die richtige. So bleibt die Aufmerksamkeit bis zum Ende, und das Wissen wird gleich angewendet.', 'At the end a small game tests what stuck: the answers drift through space as asteroids, and you shoot the right one. It keeps attention high until the finish and puts the knowledge to use right away.'],
      ], m: [{ demo: 'quiz', cap: ['Kleiner Nachbau zum Ausprobieren. Triff die richtige Antwort.', 'A small remake to try. Hit the right answer.'] }] },
      { h: ['Technik', 'Technology'], t: [
        ['Gebaut mit Three.js und Threlte. Zuerst sollte man wie in einem Videospiel frei durchs All fliegen. Das war für den Zeitrahmen zu ambitioniert, also haben wir den Fokus früh eingegrenzt: auf Pluto, seine Umgebung, die Atmosphäre und stabile Performance.', 'Built with Three.js and Threlte. At first you were meant to fly freely through space like in a video game. That was too ambitious for the time frame, so we narrowed the focus early: on Pluto, its surroundings, the atmosphere and stable performance.'],
        ['Die 3D-Modelle kamen in verschiedenen Dateitypen und Größenverhältnissen. Jedes musste von Hand ausgerichtet werden. Dafür haben wir uns eigene Regler gebaut, am Ende waren es Dutzende.', 'The 3D models came in different file types and scales. Each one had to be aligned by hand. We built our own control panels for that, and in the end there were dozens of them.'],
        ['Entworfen wurden die Kapitel in Figma, danach haben wir jedes einzeln als Svelte-Komponente gebaut.', 'The chapters were designed in Figma, then each was built as its own Svelte component.'],
      ], m: [{ grid: [{ img: 'debug-alle', cap: ['Alle Debug-Fenster auf einem Haufen', 'All debug panels in one pile'], fit: 'dark' }, { img: 'sections', cap: ['Ein Kapitel, eine Svelte-Datei', 'One chapter, one Svelte file'], fit: 'dark' }, { img: 'kap-detail', cap: ['Charon im Detail', 'Charon in detail'] }, { img: 'fehler', cap: ['So sah es zwischendurch aus', 'What it looked like along the way'] }, { img: 'asteroiden', cap: ['Asteroiden für den Kuipergürtel', 'Asteroids for the Kuiper belt'] }, { img: 'galaxie', cap: ['Versuch mit einer Partikel-Galaxie', 'Experiment with a particle galaxy'] }] }] },
      { h: ['Fazit', 'Conclusion'], t: [
        ['Klarer Erzählstrang, freiwillige Vertiefung und eine Kugel zum Anfassen: So wird aus einem fernen Zwergplaneten eine zugängliche, erlebbare Welt. Gelernt haben wir vor allem, wie wichtig klare Prioritäten sind, und dass man sich Rat von Fachleuten früher holen sollte.', 'A clear narrative, optional depth and a sphere to touch: that turns a distant dwarf planet into an accessible world. Above all we learned how important clear priorities are, and that it pays to ask experts earlier.'],
      ] },
    ],
  },

  'od-complaints': {
    meta: [[ROLE, ['Marke, UI/UX, Entwicklung, Hosting', 'Brand, UI/UX, development, hosting']], [TECH, 'React, TypeScript, Vite, Tailwind'], [KIND, ['Eigenes Projekt, live', 'Own project, live']]],
    lead: ['Tattoo-Portfolio, Terminbuchung und Second-Hand-Shop unter einem Dach. Von der Anfrage bis zur Bestätigungsmail läuft alles digital.', 'Tattoo portfolio, booking and second-hand shop under one roof. Everything runs digitally, from the first request to the confirmation email.'],
    hero: { img: 'start', frame: 'browser', cap: ['Die Startseite: meine Flash-Zeichnungen schweben um den Schriftzug', 'The home page: my flash drawings float around the lettering'] },
    parts: [
      { h: ['Die Marke', 'The brand'], t: [
        ['OD Complaints dreht sich um Besessenheit und Wahn. Dieser Ton zieht sich durch Texte, Farbwelt, Serifenschrift und den bewegten Hintergrund.', 'OD Complaints revolves around obsession and delusion. That tone runs through the copy, the colours, the serif typeface and the moving background.'],
        ['Drei Begriffe tragen die Marke. Jeder antwortet auf einen Satz, den man oft genug zu hören bekommt, wenn man etwas zu sehr will.', 'Three terms carry the brand. Each one answers a sentence you hear often enough when you want something too much.'],
      ], m: [{ img: 'blick', cap: ['Das Bild zum Shop', 'The image that opens the shop'] }, { cards: [['Obsession: „You’re overthinking this.“', 'Obsession: “You’re overthinking this.”'], ['Delusion: „It’s not realistic.“', 'Delusion: “It’s not realistic.”'], ['Complaints: „Let it go.“', 'Complaints: “Let it go.”']] }] },
      { h: ['Vom Flash zum Termin', 'From flash to appointment'], side: true, t: [
        ['Meine Flash-Zeichnungen schweben auf einer Kugel, die man in alle Richtungen drehen kann. Wer eine antippt, sieht sie groß und kann damit direkt anfragen oder einen Termin buchen.', 'My flash drawings float on a sphere you can spin in any direction. Tap one to see it large, then use it for a request or book an appointment right away.'],
      ], m: [{ img: 'flash-kugel', frame: 'browser', cap: ['Alle Motive auf einer drehbaren Kugel', 'Every motif on a sphere you can spin'] }, { pair: [{ img: 'hit-me-up', cap: ['Ein Motiv, zwei Wege zum Termin', 'One motif, two ways to book'], fit: 'dark' }, { img: 'archiv', cap: ['Das Archiv mit fertigen Arbeiten', 'The archive of finished work'], fit: 'dark' }] }] },
      { h: ['Buchung mit Anzahlung', 'Booking with a deposit'], side: true, t: [
        ['Motiv, Körperstelle, Größe, freier Tag: Mehr braucht es für eine Anfrage nicht. 50 € Anzahlung sichern den Termin und werden auf den Endpreis angerechnet. Bezahlt wird über Stripe, Apple Pay oder Google Pay.', 'Motif, body placement, size, a free day: that is all a request needs. A €50 deposit secures the appointment and counts towards the final price. Payment runs through Stripe, Apple Pay or Google Pay.'],
        ['Der Datumswähler ist selbst gebaut. Er liest einen Kalender-Feed ein und sperrt belegte Tage automatisch, damit nur freie Termine buchbar sind.', 'The date picker is custom-built. It reads a calendar feed and blocks busy days automatically, so only free dates can be booked.'],
      ], m: [{ img: 'buchen', frame: 'browser', cap: ['Terminanfrage mit laufender Kostenübersicht', 'Booking request with a running cost summary'] }, { list: [
        [['1. Anfrage', '1. Inquiry'], ['Idee, Stelle, Größe und bis zu fünf Referenzbilder. Preisrahmen stehen direkt dabei, kleine Motive ab 160 €.', 'Idea, placement, size and up to five reference images. Price ranges are right there, small pieces from €160.']],
        [['2. Abstimmung', '2. Alignment'], ['Wir klären Motiv, Platzierung und Termin.', 'We settle motif, placement and date.']],
        [['3. Entwurf', '3. Design'], ['Ich zeichne das Motiv passend zum Körper.', 'I draw the motif to fit the body.']],
        [['4. Termin', '4. Session'], ['Gestochen wird in ruhiger Atmosphäre, die Adresse kommt mit der Bestätigung.', 'We tattoo in a quiet setting. The address comes with the confirmation.']],
      ] }] },
      { h: ['Der Knopf, den man halten muss', 'The button you have to hold'], t: [
        ['Eine Anzahlung soll niemand aus Versehen abschicken. Der Bezahlknopf füllt sich deshalb erst rot, während man ihn gedrückt hält.', 'Nobody should pay a deposit by accident. So the pay button only fills with red while you hold it down.'],
        ['Probier es aus und sieh nach, was danach im Hintergrund passiert.', 'Try it and see what happens behind the scenes afterwards.'],
      ], m: [{ demo: 'hold', cap: ['Vorführung, es wird nichts bezahlt und nichts gesendet.', 'Demo only. Nothing is paid and nothing is sent.'] }] },
      { h: ['Shop mit Unikaten', 'A shop of one-offs'], side: true, t: [
        ['Über 75 Einzelstücke, von Hoodies über Trikots bis Schmuck, mit Suche, Filtern, Favoriten und Warenkorb. Weil es jedes Teil nur einmal gibt, markiert ein Stripe-Webhook es nach dem Kauf sofort als ausverkauft.', 'More than 75 one-off pieces, from hoodies to jerseys to jewellery, with search, filters, favourites and a cart. Since each piece exists only once, a Stripe webhook marks it as sold right after purchase.'],
      ], m: [{ img: 'lager', frame: 'browser', cap: ['Das Raster mit Kategorien und Blitz im Hintergrund', 'The grid with categories and lightning in the background'] }, { pair: [{ img: 'shop-hoodie', cap: ['Einzelstück: weg, sobald es verkauft ist', 'One-off: gone once it is sold'] }, { img: 'shop-tee', cap: ['Print on Demand: das Shirt „npm run dev“', 'Print on demand: the “npm run dev” tee'] }] }] },
      { h: ['Produktbilder ohne Studio', 'Product photos without a studio'], t: [
        ['Jedes Teil habe ich selbst fotografiert und freigestellt. Vor Schwarz verschwinden Bügel, Boden und Zimmer, und aus vielen Einzelstücken wird eine Kollektion.', 'I photographed and cut out every piece myself. On black, hangers, floor and room disappear, and many one-offs turn into a collection.'],
      ], m: [{ pair: [{ img: 'hoodies', cap: ['Hoodies im Kreis', 'Hoodies in a circle'], fit: 'dark' }, { img: 'kollektion', cap: ['Sechs Einzelstücke, einzeln fotografiert und freigestellt', 'Six one-offs, photographed and cut out one by one'], fit: 'dark' }] }] },
      { h: ['Drei Arten zu verkaufen', 'Three ways to sell'], t: [
        ['Second-Hand-Teile gibt es einmal, ein Shirt immer wieder und eine Datei muss niemand verschicken. Der Shop behandelt alle drei unterschiedlich, für Besucher fühlt es sich trotzdem gleich an.', 'A second-hand piece exists once, a shirt again and again, and a file needs no shipping. The shop treats all three differently, yet for visitors it feels the same.'],
      ], m: [{ list: [
        [['Einzelstücke', 'One-offs'], ['Jedes Teil gibt es nur einmal. Nach dem Kauf ist es automatisch als verkauft markiert.', 'Each piece exists only once. After purchase it is marked as sold automatically.']],
        [['Print on Demand', 'Print on demand'], ['Shirts wie „npm run dev“ entstehen erst nach der Bestellung. Kein Lager, keine Restbestände.', 'Shirts such as “npm run dev” are only made after the order. No stock, no leftovers.']],
        [['Digitale Vorlagen', 'Digital templates'], ['Hochauflösende Zeichnungen für den Tätowierer deiner Wahl. Jede wird nur ein einziges Mal vergeben.', 'High-resolution drawings for the tattooist of your choice. Each one is given out only once.']],
      ] }] },
      { h: ['Zuerst fürs Handy', 'Phone first'], side: true, t: [
        ['Die meisten kommen über einen Link auf Instagram. Navigation, Shop und Buchung sind deshalb auf dem Handy entstanden und erst danach für große Bildschirme gewachsen.', 'Most visitors follow a link on Instagram. So navigation, shop and booking were designed on the phone first and then grew for large screens.'],
      ], m: [{ phones: [{ img: 'mobile-home', cap: ['Start', 'Home'] }, { img: 'mobile-shop', cap: ['Shop', 'Shop'] }, { img: 'mobile-booking', cap: ['Buchung', 'Booking'] }] }] },
      { h: ['Unter der Haube', 'Under the hood'], t: [
        ['Das Frontend verbindet React und TypeScript mit Animationen in Motion und GSAP und WebGL in ogl und three.js. Dahinter arbeiten Serverless-Funktionen, die Zahlungen, Kalender, Bestand und E-Mails zusammenhalten. In Zahlen: 13 Routen, 26 wiederverwendbare UI-Komponenten, 6 API-Endpunkte und 221 Bilder und Grafiken.', 'The front end combines React and TypeScript with animation in Motion and GSAP and WebGL in ogl and three.js. Behind it, serverless functions hold payments, calendar, stock and emails together. In numbers: 13 routes, 26 reusable UI components, 6 API endpoints and 221 images and graphics.'],
      ], m: [{ list: [
        [['Automatisch ausverkauft', 'Sold automatically'], ['Stripe meldet den Kauf, Upstash Redis merkt sich den Status. Von Hand pflege ich nichts.', 'Stripe reports the purchase, Upstash Redis stores the status. I maintain nothing by hand.']],
        [['Bestell-E-Mails', 'Order emails'], ['Nach jeder Zahlung verschickt Resend eine Bestätigung an den Kunden und eine Nachricht an mich.', 'After every payment Resend sends a confirmation to the customer and a note to me.']],
        [['Admin-Bereich', 'Admin area'], ['Passwortgeschützt. Versandbestätigungen mit Tracking-Link gehen per Klick raus.', 'Password protected. Shipping confirmations with a tracking link go out with one click.']],
        [['Zweisprachig', 'Bilingual'], ['Die komplette Oberfläche gibt es auf Deutsch und Englisch.', 'The whole interface is available in German and English.']],
        [['WebGL-Atmosphäre', 'WebGL atmosphere'], ['Fire-Eye-Shader, Warp-Text, Klickfunken und ein Karussell in 3D.', 'Fire Eye shader, warped text, click sparks and a 3D carousel.']],
        [['SEO und Recht', 'SEO and legal'], ['Sitemap, Meta-Tags pro Seite, Impressum und Datenschutz.', 'Sitemap, meta tags per page, legal notice and privacy policy.']],
      ] }] },
      { h: ['Mehr Einblicke', 'More views'], t: [], m: [{ rail: [{ img: 'home', cap: ['Frühere Startseite mit dem Fire-Eye-Shader', 'Earlier home page with the Fire Eye shader'] }, { img: 'home-work', cap: ['Latest Work als Akkordeon', 'Latest work as an accordion'] }, { img: 'home-process', cap: ['Ablauf und Philosophie', 'Process and philosophy'] }, { img: 'shop', cap: ['Früherer Einstieg in den Shop', 'Earlier shop entrance'] }] }] },
      { h: ['Fazit', 'Conclusion'], t: [
        ['Marke, Zeichnungen, Produktbilder, Oberfläche, Code und Hosting kommen aus einer Hand. Die Oberfläche besteht aus wiederverwendbaren Bausteinen, deshalb lassen sich einzelne Bereiche weiterentwickeln, ohne dass das Ganze auseinanderfällt.', 'Brand, drawings, product photos, interface, code and hosting all come from one person. The interface is made of reusable building blocks, so single areas can evolve without the whole falling apart.'],
      ] },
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
      { h: ['Zahlen, die man spürt', 'Numbers you can feel'], t: [
        ['Daten nicht nur korrekt zeigen, sondern begreifbar machen. Der Kurs zielte auf den Aha-Moment, in dem man nicht mehr nur Zahlen sieht, sondern Zusammenhänge versteht und sich davon berühren lässt.', 'Not just showing data correctly but making it graspable. The course aimed for the aha moment, when you stop seeing mere numbers, understand how things connect and let them move you.'],
        ['Die Opioid-Epidemie ist eine der schwersten Gesundheitskrisen der letzten Jahrzehnte, mit sozialen, politischen und wirtschaftlichen Ursachen. Gleichzeitig stellt die US-Gesundheitsbehörde CDC große Mengen Daten öffentlich bereit. In Europa ist der Zugang zu vergleichbaren Gesundheitsdaten durch den Datenschutz deutlich schwieriger.', 'The opioid epidemic is one of the most serious health crises of recent decades, with social, political and economic causes. At the same time the US health agency CDC publishes large amounts of data. In Europe, data protection makes access to comparable health data much harder.'],
        ['In mehreren Runden haben wir skizziert, Metaphern getestet und über ihre Wirkung diskutiert. Die Darstellung sollte informieren und zugleich Dringlichkeit spürbar machen.', 'Over several rounds we sketched, tested metaphors and discussed their effect. The result had to inform and at the same time convey urgency.'],
      ] },
      { h: ['Zwanzig Jahre in einer Kurve', 'Twenty years in one curve'], t: [
        ['2003 starben in den USA 25.785 Menschen an einer Überdosis, 2022 waren es 107.941. Erst 2023 sank die Zahl wieder leicht.', 'In 2003, 25,785 people in the USA died of an overdose. In 2022 it was 107,941. Only in 2023 did the number drop slightly.'],
        ['Zum Vergleich: Im Straßenverkehr starben dort 2023 nach Angaben der Verkehrsbehörde <a href="https://www.nhtsa.gov/press-releases/nhtsa-2023-traffic-fatalities-2024-estimates" target="_blank" rel="noopener">NHTSA</a> 40.901 Menschen. An Überdosen waren es mehr als zweieinhalbmal so viele.', 'For comparison: according to the traffic agency <a href="https://www.nhtsa.gov/press-releases/nhtsa-2023-traffic-fatalities-2024-estimates" target="_blank" rel="noopener">NHTSA</a>, 40,901 people died in road traffic there in 2023. Overdoses killed more than two and a half times as many.'],
      ], m: [{ demo: 'years', cap: ['Todesfälle durch Überdosen aller Drogen in den USA. Quelle: <a href="https://www.cdc.gov/nchs/products/databriefs/db522.htm" target="_blank" rel="noopener">CDC, NCHS Data Brief 522</a>.', 'Overdose deaths from all drugs in the USA. Source: <a href="https://www.cdc.gov/nchs/products/databriefs/db522.htm" target="_blank" rel="noopener">CDC, NCHS Data Brief 522</a>.'] }] },
      { h: ['Ebene 1: Heat Map', 'Layer 1: heat map'], side: true, t: [
        ['Die Sterberate pro 100.000 Menschen. Je höher der Wert, desto roter der Bundesstaat. So lassen sich große und kleine Staaten fair vergleichen.', 'The death rate per 100,000 people. The higher the value, the redder the state. That makes large and small states comparable.'],
        ['Die Unterschiede sind enorm. In West Virginia lag die Rate 2023 bei 81,9, in Nebraska bei 9,0.', 'The differences are enormous. In 2023 the rate was 81.9 in West Virginia and 9.0 in Nebraska.'],
      ], m: [{ img: 'heatmap', cap: ['Sterberate nach Bundesstaat', 'Death rate by state'] }] },
      { h: ['', ''], t: [], m: [{ demo: 'states', cap: ['Für diese Seite neu gebaut: altersbereinigte Rate der Überdosis-Todesfälle, alle Drogen. Quelle: <a href="https://www.cdc.gov/nchs/data/hestat/drug-overdose/drug-overdose-2022-2023.htm" target="_blank" rel="noopener">CDC, NCHS Health E-Stat 101</a>.', 'Rebuilt for this page: age-adjusted overdose death rate, all drugs. Source: <a href="https://www.cdc.gov/nchs/data/hestat/drug-overdose/drug-overdose-2022-2023.htm" target="_blank" rel="noopener">CDC, NCHS Health E-Stat 101</a>.'] }] },
      { h: ['Ebene 2: Spike Map', 'Layer 2: spike map'], side: true, t: [
        ['Die absoluten Zahlen pro Jahr als Spitzen, die aus der Karte wachsen. In bevölkerungsreichen Staaten wie Kalifornien verschwindet das Ausmaß in der Rate, hier wird es wieder sichtbar.', 'The absolute numbers per year as spikes growing out of the map. In populous states such as California the scale disappears in the rate. Here it becomes visible again.'],
        ['Beide Karten nutzen dieselben Todesfälle und erzählen trotzdem etwas anderes. Deshalb stehen sie nebeneinander: Erst der Wechsel zwischen Rate und Anzahl zeigt, wie sehr die Darstellung das Urteil lenkt.', 'Both maps use the same deaths and still tell different stories. That is why they sit side by side: only switching between rate and count shows how strongly the form steers the verdict.'],
      ], m: [{ img: 'spikemap', cap: ['Absolute Zahlen als Spitzen: Kalifornien, Texas, Florida und der Nordosten ragen heraus', 'Absolute numbers as spikes: California, Texas, Florida and the north-east stand out'] }] },
      { h: ['', ''], t: [], m: [{ list: [
        [['Rate', 'Rate'], ['Beantwortet die Frage: Wie gefährlich ist es, hier zu leben? Kleine Staaten fallen auf.', 'Answers the question: how dangerous is it to live here? Small states stand out.']],
        [['Absolute Zahl', 'Absolute number'], ['Beantwortet die Frage: Wie viele Menschen fehlen? Große Staaten fallen auf.', 'Answers the question: how many people are missing? Large states stand out.']],
        [['Zeit', 'Time'], ['Jahr für Jahr von 1999 bis 2023. Aus einzelnen Spitzen wird eine Welle.', 'Year by year from 1999 to 2023. Single spikes turn into a wave.']],
      ] }] },
      { h: ['Ebene 3: Word Cloud', 'Layer 3: word cloud'], side: true, t: [
        ['Zahlen erschüttern, erklären aber wenig. Deshalb besteht die dritte Karte aus Begriffen wie Sucht, OxyContin, Naloxon, Big Pharma und Lobbyismus. Ein Klick auf ein Wort öffnet einen kurzen Text zum medizinischen, politischen oder gesellschaftlichen Hintergrund.', 'Numbers are shocking but explain little. So the third map is made of terms such as addiction, OxyContin, naloxone, big pharma and lobbying. Clicking a word opens a short text on the medical, political or social background.'],
      ], m: [{ img: 'wordcloud', cap: ['Begriffe rund um die Krise in Form der USA', 'Terms around the crisis in the shape of the USA'] }] },
      { h: ['', ''], t: [], m: [{ demo: 'terms', cap: ['Sechs Begriffe zum Anklicken. Die Kurztexte sind für diese Seite neu geschrieben.', 'Six terms to click. The short texts are newly written for this page.'] }] },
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
      { h: ['Ein bewusster Gegenentwurf', 'A deliberate counter-design'], t: [
        ['Sachlich zu gestalten war in den 1950er- und 1960er-Jahren keine Selbstverständlichkeit, sondern eine Absage an Produkte, die vor allem Status zeigen sollten. Den Phonosuper SK 4 mit seinem durchsichtigen Deckel nannte man bald „Schneewittchensarg“.', 'Designing soberly was not a given in the 1950s and 1960s. It was a rejection of products meant above all to show status. The Phonosuper SK 4 with its transparent lid was soon nicknamed “Snow White’s coffin”.'],
        ['Bemerkenswert ist auch, wie früh Rams Langlebigkeit als ökologische Frage verstanden hat.', 'It is also remarkable how early Rams understood longevity as an ecological question.'],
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
