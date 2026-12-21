export class FjordWorld {
  constructor() {
    this.width = 2400;
    this.height = 680;
    this.waterLevel = 572;
    this.time = 0;

    this.loadLevel(1);
  }

  loadLevel(level) {
    this.level = level;
    this.doorOpen = false;
    this.door2Open = false;
    this.door3Open = false;
    this.doorTimer = 0;
    this.door2Timer = 0;
    this.door3Timer = 0;
    this.switches = [];
    if (level >= 5) {
      this.staticPlatforms = [
        { x: 0, y: 500, width: 340, height: 180, type: 'snow', surface: 'snow' },
        // Narrow suspended glacier pathways
        { x: 430, y: 485, width: 80, height: 16, type: 'ice', surface: 'ice' },
        { x: 590, y: 455, width: 85, height: 16, type: 'ice', surface: 'ice' },
        { x: 760, y: 480, width: 80, height: 16, type: 'ice', surface: 'ice' },
        { x: 960, y: 486, width: 240, height: 194, type: 'snow', surface: 'snow' },
        { x: 1300, y: 440, width: 260, height: 22, type: 'ice', surface: 'ice' },
        { x: 1620, y: 492, width: 250, height: 188, type: 'snow', surface: 'snow' },
        { x: 2040, y: 468, width: 360, height: 212, type: 'snow', surface: 'snow' },
      ];
      this.auxDoor = { x: 1160, y: 386, width: 22, height: 100, type: 'door', surface: 'snow' };
      this.auxDoor2 = { x: 1530, y: 340, width: 22, height: 100, type: 'door', surface: 'snow' };
      this.auxDoor3 = { x: 2140, y: 368, width: 22, height: 100, type: 'door', surface: 'snow' };
      this.exitZone = { x: 2290, y: 408, width: 44, height: 60 };
      this.switches = [
        { id: 1, x: 1040, y: 454, width: 20, height: 32, doorIndex: 1, duration: 6.5, reqEnergy: 40 },
        { id: 2, x: 1790, y: 460, width: 20, height: 32, doorIndex: 3, duration: 6.0, reqEnergy: 85 },
      ];
    } else if (level >= 4) {
      this.staticPlatforms = [
        { x: 0, y: 500, width: 380, height: 180, type: 'snow', surface: 'snow' },
        // Narrow ice bridges
        { x: 470, y: 490, width: 95, height: 16, type: 'ice', surface: 'ice' },
        { x: 640, y: 470, width: 110, height: 16, type: 'ice', surface: 'ice' },
        { x: 840, y: 490, width: 90, height: 16, type: 'ice', surface: 'ice' },
        { x: 1020, y: 486, width: 200, height: 194, type: 'snow', surface: 'snow' },
        { x: 1320, y: 445, width: 250, height: 22, type: 'ice', surface: 'ice' },
        { x: 1580, y: 492, width: 280, height: 188, type: 'snow', surface: 'snow' },
        { x: 2040, y: 472, width: 360, height: 208, type: 'snow', surface: 'snow' },
      ];
      this.auxDoor = { x: 1160, y: 386, width: 22, height: 100, type: 'door', surface: 'snow' };
      this.auxDoor2 = { x: 1540, y: 345, width: 22, height: 100, type: 'door', surface: 'snow' };
      this.auxDoor3 = { x: 2140, y: 372, width: 22, height: 100, type: 'door', surface: 'snow' };
      this.exitZone = { x: 2290, y: 412, width: 44, height: 60 };
      this.switches = [
        { id: 1, x: 1050, y: 454, width: 20, height: 32, doorIndex: 1, duration: 7.0, reqEnergy: 40 },
        { id: 2, x: 1780, y: 460, width: 20, height: 32, doorIndex: 3, duration: 6.5, reqEnergy: 85 },
      ];
    } else if (level >= 2) {
      this.staticPlatforms = [
        { x: 0, y: 500, width: 420, height: 180, type: 'snow', surface: 'snow' },
        { x: 520, y: 510, width: 190, height: 170, type: 'ice', surface: 'ice' },
        // Wide dash gap between 710 and 960
        { x: 960, y: 486, width: 220, height: 194, type: 'snow', surface: 'snow' },
        { x: 1280, y: 450, width: 200, height: 26, type: 'ice', surface: 'ice' },
        { x: 1580, y: 492, width: 260, height: 188, type: 'snow', surface: 'snow' },
        // Second dash gap to eastern shelf
        { x: 2020, y: 472, width: 380, height: 208, type: 'snow', surface: 'snow' },
      ];
      this.auxDoor = { x: 1120, y: 386, width: 22, height: 100, type: 'door', surface: 'snow' };
      this.auxDoor2 = { x: 2140, y: 372, width: 22, height: 100, type: 'door', surface: 'snow' };
      this.exitZone = { x: 2290, y: 412, width: 44, height: 60 };
      if (level >= 3) {
        this.switches = [
          { id: 1, x: 1010, y: 454, width: 20, height: 32, doorIndex: 1, duration: 7.5, reqEnergy: 40 },
          { id: 2, x: 1740, y: 460, width: 20, height: 32, doorIndex: 2, duration: 6.5, reqEnergy: 75 },
        ];
      }
    } else {
      this.staticPlatforms = [
        { x: 0, y: 500, width: 520, height: 180, type: 'snow', surface: 'snow' },
        { x: 520, y: 524, width: 190, height: 156, type: 'ice', surface: 'ice' },
        { x: 250, y: 420, width: 120, height: 18, type: 'ice', surface: 'ice' },
        { x: 760, y: 486, width: 160, height: 22, type: 'ice', surface: 'ice' },
        { x: 960, y: 492, width: 460, height: 188, type: 'snow', surface: 'snow' },
      ];
      this.auxDoor = { x: 1130, y: 392, width: 22, height: 100, type: 'door', surface: 'snow' };
      this.auxDoor2 = null;
      this.auxDoor3 = null;
      this.exitZone = { x: 1310, y: 432, width: 44, height: 60 };
    }
  }

    this.floes = [
      {
        baseX: 960,
        baseY: 518,
        x: 960,
        y: 518,
        width: 136,
        height: 26,
        rangeX: 70,
        speed: 0.9,
        phase: 0,
        dx: 0,
        type: 'floe',
        surface: 'ice',
      },
      {
        baseX: 1835,
        baseY: 512,
        x: 1835,
        y: 512,
        width: 144,
        height: 26,
        rangeX: 85,
        speed: 0.75,
        phase: 1.8,
        dx: 0,
        type: 'floe',
        surface: 'ice',
      },
    ];

    this.stars = Array.from({ length: 48 }, (_, i) => ({
      x: (i * 197) % 960,
      y: 18 + ((i * 89) % 190),
      size: i % 3 === 0 ? 2 : 1,
      twinkleOffset: i * 0.7,
    }));
  }

  getPlatforms() {
    const list = [...this.staticPlatforms, ...this.floes];
    if (!this.doorOpen) {
      list.push(this.auxDoor);
    }
    if (this.auxDoor2 && !this.door2Open) {
      list.push(this.auxDoor2);
    }
    if (this.auxDoor3 && !this.door3Open) {
      list.push(this.auxDoor3);
    }
    return list;
  }

  update(dt) {
    this.time += dt;
    if (this.doorTimer > 0) {
      this.doorTimer = Math.max(0, this.doorTimer - dt);
      if (this.doorTimer === 0) this.doorOpen = false;
    }
    if (this.door2Timer > 0) {
      this.door2Timer = Math.max(0, this.door2Timer - dt);
      if (this.door2Timer === 0) this.door2Open = false;
    }
    for (const floe of this.floes) {
      const prevX = floe.x;
      floe.x = floe.baseX + Math.sin(this.time * floe.speed + floe.phase) * floe.rangeX;
      floe.y = floe.baseY + Math.sin(this.time * 2.1 + floe.phase) * 2.5;
      floe.dx = floe.x - prevX;
    }
  }

  render(ctx, camera) {
    const camX = camera.getRenderX();
    const camY = camera.getRenderY();
    const viewW = camera.viewWidth;
    const viewH = camera.viewHeight;

    this.drawSky(ctx, viewW, viewH);
    this.drawMountains(ctx, camX, viewW);
    this.drawWaterBack(ctx, camX, camY, viewW, viewH);
    this.drawResearchStation(ctx, camX, camY);
    this.drawCoolingEmbers(ctx, camX, camY);
    this.drawAuxDoorAndExit(ctx, camX, camY);
    this.drawPlatforms(ctx, camX, camY, viewW);
    this.drawWaterFront(ctx, camX, camY, viewW, viewH);
  }

  drawSky(ctx, viewW, viewH) {
    const grad = ctx.createLinearGradient(0, 0, 0, viewH);
    if (this.level >= 5) {
      grad.addColorStop(0, '#02040c');
      grad.addColorStop(0.45, '#0b1833');
      grad.addColorStop(0.8, '#143052');
      grad.addColorStop(1, '#1e466e');
    } else if (this.level >= 4) {
      grad.addColorStop(0, '#050816');
      grad.addColorStop(0.45, '#131b3a');
      grad.addColorStop(0.8, '#233159');
      grad.addColorStop(1, '#2f4b73');
    } else {
      grad.addColorStop(0, '#071423');
      grad.addColorStop(0.45, '#102a43');
      grad.addColorStop(0.8, '#1d4968');
      grad.addColorStop(1, '#2b6684');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);

    // Subtle aurora band
    ctx.fillStyle =
      this.level >= 5
        ? 'rgba(52, 211, 153, 0.14)'
        : this.level >= 4
          ? 'rgba(217, 70, 239, 0.1)'
          : 'rgba(92, 225, 200, 0.08)';
    for (let x = 0; x < viewW; x += 8) {
      const wave = Math.sin(x * 0.014 + this.time * 0.6) * 14;
      ctx.fillRect(x, 62 + wave, 8, this.level >= 5 ? 42 : 28);
    }

    // Crisp pixel stars
    for (const s of this.stars) {
      const alpha = 0.45 + 0.45 * Math.sin(this.time * 1.8 + s.twinkleOffset);
      ctx.fillStyle = `rgba(220, 244, 255, ${alpha.toFixed(2)})`;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
  }

  drawMountains(ctx, camX, viewW) {
    // Far peaks (slow parallax)
    const farOffset = Math.round(camX * 0.18);
    const farPeaks = [
      { x: 40, w: 260, h: 190 },
      { x: 240, w: 320, h: 240 },
      { x: 500, w: 280, h: 205 },
      { x: 740, w: 340, h: 250 },
      { x: 1020, w: 300, h: 215 },
    ];

    for (const p of farPeaks) {
      const px = ((p.x - farOffset) % (viewW + 420)) - 120;
      const baseY = 410;
      ctx.fillStyle = '#18374f';
      ctx.beginPath();
      ctx.moveTo(px, baseY);
      ctx.lineTo(px + p.w * 0.5, baseY - p.h);
      ctx.lineTo(px + p.w, baseY);
      ctx.closePath();
      ctx.fill();

      // Snow cap
      ctx.fillStyle = '#cfeaf7';
      ctx.beginPath();
      ctx.moveTo(px + p.w * 0.5, baseY - p.h);
      ctx.lineTo(px + p.w * 0.34, baseY - p.h * 0.62);
      ctx.lineTo(px + p.w * 0.52, baseY - p.h * 0.68);
      ctx.lineTo(px + p.w * 0.66, baseY - p.h * 0.62);
      ctx.closePath();
      ctx.fill();
    }

    // Midground fjord cliffs
    const midOffset = Math.round(camX * 0.38);
    ctx.fillStyle = '#11293d';
    for (let i = -1; i < 6; i++) {
      const cx = i * 260 - (midOffset % 260);
      ctx.fillRect(cx, 390, 262, 160);
      ctx.fillStyle = '#1a3f5c';
      ctx.fillRect(cx + 24, 360, 140, 30);
      ctx.fillStyle = '#b9dfef';
      ctx.fillRect(cx + 24, 360, 140, 6);
      ctx.fillStyle = '#11293d';
    }
  }

  drawResearchStation(ctx, camX, camY) {
    const sx = 96 - camX;
    const sy = 500 - camY;

    // Support stilts
    ctx.fillStyle = '#3b4d5e';
    ctx.fillRect(sx + 14, sy - 16, 10, 16);
    ctx.fillRect(sx + 156, sy - 16, 10, 16);

    // Main station cabin
    ctx.fillStyle = '#294357';
    ctx.fillRect(sx, sy - 94, 180, 78);
    ctx.fillStyle = '#3b5f78';
    ctx.fillRect(sx + 4, sy - 90, 172, 70);

    // Slanted snow-covered roof
    ctx.fillStyle = '#1c3142';
    ctx.fillRect(sx - 8, sy - 104, 196, 12);
    ctx.fillStyle = '#e5f6ff';
    ctx.fillRect(sx - 8, sy - 108, 196, 6);

    // Warm glowing windows
    ctx.fillStyle = '#ffbe55';
    ctx.fillRect(sx + 22, sy - 74, 32, 22);
    ctx.fillRect(sx + 72, sy - 74, 32, 22);
    ctx.fillStyle = '#ffe599';
    ctx.fillRect(sx + 26, sy - 70, 10, 8);
    ctx.fillRect(sx + 76, sy - 70, 10, 8);

    // Airlock door
    ctx.fillStyle = '#182b3a';
    ctx.fillRect(sx + 126, sy - 76, 32, 60);
    ctx.fillStyle = '#6ec3e0';
    ctx.fillRect(sx + 134, sy - 64, 16, 14);

    // Radio mast + blinking beacon
    ctx.fillStyle = '#87a8bd';
    ctx.fillRect(sx + 154, sy - 156, 4, 48);
    ctx.fillRect(sx + 144, sy - 142, 24, 3);
    const blink = Math.sin(this.time * 4) > 0;
    ctx.fillStyle = blink ? '#ff5e57' : '#6e2522';
    ctx.fillRect(sx + 153, sy - 160, 6, 6);

    // Thermopile Core Tower next to station
    const tx = sx + 206;
    const ty = sy;
    ctx.fillStyle = '#223647';
    ctx.fillRect(tx, ty - 76, 44, 76);
    ctx.fillStyle = '#4f6d82';
    ctx.fillRect(tx + 4, ty - 72, 36, 68);

    const pulse = 0.65 + 0.35 * Math.sin(this.time * 3.2);
    ctx.fillStyle = `rgba(255, 168, 52, ${pulse.toFixed(2)})`;
    ctx.fillRect(tx + 12, ty - 58, 20, 38);
    ctx.fillStyle = '#fff0b3';
    ctx.fillRect(tx + 16, ty - 50, 12, 22);

    // Secondary Eastern Relay Station in Level 4+
    if (this.level >= 4) {
      const rx = 1650 - camX;
      const ry = 492 - camY;
      ctx.fillStyle = '#243b4f';
      ctx.fillRect(rx, ry - 70, 110, 70);
      ctx.fillStyle = '#ffbe55';
      ctx.fillRect(rx + 18, ry - 52, 22, 18);
      ctx.fillRect(rx + 56, ry - 52, 22, 18);
      ctx.fillStyle = '#e5f6ff';
      ctx.fillRect(rx - 4, ry - 76, 118, 6);
    }
  }

  drawCoolingEmbers(ctx, camX, camY) {
    const ex = 542 - camX;
    const ey = 516 - camY;
    ctx.fillStyle = '#3b2316';
    ctx.fillRect(ex, ey, 40, 8);
    const glow = 0.65 + 0.35 * Math.sin(this.time * 5);
    ctx.fillStyle = `rgba(255, 118, 36, ${glow.toFixed(2)})`;
    ctx.fillRect(ex + 4, ey + 2, 10, 4);
    ctx.fillRect(ex + 18, ey + 1, 14, 5);
  }

  drawAuxDoorAndExit(ctx, camX, camY) {
    const dx = this.auxDoor.x - camX;
    const dy = this.auxDoor.y - camY;
    if (!this.doorOpen) {
      ctx.fillStyle = '#2c3e50';
      ctx.fillRect(dx, dy, this.auxDoor.width, this.auxDoor.height);
      ctx.fillStyle = '#e74c3c';
      ctx.fillRect(dx + 6, dy + 40, 10, 16);
    } else {
      ctx.fillStyle = '#2ecc71';
      ctx.fillRect(dx + 6, dy - 14, 10, 12);
      if (this.doorTimer > 0) {
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 10px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${this.doorTimer.toFixed(1)}s`, dx + 11, dy - 20);
      }
    }

    if (this.auxDoor2) {
      const dx2 = this.auxDoor2.x - camX;
      const dy2 = this.auxDoor2.y - camY;
      if (!this.door2Open) {
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(dx2, dy2, this.auxDoor2.width, this.auxDoor2.height);
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(dx2 + 6, dy2 + 40, 10, 16);
      } else {
        ctx.fillStyle = '#2ecc71';
        ctx.fillRect(dx2 + 6, dy2 - 14, 10, 12);
        if (this.door2Timer > 0) {
          ctx.fillStyle = '#fde047';
          ctx.font = 'bold 10px "Courier New", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${this.door2Timer.toFixed(1)}s`, dx2 + 11, dy2 - 20);
        }
      }
    }

    // Switches
    for (const sw of this.switches) {
      const sx = sw.x - camX;
      const sy = sw.y - camY;
      ctx.fillStyle = '#334155';
      ctx.fillRect(sx, sy, sw.width, sw.height);
      const isOpen = sw.doorIndex === 1 ? this.doorOpen : sw.doorIndex === 3 ? this.door3Open : this.door2Open;
      ctx.fillStyle = isOpen ? '#4ade80' : '#fb923c';
      ctx.fillRect(sx + 5, sy + 6, 10, 10);
      ctx.fillStyle = '#e6f5ff';
      ctx.font = 'bold 9px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`[E] SW${sw.id}`, sx + sw.width / 2, sy - 6);
    }

    if (this.auxDoor3) {
      const dx3 = this.auxDoor3.x - camX;
      const dy3 = this.auxDoor3.y - camY;
      // Power cable from SW2 to Door 3
      ctx.fillStyle = this.door3Open ? '#4ade80' : '#334155';
      ctx.fillRect(1790 - camX, 488 - camY, dx3 - (1790 - camX), 3);
      if (!this.door3Open) {
        ctx.fillStyle = '#2c3e50';
        ctx.fillRect(dx3, dy3, this.auxDoor3.width, this.auxDoor3.height);
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(dx3 + 6, dy3 + 40, 10, 16);
      } else {
        ctx.fillStyle = '#2ecc71';
        ctx.fillRect(dx3 + 6, dy3 - 14, 10, 12);
      }
    }

    // Exit beacon
    const ex = this.exitZone.x - camX;
    const ey = this.exitZone.y - camY;
    ctx.fillStyle = '#1b384f';
    ctx.fillRect(ex, ey, this.exitZone.width, this.exitZone.height);
    const pulse = 0.55 + 0.45 * Math.sin(this.time * 4);
    ctx.fillStyle = `rgba(74, 222, 128, ${pulse.toFixed(2)})`;
    ctx.fillRect(ex + 8, ey + 8, this.exitZone.width - 16, this.exitZone.height - 8);
    ctx.fillStyle = '#e6f5ff';
    ctx.font = 'bold 10px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', ex + this.exitZone.width / 2, ey - 6);
  }

  drawPlatforms(ctx, camX, camY, viewW) {
    for (const p of this.getPlatforms()) {
      const px = Math.round(p.x - camX);
      const py = Math.round(p.y - camY);
      if (px + p.width < -20 || px > viewW + 20) continue;

      if (p.type === 'snow') {
        ctx.fillStyle = '#1b384f';
        ctx.fillRect(px, py, p.width, p.height);
        ctx.fillStyle = '#295170';
        ctx.fillRect(px, py + 10, p.width, 14);
        ctx.fillStyle = '#dff5ff';
        ctx.fillRect(px, py, p.width, 10);
      } else if (p.type === 'ice' || p.type === 'floe') {
        ctx.fillStyle = '#3f8fb5';
        ctx.fillRect(px, py, p.width, p.height);
        ctx.fillStyle = '#7bd0f0';
        ctx.fillRect(px, py, p.width, 7);
        ctx.fillStyle = '#d7f6ff';
        ctx.fillRect(px + 2, py, p.width - 4, 3);
      }
    }
  }

  drawWaterBack(ctx, camX, camY, viewW, viewH) {
    const wy = Math.round(this.waterLevel - camY);
    if (wy >= viewH) return;
    ctx.fillStyle = '#0c2b42';
    ctx.fillRect(0, wy, viewW, viewH - wy);
  }

  drawWaterFront(ctx, camX, camY, viewW, viewH) {
    const wy = Math.round(this.waterLevel - camY);
    if (wy >= viewH) return;

    ctx.fillStyle = 'rgba(20, 74, 108, 0.52)';
    ctx.fillRect(0, wy + 4, viewW, viewH - wy);

    // Animated pixel-art surface shimmer
    ctx.fillStyle = 'rgba(170, 232, 255, 0.45)';
    for (let x = 0; x < viewW; x += 24) {
      const shimmerOffset = Math.round(Math.sin(this.time * 2.4 + (x + camX) * 0.04) * 3);
      ctx.fillRect(x, wy + shimmerOffset, 14, 2);
    }
  }
}
