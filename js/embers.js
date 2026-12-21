export const EMBER_TIERS = {
  minor: { label: 'MINOR EMBER', energy: 15, color: '#fb923c', core: '#fed7aa' },
  standard: { label: 'STANDARD EMBER', energy: 25, color: '#f97316', core: '#fde047' },
  intense: { label: 'INTENSE EMBER', energy: 40, color: '#ea580c', core: '#ffffff' },
};

export class EmberSource {
  constructor(x, y, tier = 'standard') {
    this.x = x;
    this.y = y;
    this.width = 40;
    this.height = 10;
    this.tier = tier;
    this.config = EMBER_TIERS[tier] || EMBER_TIERS.standard;
    this.harvested = false;
    this.time = Math.random() * Math.PI * 2;
    this.particles = Array.from({ length: 6 }, (_, i) => ({
      x: (i * 7) % 36,
      y: Math.random() * 18,
      speed: 14 + Math.random() * 18,
      alpha: 0.5 + Math.random() * 0.5,
    }));
  }

  update(dt) {
    this.time += dt;
    for (const p of this.particles) {
      p.y += p.speed * dt;
      if (p.y > 22) {
        p.y = 0;
        p.x = Math.random() * 36;
      }
    }
  }

  render(ctx, camera) {
    const rx = Math.round(this.x - camera.getRenderX());
    const ry = Math.round(this.y - camera.getRenderY());

    // Base ember bed
    ctx.fillStyle = '#3b2316';
    ctx.fillRect(rx, ry, this.width, this.height);

    const pulse = 0.65 + 0.35 * Math.sin(this.time * 5);
    ctx.fillStyle = this.config.color;
    ctx.globalAlpha = this.harvested ? 0.45 : pulse;
    ctx.fillRect(rx + 4, ry + 2, this.width - 8, 6);
    ctx.fillStyle = this.config.core;
    ctx.fillRect(rx + 10, ry + 3, this.width - 20, 3);
    ctx.globalAlpha = 1;

    // Animated rising heat particles
    for (const p of this.particles) {
      const py = ry - Math.round(p.y);
      ctx.fillStyle = this.config.core;
      ctx.globalAlpha = (1 - p.y / 22) * (this.harvested ? 0.35 : 0.85);
      ctx.fillRect(rx + 2 + Math.round(p.x), py, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
}
