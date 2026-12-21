export class ThermopileMachine {
  constructor(id, x, y) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.width = 36;
    this.height = 44;

    // 'idle' | 'aligning' | 'active'
    this.state = 'idle';
    this.needle = 0.5;
    this.needleDir = 1;
    this.feedbackText = '';
    this.feedbackColor = '#ffb347';
    this.feedbackTimer = 0;
    this.streamPhase = Math.random() * Math.PI * 2;
  }

  isPlayerNear(player) {
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;
    const mx = this.x + this.width / 2;
    const my = this.y + this.height / 2;
    return Math.abs(px - mx) < 46 && Math.abs(py - my) < 52;
  }

  interact(sfx) {
    if (this.state === 'idle') {
      this.state = 'aligning';
      this.needle = 0.15;
      this.needleDir = 1;
      sfx.playInteract();
      return { aligned: false, started: true };
    }

    if (this.state === 'aligning') {
      const inSweetSpot = this.needle >= 0.38 && this.needle <= 0.62;
      if (inSweetSpot) {
        this.state = 'active';
        this.feedbackText = 'ALIGNED +ΔT!';
        this.feedbackColor = '#7ef9ff';
        this.feedbackTimer = 1.6;
        sfx.playSuccess();
        return { aligned: true, started: false };
      }

      this.state = 'idle';
      this.feedbackText = 'MISALIGNED!';
      this.feedbackColor = '#ff6b6b';
      this.feedbackTimer = 1.4;
      sfx.playFail();
      return { aligned: false, started: false };
    }

    // Already active: pulse feedback
    this.feedbackText = 'ONLINE';
    this.feedbackColor = '#ffb347';
    this.feedbackTimer = 1.0;
    sfx.playInteract();
    return { aligned: false, started: false };
  }

  update(dt) {
    this.streamPhase += dt * 4.5;
    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
    }

    if (this.state === 'aligning') {
      this.needle += this.needleDir * dt * 1.35;
      if (this.needle >= 1) {
        this.needle = 1;
        this.needleDir = -1;
      } else if (this.needle <= 0) {
        this.needle = 0;
        this.needleDir = 1;
      }
    }
  }

  render(ctx, camera, player) {
    const rx = Math.round(this.x - camera.getRenderX());
    const ry = Math.round(this.y - camera.getRenderY());

    // Base chassis
    ctx.fillStyle = '#203547';
    ctx.fillRect(rx, ry, this.width, this.height);
    ctx.fillStyle = '#385873';
    ctx.fillRect(rx + 3, ry + 3, this.width - 6, this.height - 6);

    // Hot ember side (left, orange) & Cold glacier side (right, blue)
    ctx.fillStyle = '#ff8c38';
    ctx.fillRect(rx + 5, ry + 10, 8, 24);
    ctx.fillStyle = '#4fd1ff';
    ctx.fillRect(rx + 23, ry + 10, 8, 24);

    // Central thermopile core
    const active = this.state === 'active';
    ctx.fillStyle = active ? '#ffe082' : '#122230';
    ctx.fillRect(rx + 15, ry + 12, 6, 20);

    // Glowing orange & blue energy streams when active
    if (active) {
      for (let i = 0; i < 4; i++) {
        const offset = Math.round(Math.sin(this.streamPhase + i * 1.4) * 3);
        ctx.fillStyle = 'rgba(255, 160, 64, 0.9)';
        ctx.fillRect(rx - 4 + i * 4, ry + 18 + offset, 3, 3);
        ctx.fillStyle = 'rgba(92, 225, 255, 0.9)';
        ctx.fillRect(rx + this.width + 1 - i * 4, ry + 18 - offset, 3, 3);
      }
    }

    // Alignment mini-gauge above machine
    if (this.state === 'aligning') {
      const gx = rx - 22;
      const gy = ry - 26;
      const gw = 80;
      ctx.fillStyle = 'rgba(7, 19, 31, 0.92)';
      ctx.fillRect(gx, gy, gw, 16);
      ctx.strokeStyle = '#7ec8e3';
      ctx.strokeRect(gx, gy, gw, 16);

      // Cold (blue) -> Optimal (green/white) -> Hot (orange)
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(gx + 4, gy + 5, 26, 6);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(gx + 30, gy + 4, 20, 8);
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(gx + 50, gy + 5, 26, 6);

      const nx = gx + 4 + Math.round(this.needle * (gw - 10));
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(nx, gy + 2, 3, 12);
    } else if (this.isPlayerNear(player)) {
      ctx.fillStyle = 'rgba(7, 19, 31, 0.88)';
      ctx.fillRect(rx - 28, ry - 22, 92, 16);
      ctx.strokeStyle = '#7ec8e3';
      ctx.strokeRect(rx - 28, ry - 22, 92, 16);
      ctx.fillStyle = '#ffb347';
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(active ? '[E] ONLINE' : '[E] ALIGN ΔT', rx + this.width / 2, ry - 11);
    }

    // Floating feedback text
    if (this.feedbackTimer > 0) {
      ctx.fillStyle = this.feedbackColor;
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(this.feedbackText, rx + this.width / 2, ry - 32);
    }
  }
}
