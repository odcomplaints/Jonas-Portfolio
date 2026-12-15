// Matter.js Cloth Netz Integration (schwarzes Netz, schwarze Verbindungskegel, Magenta #F41DDE Ellipsen, feines Netz ohne Diagonalen/Mittelachsen, mittlere Größe, alle Zeiger gleich starke Griffkraft)
// Jeder Zeiger ist IMMER am Netz gegriffen, sofort ab Start, und greift auch exakt bei 12 und 6 Uhr (kein Loslassen, sondern kontinuierliches Greifen und Umsetzen).

let engine, world, cloth, mouseConstraint;

// MITTELWEG: ca. 10% größer als Original (1.1)
const SCALE = 1.1;

const canvas = document.getElementById('clockCanvas');
const ctx = canvas.getContext('2d');
const width = canvas.width;
const height = canvas.height;
const centerX = width / 2;
const centerY = height / 2;

// Skaliere die Radien und Größen
const radii = [287.8 * SCALE, 215.8 * SCALE, 143.9 * SCALE];
const sizes = [14.4 * SCALE, 28.8 * SCALE, 50.4 * SCALE];

function initMatter() {
    var Engine = Matter.Engine,
        Runner = Matter.Runner,
        Body = Matter.Body,
        Composites = Matter.Composites,
        MouseConstraint = Matter.MouseConstraint,
        Mouse = Matter.Mouse,
        Composite = Matter.Composite,
        Bodies = Matter.Bodies;

    engine = Engine.create();
    world = engine.world;
    engine.world.gravity.y = 0;
    engine.world.gravity.x = 0;

    var runner = Runner.create();
    Runner.run(runner, engine);

    cloth = Example_cloth_cloth_border(width, height);

    cloth.bodies.forEach(body => {
        if (body.position.x <= 50 || body.position.x >= width - 50 || 
            body.position.y <= 50 || body.position.y >= height - 50) {
            body.isStatic = true;
            Matter.Body.setInertia(body, Infinity);
            Matter.Body.setVelocity(body, { x: 0, y: 0 });
        }
    });

    const wallThickness = 2;
    const walls = [
        Bodies.rectangle(width / 2, height + wallThickness / 2, width, wallThickness, { isStatic: true }),
        Bodies.rectangle(width / 2, -wallThickness / 2, width, wallThickness, { isStatic: true }),
        Bodies.rectangle(-wallThickness / 2, height / 2, wallThickness, height, { isStatic: true }),
        Bodies.rectangle(width + wallThickness / 2, height / 2, wallThickness, height, { isStatic: true })
    ];

    Composite.add(world, [
        ...cloth.bodies,
        ...walls
    ]);

    cloth.constraints.forEach(constraint => {
        Composite.add(world, constraint);
    });

    // Eigener Greifer: großzügiger Suchradius statt pixelgenauem Treffer
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointerleave', () => { if (!grab) hover = null; });

    Matter.Engine.run(engine);
}

const GRAB_RADIUS = 70;
let grab = null;
let hover = null;
let pointer = { x: -1000, y: -1000 };

function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: (event.clientX - rect.left) * (width / rect.width),
        y: (event.clientY - rect.top) * (height / rect.height)
    };
}

function findNearestBody(p) {
    let best = null;
    let bestDist = GRAB_RADIUS;
    cloth.bodies.forEach(body => {
        if (body.isStatic) return;
        const d = Math.hypot(body.position.x - p.x, body.position.y - p.y);
        if (d < bestDist) {
            bestDist = d;
            best = body;
        }
    });
    return best;
}

function onPointerMove(event) {
    pointer = toCanvas(event);
    if (grab) {
        grab.constraint.pointA.x = pointer.x;
        grab.constraint.pointA.y = pointer.y;
    } else {
        hover = findNearestBody(pointer);
        canvas.style.cursor = hover ? 'grab' : 'default';
    }
}

function onPointerDown(event) {
    pointer = toCanvas(event);
    const body = findNearestBody(pointer);
    if (!body) return;
    canvas.setPointerCapture(event.pointerId);
    const constraint = Matter.Constraint.create({
        pointA: { x: pointer.x, y: pointer.y },
        bodyB: body,
        pointB: { x: 0, y: 0 },
        stiffness: 0.98,
        length: 0,
        render: { visible: false }
    });
    Matter.Composite.add(world, constraint);
    grab = { constraint, body };
    hover = null;
    canvas.style.cursor = 'grabbing';
}

function onPointerUp() {
    if (!grab) return;
    Matter.Composite.remove(world, grab.constraint);
    grab = null;
    hover = findNearestBody(pointer);
    canvas.style.cursor = hover ? 'grab' : 'default';
}

// Feines Netz (96x96 Maschen, ohne Diagonalen und ohne Mittelachsen)
function Example_cloth_cloth_border(canvasWidth, canvasHeight) {
    var Body = Matter.Body,
        Bodies = Matter.Bodies,
        Constraint = Matter.Constraint;

    var group = Body.nextGroup(true);
    var particleOptions = { 
        inertia: Infinity, 
        friction: 0.05,
        frictionAir: 0.005,
        collisionFilter: { group: group }, 
        render: { fillStyle: "#000000" }
    };
    var constraintOptions = { 
        stiffness: 0.12,
        render: { type: 'line', anchors: false, strokeStyle: "#000000" }
    };

    var bodies = [];
    var constraints = [];
    // 96x96 Felder ergibt 97x97 Knoten (also 97 Zeilen, 97 Spalten)
    const rows = 96;
    const cols = 96;
    const xStep = canvasWidth / cols;
    const yStep = canvasHeight / rows;

    // Erzeuge Gitterpunkte
    for (let iy = 0; iy <= rows; iy++) {
        for (let ix = 0; ix <= cols; ix++) {
            const x = ix * xStep;
            const y = iy * yStep;
            const isEdge = (ix === 0 || ix === cols || iy === 0 || iy === rows);
            const particleSize = 1.0; // kleiner machen bei feinem Netz
            const particle = Bodies.circle(x, y, particleSize, particleOptions);
            if (isEdge) {
                particle.isStatic = true;
            }
            bodies.push(particle);
        }
    }

    // Nur direkte Nachbarn (keine Diagonalen, keine Mittelachsen)
    function index(ix, iy) {
        return iy * (cols + 1) + ix;
    }
    for (let iy = 0; iy <= rows; iy++) {
        for (let ix = 0; ix <= cols; ix++) {
            const a = index(ix, iy);
            // Nachbar rechts
            if (ix < cols) {
                const b = index(ix + 1, iy);
                constraints.push(Constraint.create({
                    bodyA: bodies[a],
                    bodyB: bodies[b],
                    stiffness: constraintOptions.stiffness,
                    render: constraintOptions.render
                }));
            }
            // Nachbar unten
            if (iy < rows) {
                const b = index(ix, iy + 1);
                constraints.push(Constraint.create({
                    bodyA: bodies[a],
                    bodyB: bodies[b],
                    stiffness: constraintOptions.stiffness,
                    render: constraintOptions.render
                }));
            }
        }
    }

    return {
        bodies: bodies,
        constraints: constraints,
        label: 'Background Cloth Net'
    };
}

// Magnetische Zeiger-Effekte: Jeder Zeiger greift IMMER das Netz (ab Frame 1), und "springt" beim Überqueren von 12/6 Uhr sofort zum neuen Netzpunkt.
let clockConstraints = [null, null, null];
let grippedBodies = [null, null, null];
let lastAngles = [null, null, null];
const HAND_GRIP_STIFFNESS = 0.8;

// Hilfsfunktion: prüfe, ob ein Zeiger einen Zielwinkel gerade überschritten hat
function crossedTargetAngle(lastA, currentA, targetA, tolerance = 0.07) {
    function normalize(a) { return ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); }
    lastA = normalize(lastA);
    currentA = normalize(currentA);
    targetA = normalize(targetA);
    // Bereich um Zielwinkel
    const before = normalize(targetA - tolerance);
    const after = normalize(targetA + tolerance);
    if (before < after) {
        return (lastA < before && currentA >= before && currentA <= after) ||
               (lastA < after && currentA >= after);
    } else {
        // Bereich geht über 0 hinaus
        return (lastA > before || lastA < after) && (currentA >= before || currentA <= after);
    }
}

function applyClockMagnetism() {
    if (!cloth || !cloth.bodies) return;
    const [secA, minA, hrsA] = getTimeAngles();
    const currentAngles = [secA, minA, hrsA];
    const clockPositions = [
        [centerX + radii[0] * Math.cos(secA), centerY + radii[0] * Math.sin(secA)],
        [centerX + radii[1] * Math.cos(minA), centerY + radii[1] * Math.sin(minA)],
        [centerX + radii[2] * Math.cos(hrsA), centerY + radii[2] * Math.sin(hrsA)]
    ];

    const gripPoints = [-Math.PI/2, Math.PI/2]; // 12 Uhr, 6 Uhr

    for (let i = 0; i < 3; ++i) {
        let needsRegrip = false;

        // Prüfe beide Zielwinkel: Wenn überschritten, sofort neuen Netzpunkt greifen
        for (const angle of gripPoints) {
            if (lastAngles[i] !== null && crossedTargetAngle(lastAngles[i], currentAngles[i], angle)) {
                needsRegrip = true;
            }
        }

        // Greife immer am Start, oder wenn ein Sprung (12/6 Uhr) nötig ist
        if (!grippedBodies[i] || needsRegrip) {
            if (clockConstraints[i]) {
                Matter.Composite.remove(world, clockConstraints[i]);
                clockConstraints[i] = null;
                grippedBodies[i] = null;
            }
            const [clockX, clockY] = clockPositions[i];
            let closestBody = null;
            let closestDistance = Infinity;
            cloth.bodies.forEach(body => {
                if (body.isStatic) return;
                const dx = clockX - body.position.x;
                const dy = clockY - body.position.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < closestDistance && distance < 100) {
                    closestDistance = distance;
                    closestBody = body;
                }
            });
            if (closestBody) {
                const constraint = Matter.Constraint.create({
                    pointA: { x: clockX, y: clockY },
                    bodyB: closestBody,
                    stiffness: HAND_GRIP_STIFFNESS,
                    length: 0,
                    render: { visible: false }
                });
                Matter.Composite.add(world, constraint);
                clockConstraints[i] = constraint;
                grippedBodies[i] = closestBody;
            }
        } else {
            // Greifpunkt bleibt verbunden, Position aktualisieren
            const [clockX, clockY] = clockPositions[i];
            if (clockConstraints[i]) {
                clockConstraints[i].pointA.x = clockX;
                clockConstraints[i].pointA.y = clockY;
            }
        }
        lastAngles[i] = currentAngles[i];
    }
}

function getTimeAngles() {
  const now = new Date();
  const sec = now.getSeconds();
  const min = now.getMinutes();
  const hrs = now.getHours() % 12;
  const offset = -Math.PI / 2;
  const secAngle = (sec / 60 + now.getMilliseconds() / 60000) * 2 * Math.PI + offset;
  const minAngle = (min / 60 + sec / 3600 + now.getMilliseconds() / 3600000) * 2 * Math.PI + offset;
  const hrsAngle = (hrs / 12 + min / 720 + sec / 43200) * 2 * Math.PI + offset;
  return [secAngle, minAngle, hrsAngle];
}

function draw() {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#FCFCFC';
  ctx.fillRect(0, 0, width, height);

  applyClockMagnetism();

  // Cloth-Netz zeichnen (schwarz, feiner Stil)
  if (cloth && cloth.bodies) {
    if (cloth.constraints) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1.0;
      cloth.constraints.forEach(constraint => {
        if (constraint.bodyA && constraint.bodyB) {
          ctx.beginPath();
          ctx.moveTo(constraint.bodyA.position.x, constraint.bodyA.position.y);
          ctx.lineTo(constraint.bodyB.position.x, constraint.bodyB.position.y);
          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 0.3; // Strichstärke fein!
          ctx.stroke();
        }
      });
      ctx.globalAlpha = 1.0;
    }
  }

  const [secA, minA, hrsA] = getTimeAngles();

  const positions = [
    [centerX + radii[0] * Math.cos(secA), centerY + radii[0] * Math.sin(secA)],
    [centerX + radii[1] * Math.cos(minA), centerY + radii[1] * Math.sin(minA)],
    [centerX + radii[2] * Math.cos(hrsA), centerY + radii[2] * Math.sin(hrsA)],
  ];

  const connections = [
    [0, 1],
    [1, 2],
    [2, 0],
  ];

  // Verbindungskegel: komplett schwarz und voll deckend
  connections.forEach(([i1, i2]) => {
    const [x1, y1] = positions[i1];
    const [x2, y2] = positions[i2];

    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.hypot(dx, dy);
    const orthoX = -dy / length;
    const orthoY = dx / length;

    const r1 = sizes[i1];
    const r2 = sizes[i2];

    const base1X = x1;
    const base1Y = y1;
    const base2X = x2;
    const base2Y = y2;

    const p1 = [base1X + orthoX * r1, base1Y + orthoY * r1];
    const p2 = [base2X + orthoX * r2, base2Y + orthoY * r2];
    const p3 = [base2X - orthoX * r2, base2Y - orthoY * r2];
    const p4 = [base1X - orthoX * r1, base1Y - orthoY * r1];

    // Schwarzer Kegel (voll deckend)
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1.0;
    ctx.beginPath();
    ctx.moveTo(...p1);
    ctx.lineTo(...p2);
    ctx.lineTo(...p3);
    ctx.lineTo(...p4);
    ctx.closePath();
    ctx.fillStyle = '#000000';
    ctx.fill();
  });

  // Uhrpunkte (Magenta #F41DDE)
  ['#F41DDE', '#F41DDE', '#F41DDE'].forEach((color, i) => {
    ctx.beginPath();
    ctx.arc(positions[i][0], positions[i][1], sizes[i], 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  });

  requestAnimationFrame(draw);
}

initMatter();
draw();