let magnet;
let boxes; // Stunden
let minuteBalls = []; // Minuten
let secondBalls = [];
let lastSecond = -1;
let lastMinute = -1;
let lastHour = -1;
let secBallParticlesCreated = new WeakSet();
let engine, world, mouse;
let frameImg; // SVG-Rahmen
let particles = [];
let magnetActive = true; // Magnet ist anfangs aktiv

const HOUR_RADIUS = 56;    // 16 * 3.49 = 55.84 (gerundet)
const MINUTE_RADIUS = 35;  // 10 * 3.49 = 34.9 (gerundet)
const SECOND_RADIUS = 17;  // 5 * 3.49 = 17.45 (gerundet)

const BOUNDARY_OFFSET = 70; // 20 * 3.49 = 69.8 (gerundet)

function preload() {
  frameImg = loadImage('Kreisframe.svg');
}





function setup() {
  const canvas = createCanvas(960, 960);

  // create an engine
  engine = Matter.Engine.create();
  world = engine.world;
  world.gravity.y = 0; // positive Werte = nach unten, ggf. anpassen
  
  center = { x: width / 2, y: height / 2 };

  // --- Unsichtbare Wände um den Frame hinzufügen ---
  const wallThickness = 70; // Dicke der Wände (20 * 3.49 = 69.8)
  const walls = [
    // Obere Wand
    Matter.Bodies.rectangle(width / 2, -wallThickness / 2, width, wallThickness, { 
      isStatic: true, 
      render: { visible: false } 
    }),
    // Untere Wand
    Matter.Bodies.rectangle(width / 2, height + wallThickness / 2, width, wallThickness, { 
      isStatic: true, 
      render: { visible: false } 
    }),
    // Linke Wand
    Matter.Bodies.rectangle(-wallThickness / 2, height / 2, wallThickness, height, { 
      isStatic: true, 
      render: { visible: false } 
    }),
    // Rechte Wand
    Matter.Bodies.rectangle(width + wallThickness / 2, height / 2, wallThickness, height, { 
      isStatic: true, 
      render: { visible: false } 
    })
  ];
  
  // Wände zur Welt hinzufügen
  Matter.World.add(world, walls);
  // -----------------------------------------------

// Leeres Array initialisieren
boxes = { body: { bodies: [] } };

// Stundenkreise am Rand erzeugen
let h = hour();
if (h === 0) h = 24; // Mitternacht als 24 Uhr anzeigen
for (let i = 0; i < h; i++) {
  // Zufällige Seite wählen: 0=oben, 1=rechts, 2=unten, 3=links
  let side = floor(random(4));
  let x, y;
  if (side === 0) { // oben
    x = random(HOUR_RADIUS, width - HOUR_RADIUS);
    y = HOUR_RADIUS;
  } else if (side === 1) { // rechts
    x = width - HOUR_RADIUS;
    y = random(HOUR_RADIUS, height - HOUR_RADIUS);
  } else if (side === 2) { // unten
    x = random(HOUR_RADIUS, width - HOUR_RADIUS);
    y = height - HOUR_RADIUS;
  } else { // links
    x = HOUR_RADIUS;
    y = random(HOUR_RADIUS, height - HOUR_RADIUS);
  }
  let ball = Matter.Bodies.circle(x, y, HOUR_RADIUS, { restitution: 0.1 });
  Matter.World.add(world, ball);
  boxes.body.bodies.push(ball);
}







  // Minutenkreise (grau, mittelgroß)
  let m = minute();
  for (let i = 0; i < m; i++) {
    // Zufällige Seite wählen: 0=oben, 1=rechts, 2=unten, 3=links
    let side = floor(random(4));
    let x, y;
    if (side === 0) { // oben
      x = random(MINUTE_RADIUS + BOUNDARY_OFFSET, width - MINUTE_RADIUS - BOUNDARY_OFFSET);
      y = MINUTE_RADIUS + BOUNDARY_OFFSET;
    } else if (side === 1) { // rechts
      x = width - MINUTE_RADIUS - BOUNDARY_OFFSET;
      y = random(MINUTE_RADIUS + BOUNDARY_OFFSET, height - MINUTE_RADIUS - BOUNDARY_OFFSET);
    } else if (side === 2) { // unten
      x = random(MINUTE_RADIUS + BOUNDARY_OFFSET, width - MINUTE_RADIUS - BOUNDARY_OFFSET);
      y = height - MINUTE_RADIUS - BOUNDARY_OFFSET;
    } else { // links
      x = MINUTE_RADIUS + BOUNDARY_OFFSET;
      y = random(MINUTE_RADIUS + BOUNDARY_OFFSET, height - MINUTE_RADIUS - BOUNDARY_OFFSET);
    }
    let ball = Matter.Bodies.circle(x, y, MINUTE_RADIUS, { restitution: 2e-6 });
    Matter.World.add(world, ball);
    minuteBalls.push(ball);
  }

  // Magnet
  magnet = new Magnet(
    world,
    { x: width/2, y: height/2, r: 122, color: 'red', attraction: 2e-6 }, // 35 * 3.49 = 122
    { isStatic: true }
  );
  magnet.addAttracted(boxes.body.bodies);
  magnet.addAttracted(minuteBalls);

  // Mouse
  mouse = new Mouse(engine, canvas, { stroke: 'magenta', strokeWeight: 7 }); // 2 * 3.49 = 6.98



// Nach Magnet und Mouse:
Matter.Events.on(engine, 'collisionStart', function(event) {
  for (let pair of event.pairs) {
    // Prüfe, ob eine der beiden Bodies eine weiße Kugel (Sekundenkreis) ist
    for (let secBall of secondBalls) {
      if ((pair.bodyA === secBall || pair.bodyB === secBall) && !secBallParticlesCreated.has(secBall)) {
        // Partikel an der Kollisionsstelle erzeugen (nur einmal pro Ball)
        let pos = secBall.position;
        for (let i = 0; i < 15; i++) {
          particles.push(new Particle(pos.x, pos.y, [244, 29, 222])); // Magenta Partikel für Sekundenkollisionen (#F41DDE)
        }
        secBallParticlesCreated.add(secBall);
      }
    }
  }
});


  // Engine starten
  Matter.Runner.run(engine);
}

















class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.vx = random(-7, 7); // -2 * 3.49 = -6.98
    this.vy = random(-7, 7); // -2 * 3.49 = -6.98
    this.alpha = 255;
    this.color = color;
    this.size = random(10, 24); // 3-7 * 3.49 = 10.47-24.43
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.alpha -= 10;
  }
  draw() {
    noStroke();
    fill(this.color[0], this.color[1], this.color[2], this.alpha);
    ellipse(this.x, this.y, this.size);
  }
  isDead() {
    return this.alpha <= 0;
  }
}


function draw() {
  background('#EFEFEF'); // Heller Grauton

  let s = second();
  let m = minute();
let h = hour();

  if (magnetActive) {
    engine.world.gravity.x = 0;
    engine.world.gravity.y = 0;
  } else {
    engine.world.gravity.x = 0;
    engine.world.gravity.y = -3.5; // positive Werte = nach unten, -1 * 3.49 = -3.49
  }



  // Impuls bei jedem Wechsel von Sekunde, Minute, Stunde
  
  if (m !== lastMinute) {
    impulseFromMagnet();
    lastMinute = m;
  }
  if (h !== lastHour) {
    impulseFromMagnet();
    lastHour = h;
  }
  engine.gravity.x = (rotationY * 2  - engine.gravity.x) * 0.5;
  engine.gravity.y = (rotationX * 2 - engine.gravity.y) * 0.5;

  // Sekundenkreise zurücksetzen bei neuer Minute + Verpuff-Effekt
if (s === 0 && secondBalls.length > 0) {
  for (let ball of secondBalls) {
    // Verpuff-Effekt: Erzeuge Partikel an der Position jedes Balls
    let pos = ball.position;
    for (let i = 0; i < 25; i++) { // Mehr Partikel für spektakuläre "Explosion"
      particles.push(new Particle(pos.x, pos.y, [244, 29, 222])); // Magenta Partikel für Sekunden (#F41DDE)
    }
    Matter.World.remove(world, ball);
  }
  secondBalls = [];
  // Magnet-Impuls beim Verpuffen der Sekunden
  impulseFromMagnet();
}

 // Minutenkreise zurücksetzen bei neuer Stunde + Verpuff-Effekt
if (m === 0 && minuteBalls.length > 0) {
  for (let ball of minuteBalls) {
    // Verpuff-Effekt: Erzeuge Partikel an der Position jedes Balls
    let pos = ball.position;
    for (let i = 0; i < 18; i++) { // Mehr Partikel für "Explosion"
      particles.push(new Particle(pos.x, pos.y, [64, 64, 64])); // Dunkelgraue Partikel für Minuten
    }
    Matter.World.remove(world, ball);
  }
  minuteBalls = [];
  // Magnet-Impuls beim Verpuffen der Minuten
  impulseFromMagnet();
}
// Stundenkreise aktualisieren (vor dem Zeichnen)
// Stundenkreise hinzufügen, wenn nötig
while (boxes.body.bodies.length < h) {
  let side = floor(random(4));
  let x, y;
  if (side === 0) { // oben
    x = random(HOUR_RADIUS + BOUNDARY_OFFSET, width - HOUR_RADIUS - BOUNDARY_OFFSET);
    y = HOUR_RADIUS + BOUNDARY_OFFSET;
  } else if (side === 1) { // rechts
    x = width - HOUR_RADIUS - BOUNDARY_OFFSET;
    y = random(HOUR_RADIUS + BOUNDARY_OFFSET, height - HOUR_RADIUS - BOUNDARY_OFFSET);
  } else if (side === 2) { // unten
    x = random(HOUR_RADIUS + BOUNDARY_OFFSET, width - HOUR_RADIUS - BOUNDARY_OFFSET);
    y = height - HOUR_RADIUS - BOUNDARY_OFFSET;
  } else { // links
    x = HOUR_RADIUS + BOUNDARY_OFFSET;
    y = random(HOUR_RADIUS + BOUNDARY_OFFSET, height - HOUR_RADIUS - BOUNDARY_OFFSET);
  }
  let ball = Matter.Bodies.circle(x, y, HOUR_RADIUS, { restitution: 0.1 });
  Matter.World.add(world, ball);
  boxes.body.bodies.push(ball);
  magnet.addAttracted([ball]);
}

// Stundenkreise entfernen, wenn nötig
while (boxes.body.bodies.length > h) {
  let ball = boxes.body.bodies.pop();
  Matter.World.remove(world, ball);
}


  // Anzahl der Minutenkreise anpassen
while (minuteBalls.length < m) {
  // Zufällige Seite wählen: 0=oben, 1=rechts, 2=unten, 3=links
  let side = floor(random(4));
  let x, y;
  if (side === 0) { // oben
    x = random(MINUTE_RADIUS + BOUNDARY_OFFSET, width - MINUTE_RADIUS - BOUNDARY_OFFSET);
    y = MINUTE_RADIUS + BOUNDARY_OFFSET;
  } else if (side === 1) { // rechts
    x = width - MINUTE_RADIUS - BOUNDARY_OFFSET;
    y = random(MINUTE_RADIUS + BOUNDARY_OFFSET, height - MINUTE_RADIUS - BOUNDARY_OFFSET);
  } else if (side === 2) { // unten
    x = random(MINUTE_RADIUS + BOUNDARY_OFFSET, width - MINUTE_RADIUS - BOUNDARY_OFFSET);
    y = height - MINUTE_RADIUS - BOUNDARY_OFFSET;
  } else { // links
    x = MINUTE_RADIUS + BOUNDARY_OFFSET;
    y = random(MINUTE_RADIUS + BOUNDARY_OFFSET, height - MINUTE_RADIUS - BOUNDARY_OFFSET);
  }
  let ball = Matter.Bodies.circle(x, y, MINUTE_RADIUS, { restitution: 0.9 });
  Matter.World.add(world, ball);
  minuteBalls.push(ball);
  magnet.addAttracted([ball]);
}

  // Sekundenkreise anpassen
while (secondBalls.length < s) {
  // Zufällige Seite wählen: 0=oben, 1=rechts, 2=unten, 3=links
  let side = floor(random(4));
  let x, y;
  if (side === 0) { // oben
    x = random(SECOND_RADIUS + BOUNDARY_OFFSET, width - SECOND_RADIUS - BOUNDARY_OFFSET);
    y = SECOND_RADIUS + BOUNDARY_OFFSET;
  } else if (side === 1) { // rechts
    x = width - SECOND_RADIUS - BOUNDARY_OFFSET;
    y = random(SECOND_RADIUS + BOUNDARY_OFFSET, height - SECOND_RADIUS - BOUNDARY_OFFSET);
  } else if (side === 2) { // unten
    x = random(SECOND_RADIUS + BOUNDARY_OFFSET, width - SECOND_RADIUS - BOUNDARY_OFFSET);
    y = height - SECOND_RADIUS - BOUNDARY_OFFSET;
  } else { // links
    x = SECOND_RADIUS + BOUNDARY_OFFSET;
    y = random(SECOND_RADIUS + BOUNDARY_OFFSET, height - SECOND_RADIUS - BOUNDARY_OFFSET);
  }
  let ball = Matter.Bodies.circle(x, y, SECOND_RADIUS, { restitution: 0.9 });
  Matter.World.add(world, ball);
  secondBalls.push(ball);
  magnet.addAttracted([ball]);
}
  while (secondBalls.length > s) {
    let ball = secondBalls.pop();
    Matter.World.remove(world, ball);
  }
 if (magnetActive) {
    magnet.attract();
  }

  // Stundenkreise zeichnen (weiß - Kontrast 1, am größten)
  fill('#FFFFFF');
  noStroke();
  for (let body of boxes.body.bodies) {
    let pos = body.position;
    ellipse(pos.x, pos.y, HOUR_RADIUS * 2, HOUR_RADIUS * 2);
  }

  // Minutenkreise zeichnen (schwarz - Kontrast 2, mittelgroß)
  fill('#000000');
  noStroke();
  for (let ball of minuteBalls) {
    let pos = ball.position;
    ellipse(pos.x, pos.y, MINUTE_RADIUS * 2, MINUTE_RADIUS * 2);
  }

  // Sekundenkreise zeichnen (magenta - EINZIGE Akzentfarbe, klein)
  fill('#F41DDE');
  noStroke();
  for (let ball of secondBalls) {
    let pos = ball.position;
    ellipse(pos.x, pos.y, SECOND_RADIUS * 2, SECOND_RADIUS * 2);
  }


// Partikel updaten und zeichnen
for (let i = particles.length - 1; i >= 0; i--) {
  particles[i].update();
  particles[i].draw();
  if (particles[i].isDead()) {
    particles.splice(i, 1);
  }
}


  mouse.draw();


}
// matter.js unterdrückt nach einem Fingertipp den Mausklick, deshalb hier direkt schalten
function touchStarted() {
  mousePressed();
}

function mousePressed() {
  // Prüfe, ob der Klick im Magnet-Kreis war
  let d = dist(mouseX, mouseY, magnet.body.position.x, magnet.body.position.y);
  if (d < magnet.body.circleRadius) {
    magnetActive = !magnetActive;
  }
}

function impulseFromMagnet() {
  const mx = magnet.body.position.x;
  const my = magnet.body.position.y;
  const impulseStrength = 0.014; // Stärke angepasst (0.004 * 3.49 = 0.0140)

  // Alle Bodies (Stunden, Minuten, Sekunden) abstoßen
  let allBalls = [
    ...boxes.body.bodies,
    ...minuteBalls,
    ...secondBalls
  ];

  for (let ball of allBalls) {
    let dx = ball.position.x - mx;
    let dy = ball.position.y - my;
    let dist = Math.sqrt(dx * dx + dy * dy) || 1;
    // Richtung normalisieren
    let nx = dx / dist;
    let ny = dy / dist;
    // Impuls anwenden
    Matter.Body.applyForce(ball, ball.position, {
      x: nx * impulseStrength,
      y: ny * impulseStrength
    });
  }
}