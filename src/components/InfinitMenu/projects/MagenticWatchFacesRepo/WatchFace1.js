let boxes;
let frameImg; // SVG-Rahmen
let digitImgs = {}; // Globale Variable für SVG-Ziffern
let clockBodies = []; // Physikalische Bodies für die Uhrzeit-Ziffern
let clockMagnets = []; // Magnete für jede Ziffer
let engine, world; // Global verfügbar machen
let pulseTimer = 0; // Timer für Impuls-Effekt
let isPulsing = false; // Zustand des Impuls-Effekts
const width = 960;
const height = 960;
const thickness = 56; // Skaliert: 20 * 2.83 = 56.6 (gerundet)
let walls; // Array für die Wände

function preload() {
  frameImg = loadImage('frame96.svg');
  
  // SVG-Ziffern laden (0-9 und Doppelpunkt) aus PowerGroteskSVGs
  console.log("Lade SVG-Dateien...");
  for (let i = 0; i <= 9; i++) {
    digitImgs[i] = loadImage('PowerGroteskSVGs/' + i + '.svg');
    console.log(`Lade PowerGroteskSVGs/${i}.svg`);
  }
  digitImgs[":"] = loadImage('PowerGroteskSVGs/_.svg'); // Doppelpunkt-SVG
  console.log("Lade PowerGroteskSVGs/_.svg für Doppelpunkt");
}

function setup() {
  const canvas = createCanvas(width, height);
  
  // Bessere Canvas-Qualität
  pixelDensity(2); // Retina/High-DPI Unterstützung
  
  // create an engine - GLOBAL verfügbar
  engine = Matter.Engine.create();
  world = engine.world;

  // no gravity
  engine.world.gravity.scale = 0;

  // --- Unsichtbare Wände hinzufügen ---
  walls = [
    // Oben
    Matter.Bodies.rectangle(width / 2, -thickness / 2, width, thickness, { isStatic: true, render: { visible: false } }),
    // Unten
    Matter.Bodies.rectangle(width / 2, height + thickness / 2, width, thickness, { isStatic: true, render: { visible: false } }),
    // Links
    Matter.Bodies.rectangle(-thickness / 2, height / 2, thickness, height, { isStatic: true, render: { visible: false } }),
    // Rechts
    Matter.Bodies.rectangle(width + thickness / 2, height / 2, thickness, height, { isStatic: true, render: { visible: false } })
  ];
  Matter.Composite.add(world, walls);
  // -------------------------------------

  // Stack mittig platzieren: Mitte des Canvas liegt zwischen Spalte 20 und 21
  const cols = 40;
  const boxWidth = 20; // Durchmesser der Boxen (Kreise/Rechtecke)
  const colGap = 14;
  const totalWidth = cols * boxWidth + (cols - 1) * colGap;
  const stackX = width / 2 - totalWidth / 2 + boxWidth / 2;

  // add a group of identical boxes
  boxes = new Stack(
    world,
    { x: stackX, y: 100, cols: cols, rows: 30, colGap: colGap, rowGap: 14, color: 'magenta',
      create: (x, y) => {
        // Zufällige Form wählen: 1/3 Kreise, 1/3 Octagons, 1/3 Rechtecke
        let shapeType = Math.floor(Math.random() * 3);
        
        if (shapeType === 0) {
          // Kreise (1/3) - magenta gefärbt
          return Matter.Bodies.circle(x, y, 10, { 
            restitution: 0.5, 
            friction: 0.3,
            render: {
              fillStyle: 'magenta',
              strokeStyle: '#AA00AA',
              lineWidth: 1,
              visible: true
            }
          });
        } else if (shapeType === 1) {
          // Octagons (1/3) - magenta gefärbt
          return Matter.Bodies.polygon(x, y, 10, 10, { 
            restitution: 0.5, 
            friction: 0.3,
            render: {
              fillStyle: 'magenta',
              strokeStyle: '#AA00AA',
              lineWidth: 1,
              visible: true
            }
          });
        } else {
          // Rechtecke (1/3) - magenta gefärbt
          return Matter.Bodies.rectangle(x, y, 20, 20, { 
            restitution: 0.5, 
            friction: 0.3,
            render: {
              fillStyle: 'magenta',
              strokeStyle: '#AA00AA',
              lineWidth: 1,
              visible: true
            }
          });
        }
      }
    }
  );

  // CLOCK BODIES UND MAGNETE erstellen - anfangs leer
  createClockBodies();

  // Magnet aktiv/inaktiv steuern
  let magnetActive = true;
  window.magnetActive = magnetActive; // für Zugriff in draw & mousePressed

  // Magnet-Attraction umschalten
  window.toggleMagnet = function() {
    window.magnetActive = !window.magnetActive;
  };

  // p5 mousePressed verwenden
  window.mousePressed = function() {
    window.toggleMagnet();
  };

  // add a mouse to manipulate Matter objects
  mouse = new Mouse(engine, canvas, { stroke: 'magenta', strokeWeight: 6 });

  // run the engine
  Matter.Runner.run(engine);
}

function draw() {
  background('#EFEFEF'); // Hellgrauer Hintergrund

  // Stärkerer Impuls-Effekt jede Sekunde (60 Frames bei 60fps)
  pulseTimer++;
  if (pulseTimer >= 60) { // Alle 60 Frames = 1 Sekunde
    pulseTimer = 0;
    isPulsing = true;
    triggerWeakCenterPulse();
  }
  
  // Impuls-Effekt nach kurzer Zeit beenden - jetzt kürzer
  if (isPulsing && pulseTimer > 1) { // Nach nur 1 Frame (ca. 0.016 Sekunden)
    isPulsing = false;
  }

  // Alle Ziffern-Magnete aktivieren
  for (let magnetGroup of clockMagnets) {
    if (window.magnetActive) {
      for (let mag of magnetGroup) {
        mag.attract();
      }
    }
  }
  
  // Boxen zeichnen
  boxes.draw();
  
  // GROßE Uhrzeit ÜBER allem zeichnen
  drawBigClockWithSVG();
  
  // Maus zuletzt
  mouse.draw();
}

// PHYSIKALISCHE BODIES UND MAGNETE FÜR DIE UHRZEIT ERSTELLEN
function createClockBodies() {
  // Alte Bodies und Magnete entfernen
  for (let body of clockBodies) {
    Matter.Composite.remove(world, body);
  }
  for (let magnetGroup of clockMagnets) {
    for (let mag of magnetGroup) {
      Matter.Composite.remove(world, mag.body);
    }
  }
  clockBodies = [];
  clockMagnets = [];
  
  const x = width / 2;
  const y = height / 2;
  
  // Aktuelle Uhrzeit holen
  let now = new Date();
  let h = nf(now.getHours(), 2);
  let m = nf(now.getMinutes(), 2);
  let timeStr = `${h}:${m}`; // Nur Stunden und Minuten
  let chars = timeStr.split("");
  
  let targetHeight = 121; // Skaliert: 39 * 2.83 * 1.1 = 121.4 (gerundet)
  let spacing = 12; // Skaliert: 4 * 2.83 * 1.1 = 12.45 (gerundet)
  
  // Gesamtbreite berechnen (wie in drawBigClockWithSVG)
  let totalWidth = 0;
  for (let i = 0; i < chars.length; i++) {
    let char = chars[i];
    let svgImage = digitImgs[char];
    
    if (svgImage && svgImage.width > 0) {
      let aspectRatio = svgImage.width / svgImage.height;
      let charWidth = targetHeight * aspectRatio;
      
      if (char === ":") {
        charWidth *= 0.8;
      }
      
      totalWidth += charWidth;
    } else {
      totalWidth += targetHeight * 0.6;
    }
    
    if (i < chars.length - 1) totalWidth += spacing;
  }
  
  // Bodies und Magnete für jede Ziffer erstellen
  let startX = x - totalWidth / 2;
  let currentX = startX;
  
  for (let i = 0; i < chars.length; i++) {
    let char = chars[i];
    let svgImage = digitImgs[char];
    
    if (svgImage && svgImage.width > 0) {
      let aspectRatio = svgImage.width / svgImage.height;
      let charWidth = targetHeight * aspectRatio;
      let charHeight = targetHeight;
      
      if (char === ":") {
        charWidth *= 0.8;
        charHeight *= 0.8;
      }
      
      // Komplexen Body für diese Ziffer erstellen (aus SVG-Form)
      let digitBody;
      
      try {
        // Versuche SVG-basierte Kollision zu erstellen
        digitBody = createSVGBody(
          svgImage, 
          currentX + charWidth/2, 
          y, 
          charWidth, 
          charHeight,
          char // Aktuelles Zeichen direkt übergeben
        );
      } catch (e) {
        console.warn(`Fallback zu Rechteck für Zeichen ${char}:`, e);
        // Fallback: Rechteckiger Body - rot gefärbt
        digitBody = Matter.Bodies.rectangle(
          currentX + charWidth/2, 
          y, 
          charWidth, 
          charHeight, 
          { 
            isStatic: true,
            render: { 
              visible: true,
              fillStyle: '#FF4444',
              strokeStyle: '#CC0000'
            },
            isSensor: false,
            restitution: 0.8,
            friction: 0.1
          }
        );
      }
      
      // Body zur Welt hinzufügen
      Matter.Composite.add(world, digitBody);
      clockBodies.push(digitBody);
      
      // MAGNETE MIT EXAKT DERSELBEN FORM WIE DIE ZIFFER erstellen
      let magnetsForDigit = [];
      
      // Erstelle Magnete die die gesamte Ziffernform abdecken
      try {
        if (digitBody.parts && digitBody.parts.length > 1) {
          // Compound Body - erstelle Magnet für jeden Teil
          for (let i = 1; i < digitBody.parts.length; i++) { // Skip main body (index 0)
            let part = digitBody.parts[i];
            createMagnetsForBodyPart(part, magnetsForDigit);
          }
        } else {
          // Einfacher Body - erstelle mehrere Magnete über die gesamte Form verteilt
          createMagnetsForBodyPart(digitBody, magnetsForDigit);
        }
      } catch (e) {
        console.warn(`Fehler beim Erstellen der Ziffern-Magnete für ${char}:`, e);
        // Fallback: Ein einfacher Magnet in der Mitte
        let digitMagnet = new Magnet(
          world,
          { 
            x: currentX + charWidth/2, 
            y: y, 
            r: Math.min(charWidth, charHeight) * 0.15,
            color: 'transparent',
            attraction: 6e-8, // Stärkere Anziehung: 2e-8 → 6e-8 (3x stärker)
            repulsion: 4e-8   // Schwächere Abstoßung: 8e-8 → 4e-8 (2x schwächer)
          },
          { isStatic: true }
        );
        digitMagnet.mode = 'attract';
        digitMagnet.addAttracted(boxes.body.bodies);
        digitMagnet.draw = function() {}; // Unsichtbar
        magnetsForDigit.push(digitMagnet);
      }
      
      clockMagnets.push(magnetsForDigit);
      currentX += charWidth + spacing;
    }
  }
}

// EINFACHE UHRZEIT MIT EINHEITLICHER HÖHE
function drawBigClockWithSVG() {
  const x = width / 2;
  const y = height / 2;
  
  // Aktuelle Uhrzeit holen
  let now = new Date();
  let h = nf(now.getHours(), 2);
  let m = nf(now.getMinutes(), 2);
  let timeStr = `${h}:${m}`; // Nur Stunden und Minuten
  
  // Clock Bodies jede Minute aktualisieren
  if (frameCount % 3600 === 0) { // Alle 60 Sekunden (3600 Frames bei 60fps)
    console.log("Zeit:", timeStr);
    createClockBodies(); // Bodies neu erstellen wenn sich Zeit ändert
  }
  
  // Zeichen aufteilen
  let chars = timeStr.split("");
  
  // EINHEITLICHE HÖHE für alle Zeichen
  let targetHeight = 121; // Skaliert: 39 * 2.83 * 1.1 = 121.4 (gerundet)
  let spacing = 12; // Skaliert: 4 * 2.83 * 1.1 = 12.45 (gerundet)
  
  // Erst die Gesamtbreite berechnen
  let totalWidth = 0;
  for (let i = 0; i < chars.length; i++) {
    let char = chars[i];
    let svgImage = digitImgs[char];
    
    if (svgImage && svgImage.width > 0) {
      // Breite proportional zur Original-SVG berechnen
      let aspectRatio = svgImage.width / svgImage.height;
      let charWidth = targetHeight * aspectRatio;
      
      // Doppelpunkte um 20% verkleinern (auch bei Breitenberechnung)
      if (char === ":") {
        charWidth *= 0.8;
      }
      
      totalWidth += charWidth;
    } else {
      totalWidth += targetHeight * 0.6; // Fallback-Breite
    }
    
    if (i < chars.length - 1) totalWidth += spacing;
  }
  
  // Startposition für Zentrierung
  let startX = x - totalWidth / 2;
  let currentX = startX;
  
  // Zeichen zeichnen
  for (let i = 0; i < chars.length; i++) {
    let char = chars[i];
    let svgImage = digitImgs[char];
    
    if (svgImage && svgImage.width > 0) {
      // Proportionale Breite basierend auf Original-Verhältnis
      let aspectRatio = svgImage.width / svgImage.height;
      let charWidth = targetHeight * aspectRatio;
      let charHeight = targetHeight;
      
      // Doppelpunkte um 20% verkleinern
      if (char === ":") {
        charWidth *= 0.8;  // 20% kleiner
        charHeight *= 0.8; // 20% kleiner
      }
      
      // SVG zeichnen (weiß mit reduziertem Kontrast)
      imageMode(CORNER);
      noSmooth();
      
      // SVG in derselben Farbe wie der Hintergrund (unsichtbar)
      tint('#EFEFEF'); // Gleiche Farbe wie der Hintergrund
      image(svgImage, currentX, y - charHeight/2, charWidth, charHeight);
      noTint(); // Tint zurücksetzen
      
      smooth();
      
      currentX += charWidth + spacing;
      
    } else {
      // Fallback: Text in derselben Farbe wie der Hintergrund (unsichtbar)
      fill('#EFEFEF'); // Gleiche Farbe wie der Hintergrund
      textAlign(LEFT, CENTER);
      textSize(targetHeight * 0.8);
      textStyle(BOLD);
      text(char, currentX, y);
      currentX += targetHeight * 0.6 + spacing;
    }
  }
}

// FUNKTION ZUM ERSTELLEN VON SVG-BASIERTEN BODIES
function createSVGBody(svgImage, x, y, width, height, char) {
  // Vereinfachte SVG-zu-Body Konvertierung
  // Für die meisten Ziffern erstellen wir mehrere Bodies um die Form nachzubilden
  
  let bodies = [];
  
  // Einfache Approximation basierend auf bekannten Zifferformen
  switch(char) {
    case '0':
      // Ring: Äußerer Kreis minus innerer Kreis
      bodies = createRingBody(x, y, width, height);
      break;
    case '1':
      // Vertikaler Balken
      bodies = [Matter.Bodies.rectangle(x, y, width * 0.3, height, {
        isStatic: true,
        render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' },
        restitution: 0.8, friction: 0.1
      })];
      break;
    case '2':
    case '3':
    case '5':
    case '7':
      // S-förmige oder offene Formen - mehrere Rechtecke
      bodies = createSegmentedBody(x, y, width, height, char);
      break;
    case '4':
      // Offene Form mit Hohlraum oben rechts
      bodies = createFourBody(x, y, width, height);
      break;
    case '6':
    case '9':
      // Formen mit einem Hohlraum
      bodies = createSixNineBody(x, y, width, height, char);
      break;
    case '8':
      // Zwei Hohlräume übereinander
      bodies = createEightBody(x, y, width, height);
      break;
    case ':':
      // Zwei kleine Kreise
      bodies = createColonBody(x, y, width, height);
      break;
    default:
      // Fallback: Rechteck - Hintergrundfarbe (unsichtbar)
      bodies = [Matter.Bodies.rectangle(x, y, width, height, {
        isStatic: true,
        render: { visible: true, fillStyle: '#EFEFEF', strokeStyle: '#EFEFEF' },
        restitution: 0.8, friction: 0.1
      })];
  }
  
  // Compound Body aus allen Teilen erstellen
  if (bodies.length === 1) {
    return bodies[0];
  } else {
    return Matter.Body.create({
      parts: bodies,
      isStatic: true,
      render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' },
      restitution: 0.8,
      friction: 0.1
    });
  }
}

// HILFSFUNKTIONEN FÜR VERSCHIEDENE ZIFFERFORMEN

function createRingBody(x, y, width, height) {
  let outerRadius = Math.min(width, height) * 0.5;
  let innerRadius = outerRadius * 0.4;
  let thickness = (outerRadius - innerRadius);
  
  // Ring als 4 Rechtecke approximieren - Hintergrundfarbe (unsichtbar)
  return [
    // Oben
    Matter.Bodies.rectangle(x, y - outerRadius + thickness/2, width * 0.8, thickness, {
      isStatic: true, render: { visible: true, fillStyle: '#EFEFEF', strokeStyle: '#EFEFEF' }, restitution: 0.8, friction: 0.1
    }),
    // Unten  
    Matter.Bodies.rectangle(x, y + outerRadius - thickness/2, width * 0.8, thickness, {
      isStatic: true, render: { visible: true, fillStyle: '#EFEFEF', strokeStyle: '#EFEFEF' }, restitution: 0.8, friction: 0.1
    }),
    // Links
    Matter.Bodies.rectangle(x - outerRadius + thickness/2, y, thickness, height * 0.8, {
      isStatic: true, render: { visible: true, fillStyle: '#EFEFEF', strokeStyle: '#EFEFEF' }, restitution: 0.8, friction: 0.1
    }),
    // Rechts
    Matter.Bodies.rectangle(x + outerRadius - thickness/2, y, thickness, height * 0.8, {
      isStatic: true, render: { visible: true, fillStyle: '#EFEFEF', strokeStyle: '#EFEFEF' }, restitution: 0.8, friction: 0.1
    })
  ];
}

function createFourBody(x, y, width, height) {
  // 4 als L-Form + vertikaler Balken - rot gefärbt
  return [
    // Vertikaler Balken rechts
    Matter.Bodies.rectangle(x + width * 0.3, y, width * 0.2, height, {
      isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
    }),
    // Horizontaler Balken Mitte
    Matter.Bodies.rectangle(x - width * 0.1, y, width * 0.8, height * 0.15, {
      isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
    }),
    // Vertikaler Balken links oben
    Matter.Bodies.rectangle(x - width * 0.3, y - height * 0.25, width * 0.2, height * 0.5, {
      isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
    })
  ];
}

function createSixNineBody(x, y, width, height, char) {
  let bodies = [];
  let isNine = char === '9';
  
  // Äußere Kontur
  let outerThickness = width * 0.2;
  
  if (isNine) {
    // 9: Hohlraum oben, geschlossen unten
    bodies.push(
      // Oben: Ring
      ...createRingBody(x, y - height * 0.25, width * 0.8, height * 0.4),
      // Unten: Rechter vertikaler Balken - rot gefärbt
      Matter.Bodies.rectangle(x + width * 0.3, y + height * 0.25, outerThickness, height * 0.5, {
        isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
      })
    );
  } else {
    // 6: Hohlraum unten, geschlossen oben  
    bodies.push(
      // Unten: Ring
      ...createRingBody(x, y + height * 0.25, width * 0.8, height * 0.4),
      // Oben: Linker vertikaler Balken - rot gefärbt
      Matter.Bodies.rectangle(x - width * 0.3, y - height * 0.25, outerThickness, height * 0.5, {
        isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
      })
    );
  }
  
  return bodies;
}

function createEightBody(x, y, width, height) {
  // 8: Zwei Ringe übereinander
  return [
    ...createRingBody(x, y - height * 0.25, width * 0.9, height * 0.4),
    ...createRingBody(x, y + height * 0.25, width * 0.9, height * 0.4)
  ];
}

function createSegmentedBody(x, y, width, height, char) {
  // Für 2,3,5,7: Mehrere Rechtecke die die Form approximieren
  let thickness = height * 0.15;
  let bodies = [];
  
  switch(char) {
    case '2':
      bodies = [
        // Oben horizontal - rot gefärbt
        Matter.Bodies.rectangle(x, y - height * 0.35, width * 0.8, thickness, {
          isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
        }),
        // Mitte horizontal - rot gefärbt  
        Matter.Bodies.rectangle(x, y, width * 0.8, thickness, {
          isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
        }),
        // Unten horizontal - rot gefärbt
        Matter.Bodies.rectangle(x, y + height * 0.35, width * 0.8, thickness, {
          isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
        }),
        // Rechts oben vertikal - rot gefärbt
        Matter.Bodies.rectangle(x + width * 0.3, y - height * 0.175, thickness, height * 0.35, {
          isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
        }),
        // Links unten vertikal - rot gefärbt
        Matter.Bodies.rectangle(x - width * 0.3, y + height * 0.175, thickness, height * 0.35, {
          isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
        })
      ];
      break;
    case '7':
      bodies = [
        // Oben horizontal (komplette Breite) - rot gefärbt
        Matter.Bodies.rectangle(x, y - height * 0.35, width * 0.8, thickness, {
          isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
        }),
        // Rechts vertikal oben (verbindet mit horizontalem Balken) - rot gefärbt
        Matter.Bodies.rectangle(x + width * 0.3, y - height * 0.15, thickness, height * 0.4, {
          isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
        }),
        // Diagonaler Mittelteil (verbindet oberen rechten Teil mit unterem Teil) - rot gefärbt
        Matter.Bodies.rectangle(x + width * 0.15, y + height * 0.05, width * 0.4, thickness * 1.5, {
          isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
        }),
        // Rechts vertikal unten (schräger unterer Teil) - rot gefärbt
        Matter.Bodies.rectangle(x, y + height * 0.25, thickness, height * 0.4, {
          isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
        })
      ];
      break;
    case '3':
      bodies = [
        // Oben horizontal - rot gefärbt
        Matter.Bodies.rectangle(x, y - height * 0.35, width * 0.7, thickness, {
          isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
        }),
        // Mitte horizontal - rot gefärbt
        Matter.Bodies.rectangle(x + width * 0.1, y, width * 0.6, thickness, {
          isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
        }),
        // Unten horizontal - rot gefärbt
        Matter.Bodies.rectangle(x, y + height * 0.35, width * 0.7, thickness, {
          isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
        }),
        // Rechts vertikal - rot gefärbt
        Matter.Bodies.rectangle(x + width * 0.3, y, thickness, height * 0.9, {
          isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
        })
      ];
      break;
    case '5':
      bodies = [
        // Oben horizontal - rot gefärbt
        Matter.Bodies.rectangle(x, y - height * 0.35, width * 0.8, thickness, {
          isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
        }),
        // Mitte horizontal - rot gefärbt
        Matter.Bodies.rectangle(x, y, width * 0.7, thickness, {
          isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
        }),
        // Unten horizontal - rot gefärbt
        Matter.Bodies.rectangle(x, y + height * 0.35, width * 0.8, thickness, {
          isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
        }),
        // Links oben vertikal - rot gefärbt
        Matter.Bodies.rectangle(x - width * 0.3, y - height * 0.175, thickness, height * 0.35, {
          isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
        }),
        // Rechts unten vertikal - rot gefärbt
        Matter.Bodies.rectangle(x + width * 0.3, y + height * 0.175, thickness, height * 0.35, {
          isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
        })
      ];
      break;
    default:
      // Fallback für andere Zeichen - rot gefärbt
      bodies = [Matter.Bodies.rectangle(x, y, width, height, {
        isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
      })];
  }
  
  return bodies;
}

function createColonBody(x, y, width, height) {
  let dotRadius = Math.min(width, height) * 0.15;
  return [
    // Oberer Punkt - rot gefärbt
    Matter.Bodies.circle(x, y - height * 0.25, dotRadius, {
      isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
    }),
    // Unterer Punkt - rot gefärbt
    Matter.Bodies.circle(x, y + height * 0.25, dotRadius, {
      isStatic: true, render: { visible: true, fillStyle: '#FF4444', strokeStyle: '#CC0000' }, restitution: 0.8, friction: 0.1
    })
  ];
}

// HILFSFUNKTION: MAGNET MIT DERSELBEN FORM WIE EIN BODY ERSTELLEN
// HILFSFUNKTION: MAGNETE FÜR EINEN BODY-TEIL ERSTELLEN
function createMagnetsForBodyPart(bodyPart, magnetsArray) {
  if (!bodyPart || !bodyPart.position) return;
  
  // Body-Dimensionen ermitteln
  let bounds = Matter.Bounds.create(bodyPart.vertices || [bodyPart.position]);
  let width = bounds.max.x - bounds.min.x;
  let height = bounds.max.y - bounds.min.y;
  let area = width * height;
  
  // Anzahl der Magnete basierend auf der Größe des Body-Teils
  let magnetCount = Math.max(2, Math.floor(area / 40)); // Ein Magnet pro 40 Pixel²
  magnetCount = Math.min(magnetCount, 8); // Maximum 8 Magnete pro Body-Teil
  
  for (let i = 0; i < magnetCount; i++) {
    // Magnete gleichmäßig über das Body-Teil verteilen
    let gridX = i % Math.ceil(Math.sqrt(magnetCount));
    let gridY = Math.floor(i / Math.ceil(Math.sqrt(magnetCount)));
    let totalCols = Math.ceil(Math.sqrt(magnetCount));
    let totalRows = Math.ceil(magnetCount / totalCols);
    
    // Position im Raster berechnen
    let offsetX = (gridX / Math.max(1, totalCols - 1) - 0.5) * width * 0.7;
    let offsetY = (gridY / Math.max(1, totalRows - 1) - 0.5) * height * 0.7;
    
    let magnetX = bodyPart.position.x + offsetX;
    let magnetY = bodyPart.position.y + offsetY;
    
    // Magnet-Radius proportional zur Body-Teil-Größe
    let magnetRadius = Math.max(1, Math.min(3, Math.sqrt(area) / 12));
    
    let digitMagnet = new Magnet(
      world,
      { 
        x: magnetX, 
        y: magnetY, 
        r: magnetRadius,
        color: 'transparent',
        attraction: 3e-8, // Stärkere Anziehung: 1e-8 → 3e-8 (3x stärker)
        repulsion: 2e-8   // Schwächere Abstoßung: 4e-8 → 2e-8 (2x schwächer)
      },
      { isStatic: true }
    );
    
    digitMagnet.mode = 'attract';
    digitMagnet.addAttracted(boxes.body.bodies);
    digitMagnet.draw = function() {}; // Unsichtbar
    
    magnetsArray.push(digitMagnet);
  }
}

function createMagnetFromBody(body, offsetX, offsetY) {
  if (!body || !body.position) return null;
  
  // Position relativ zur Ziffer berechnen
  let magnetX = body.position.x;
  let magnetY = body.position.y;
  
  // Body-Eigenschaften für Magnet-Größe verwenden
  let bounds = Matter.Bounds.create(body.vertices || [body.position]);
  let width = bounds.max.x - bounds.min.x;
  let height = bounds.max.y - bounds.min.y;
  let radius = Math.sqrt(width * height) / 4; // Radius basierend auf Body-Größe
  
  return {
    position: { x: magnetX, y: magnetY },
    area: width * height,
    radius: Math.max(2, Math.min(8, radius)) // Radius zwischen 2 und 8 begrenzen
  };
}

// STÄRKERER ZENTRAL-IMPULS-EFFEKT
function triggerWeakCenterPulse() {
  const centerX = width / 2;
  const centerY = height / 2;
  const maxDistance = Math.sqrt(width * width + height * height) / 2; // Maximale Entfernung zur Ecke
  const pulseForce = 0.05; // Nochmals verstärkt: 0.025 → 0.05 (doppelt so stark)
  
  // Alle Objekte in der boxes-Sammlung durchgehen
  for (let body of boxes.body.bodies) {
    // Entfernung zur Mitte berechnen
    let dx = body.position.x - centerX;
    let dy = body.position.y - centerY;
    let distance = Math.sqrt(dx * dx + dy * dy);
    
    // Stärkere Kraft basierend auf Entfernung berechnen
    let forceMultiplier = Math.max(0.3, 1 - (distance / maxDistance)); // Noch stärkeres Minimum: 0.1 → 0.3
    
    // Normalisierte Richtung
    if (distance > 0) { // Vermeiden von Division durch Null
      let normalizedX = dx / distance;
      let normalizedY = dy / distance;
      
      // Stärkere Kraft anwenden (radial nach außen)
      let forceX = normalizedX * pulseForce * forceMultiplier;
      let forceY = normalizedY * pulseForce * forceMultiplier;
      
      // Kraft auf den Körper anwenden
      Matter.Body.applyForce(body, body.position, { x: forceX, y: forceY });
    }
  }
}



