export class SnowParticleSystem {
  constructor(count, viewWidth, viewHeight) {
    this.viewWidth = viewWidth;
    this.viewHeight = viewHeight;
    this.particles = Array.from({ length: count }, () => this.createParticle(true));
  }

  createParticle(randomY = false) {
    const layer = Math.random();
    return {
      x: Math.random() * this.viewWidth,
      y: randomY ? Math.random() * this.viewHeight : -6,
      size: layer > 0.72 ? 3 : layer > 0.35 ? 2 : 1,
      speedY: 22 + layer * 42,
      driftX: -14 - layer * 18,
      alpha: 0.35 + layer * 0.5,
      wobblePhase: Math.random() * Math.PI * 2,
    };
  }

  setStorm(active) {
    this.storm = active;
  }

  update(dt, time) {
    const mult = this.storm ? 2.1 : 1;
    for (const p of this.particles) {
      p.y += p.speedY * mult * dt;
      p.x += (p.driftX * (this.storm ? 2.6 : 1) + Math.sin(time * 1.5 + p.wobblePhase) * 8) * dt;

      if (p.y > this.viewHeight + 6) {
        p.y = -4;
        p.x = Math.random() * this.viewWidth;
      }
      if (p.x < -6) {
        p.x = this.viewWidth + 4;
      }
    }
  }

  render(ctx) {
    for (const p of this.particles) {
      ctx.fillStyle = `rgba(228, 247, 255, ${p.alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
  }
}
