import { aabbOverlap } from './physics.js';

export class FallingIceFragment {
  constructor(x, startY = 120, interval = 4.2) {
    this.x = x;
    this.y = startY;
    this.startY = startY;
    this.width = 14;
    this.height = 18;
    this.interval = interval;
    this.timer = Math.random() * interval;
    this.state = 'cooldown'; // 'cooldown' | 'warning' | 'falling'
    this.vy = 0;
  }

  update(dt, waterLevel) {
    this.timer += dt;
    if (this.state === 'cooldown' && this.timer >= this.interval) {
      this.state = 'warning';
      this.timer = 0;
      this.y = this.startY;
      this.vy = 0;
    } else if (this.state === 'warning' && this.timer >= 1.0) {
      this.state = 'falling';
      this.timer = 0;
    } else if (this.state === 'falling') {
      this.vy = Math.min(460, this.vy + 780 * dt);
      this.y += this.vy * dt;
      if (this.y > waterLevel) {
        this.state = 'cooldown';
        this.timer = 0;
      }
    }
  }

  checkCollision(player) {
    return this.state === 'falling' && aabbOverlap(player, this);
  }

  render(ctx, camera) {
    const rx = Math.round(this.x - camera.getRenderX());
    const ry = Math.round(this.y - camera.getRenderY());

    if (this.state === 'warning') {
      const pulse = 0.45 + 0.55 * Math.abs(Math.sin(this.timer * 10));
      ctx.fillStyle = `rgba(255, 94, 87, ${pulse.toFixed(2)})`;
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('▼', rx + this.width / 2, ry + 14);
    } else if (this.state === 'falling') {
      ctx.fillStyle = '#9be7ff';
      ctx.fillRect(rx + 2, ry, this.width - 4, this.height);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(rx + 4, ry + 2, 4, 8);
    }
  }
}

export class UnsafePlatformZone {
  constructor(x, y, width = 76) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = 10;
    this.timer = Math.random() * 4;
    this.phase = 'safe'; // 'safe' | 'warning' | 'unsafe'
  }

  update(dt) {
    this.timer = (this.timer + dt) % 6.0;
    if (this.timer < 3.0) this.phase = 'safe';
    else if (this.timer < 4.5) this.phase = 'warning';
    else this.phase = 'unsafe';
  }

  checkCollision(player) {
    return this.phase === 'unsafe' && aabbOverlap(player, {
      x: this.x,
      y: this.y - 4,
      width: this.width,
      height: 8,
    });
  }

  render(ctx, camera) {
    if (this.phase === 'safe') return;
    const rx = Math.round(this.x - camera.getRenderX());
    const ry = Math.round(this.y - camera.getRenderY());
    ctx.fillStyle = this.phase === 'warning' ? 'rgba(251, 146, 60, 0.75)' : 'rgba(239, 68, 68, 0.85)';
    ctx.fillRect(rx, ry, this.width, 4);
  }
}
