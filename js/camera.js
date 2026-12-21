export class Camera {
  constructor(viewWidth, viewHeight, worldWidth, worldHeight) {
    this.viewWidth = viewWidth;
    this.viewHeight = viewHeight;
    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;
    this.x = 0;
    this.y = 0;
  }

  follow(target, dt) {
    const lookAheadX = target.facing * 36;
    const desiredX = target.x + target.width / 2 + lookAheadX - this.viewWidth / 2;
    const desiredY = target.y + target.height / 2 - this.viewHeight * 0.56;

    const smoothing = 1 - Math.exp(-7.5 * dt);
    this.x += (desiredX - this.x) * smoothing;
    this.y += (desiredY - this.y) * smoothing;

    this.x = Math.max(0, Math.min(this.worldWidth - this.viewWidth, this.x));
    this.y = Math.max(0, Math.min(this.worldHeight - this.viewHeight, this.y));
  }

  getRenderX() {
    return Math.round(this.x);
  }

  getRenderY() {
    return Math.round(this.y);
  }
}
