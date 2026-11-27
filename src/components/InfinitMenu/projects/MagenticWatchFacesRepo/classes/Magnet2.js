/**
Create a magnet. A magnet is a rectangle that attracts or repels other bodies.

@param {world} world - Pass the Matter.js world
@param {object} attributes - Visual properties e.g. position, width, height, and color
@param {object} [options] - Defines the behaviour e.g. mass, bouncyness or whether it can move
@extends Ball (for API compatibility, but now uses a rectangle body)
*/

class Magnet extends Ball {

  constructor(world, attributes, options) {
    // attributes: { x, y, w, h, color, attraction }
    // options: Matter.js body options
    // Instead of Ball's circle, create a Matter rectangle
    const attrs = {
      ...attributes,
      w: attributes.w || attributes.width || 50,
      h: attributes.h || attributes.height || 30,
      x: attributes.x || 0,
      y: attributes.y || 0,
      color: attributes.color || '#f00',
      attraction: attributes.attraction || 0,
    };

    // Create rectangle body
    const rectBody = Matter.Bodies.rectangle(
      attrs.x, attrs.y, attrs.w, attrs.h, options || {}
    );

    // Call Ball constructor with a dummy circle, then override body
    super(world, attrs, options);
    this.body = rectBody; // replace with rectangle
    Matter.World.add(world, this.body);

    this.attributes = attrs;
    this.attracted = [];
    this.isActive = this.attributes.attraction;
  }

  /**
   * Adds a body to the internal attracted array of the magnet.
   * @param {body} obj
   * @memberof Magnet
   */
  addAttracted(obj) {
    if (obj.length) {
      this.attracted = this.attracted.concat(obj);
    } else {
      this.attracted.push(obj);
    }
  }

  /**
   * Update the positions of all attracted bodies of the magnet.
   * @memberof Magnet
   */
  attract() {
    if (this.isActive) {
      this.attracted.forEach(obj => {
        if (obj.body) {
          obj = obj.body;
        }
        let force = {
          x: (this.body.position.x - obj.position.x),
          y: (this.body.position.y - obj.position.y)
        }
        Matter.Body.applyForce(obj, obj.position, Matter.Vector.mult(force, this.attributes.attraction));
      })
    }
  }

  /**
   * Update the positions of all attracted bodies of the magnet, using Newton's law of gravitation.
   * @memberof Magnet
   */
  gravity() {
    if (this.isActive) {
      this.attracted.forEach(obj => {
        if (obj.body) {
          obj = obj.body;
        }
        let bToA = Matter.Vector.sub(obj.position, this.body.position);
        let distanceSq = Matter.Vector.magnitudeSquared(bToA) || 0.0001;
        let normal = Matter.Vector.normalise(bToA);
        let magnitude = -this.attributes.attraction * (this.body.mass * obj.mass / distanceSq);
        let force = Matter.Vector.mult(normal, magnitude);
        Matter.Body.applyForce(obj, obj.position, force);
      })
    }
  }

  /**
   * Draws the rectangle magnet.
   * @memberof Magnet
   */
  draw() {
    push();
    rectMode(CENTER);
    fill(this.attributes.color || '#f00');
    noStroke();
    translate(this.body.position.x, this.body.position.y);
    rotate(this.body.angle);
    rect(0, 0, this.attributes.w, this.attributes.h);
    pop();
  }
}