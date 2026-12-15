class DigitBody {
  constructor(world, opts) {
    // opts: {x, y, w, h, digit, svgImg}
    this.digit = opts.digit;
    this.x = opts.x;
    this.y = opts.y;
    this.w = opts.w;
    this.h = opts.h;
    this.img = opts.svgImg;
    this.body = Matter.Bodies.rectangle(this.x, this.y, this.w, this.h, {
      restitution: 0.5,
      friction: 0.05,
      render: { visible: false }
    });
    Matter.World.add(world, this.body);

    this.particles = [];
  }

  draw() {
    // Position und Winkel aus Physik holen
    let pos = this.body.position;
    let angle = this.body.angle;
    push();
    translate(pos.x, pos.y);
    rotate(angle);
    imageMode(CENTER);
    image(this.img, 0, 0, this.w, this.h);
    pop();

    // Partikeleffekt
    this.particles = this.particles.filter(p => p.lifetime > 0);
    for (let p of this.particles) {
      push();
      fill(255, 200, 0, p.lifetime * 4);
      noStroke();
      ellipse(p.x, p.y, p.r, p.r);
      pop();
      p.x += p.vx;
      p.y += p.vy;
      p.lifetime--;
    }
  }

  burstParticle() {
    for (let i = 0; i < 7; i++) {
      this.particles.push({
        x: 0,
        y: 0,
        vx: random(-2, 2),
        vy: random(-2, 2),
        r: random(2, 5),
        lifetime: 32,
      });
    }
  }
}