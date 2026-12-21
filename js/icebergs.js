import { aabbOverlap } from './physics.js';

export class CalvingIceberg {
  constructor(config) {
    this.x = config.x;
    this.y = config.y;
    this.width = config.width || 44;
    this.height = config.height || 56;
    this.pattern = config.pattern || 'patrol';
    this.speed = config.speed || 65;

    this.minX = config.minX ?? this.x - 90;
    this.maxX = config.maxX ?? this.x + 90;
    this.minY = config.minY ?? this.y - 60;
    this.maxY = config.maxY ?? this.y + 60;

    this.dirX = 1;
    this.dirY = 1;
    this.time = Math.random() * Math.PI * 2;
    this.targetX = this.x;
    this.targetY = this.y;
    if (this.pattern === 'random') {
      this.pickRandomTarget();
    }
  }

  pickRandomTarget() {
    this.targetX = this.minX + Math.random() * (this.maxX - this.minX);
    this.targetY = this.minY + Math.random() * (this.maxY - this.minY);
  }

  update(dt) {
    this.time += dt;

    if (this.pattern === 'horizontal') {
      this.x += this.speed * dt;
      if (this.x > this.maxX) this.x = this.minX;
    } else if (this.pattern === 'vertical') {
      this.y += this.dirY * this.speed * dt;
      if (this.y >= this.maxY) {
        this.y = this.maxY;
        this.dirY = -1;
      } else if (this.y <= this.minY) {
        this.y = this.minY;
        this.dirY = 1;
      }
    } else if (this.pattern === 'patrol') {
      this.x += this.dirX * this.speed * dt;
      if (this.x >= this.maxX) {
        this.x = this.maxX;
        this.dirX = -1;
      } else if (this.x <= this.minX) {
        this.x = this.minX;
        this.dirX = 1;
      }
    } else if (this.pattern === 'random') {
      const dx = this.targetX - this.x;
      const dy = this.targetY - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 6) {
        this.pickRandomTarget();
      } else {
        this.x += (dx / dist) * this.speed * dt;
        this.y += (dy / dist) * this.speed * dt;
      }
    }
  }

  checkCollision(player) {
    return aabbOverlap(player, this);
  }

  render(ctx, camera) {
    const rx = Math.round(this.x - camera.getRenderX());
    const ry = Math.round(this.y - camera.getRenderY());

    // Jagged calving iceberg body
    ctx.fillStyle = '#5bb7db';
    ctx.fillRect(rx + 4, ry, this.width - 8, this.height);
    ctx.fillRect(rx, ry + 10, this.width, this.height - 16);

    // Highlights & deep ice facets
    ctx.fillStyle = '#dff7ff';
    ctx.fillRect(rx + 6, ry + 2, this.width - 14, 10);
    ctx.fillStyle = '#256c8f';
    ctx.fillRect(rx + 8, ry + 18, this.width - 14, this.height - 22);

    // Warning animation (pulsing hazard border + icon)
    const warnAlpha = 0.45 + 0.55 * Math.abs(Math.sin(this.time * 5.5));
    ctx.strokeStyle = `rgba(255, 94, 87, ${warnAlpha.toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(rx - 1, ry - 1, this.width + 2, this.height + 2);
    ctx.lineWidth = 1;

    ctx.fillStyle = `rgba(255, 190, 85, ${warnAlpha.toFixed(2)})`;
    ctx.font = 'bold 11px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('!', rx + this.width / 2, ry - 6);
  }
}
