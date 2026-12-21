export class Player {
  constructor(spawnX, spawnY) {
    this.spawnX = spawnX;
    this.spawnY = spawnY;
    this.width = 20;
    this.height = 30;
    this.reset();
  }

  reset() {
    this.x = this.spawnX;
    this.y = this.spawnY;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.onGround = false;
    this.wasOnGround = false;
    this.groundSurface = 'snow';
    this.standingPlatform = null;

    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.lowBatWarningTimer = 0;
    this.landTimer = 0;
    this.interactTimer = 0;
    this.animTimer = 0;
    this.dashTrail = [];
  }

  respawn() {
    this.x = this.spawnX;
    this.y = this.spawnY;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.dashTimer = 0;
  }

  setCheckpoint(x, y) {
    this.spawnX = x;
    this.spawnY = y;
  }

  update(input, dt) {
    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (moveDir !== 0 && this.dashTimer <= 0) {
      this.facing = moveDir;
    }

    // Landing detection for squash animation
    if (this.onGround && !this.wasOnGround) {
      this.landTimer = 0.14;
    }
    this.wasOnGround = this.onGround;
    this.landTimer = Math.max(0, this.landTimer - dt);
    this.interactTimer = Math.max(0, this.interactTimer - dt);

    // Dash cooldown & activation
    this.didDash = false;
    this.lowBatRejected = false;
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.lowBatWarningTimer = Math.max(0, this.lowBatWarningTimer - dt);

    if (input.dashPressed && this.dashCooldown <= 0 && this.dashTimer <= 0) {
      if (input.canDash === false) {
        this.lowBatWarningTimer = 0.85;
        this.lowBatRejected = true;
      } else {
        this.dashTimer = 0.16;
        this.dashCooldown = 0.55;
        this.vx = this.facing * 520;
        this.vy = 0;
        this.didDash = true;
      }
    }

    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      this.vx = this.facing * 520;
      this.vy = 0;
      this.dashTrail.push({ x: this.x, y: this.y, life: 0.22 });
      // Smoothly transition back to normal max speed as dash ends
      if (this.dashTimer === 0) {
        this.vx = this.facing * 260;
      }
    } else {
      const maxSpeed = 220;
      const accel = this.groundSurface === 'ice' ? 720 : 1550;
      const friction = this.groundSurface === 'ice' ? 260 : 1650;

      if (moveDir !== 0) {
        const targetVx = moveDir * maxSpeed;
        if (this.vx < targetVx) {
          this.vx = Math.min(targetVx, this.vx + accel * dt);
        } else if (this.vx > targetVx) {
          this.vx = Math.max(targetVx, this.vx - accel * dt);
        }
      } else if (this.vx > 0) {
        this.vx = Math.max(0, this.vx - friction * dt);
      } else if (this.vx < 0) {
        this.vx = Math.min(0, this.vx + friction * dt);
      }
    }

    // Coyote time & jump buffer
    if (this.onGround) {
      this.coyoteTimer = 0.11;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (input.jumpPressed) {
      this.jumpBufferTimer = 0.12;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = -480;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.dashTimer = 0;
    }

    // Update dash afterimages
    for (let i = this.dashTrail.length - 1; i >= 0; i--) {
      this.dashTrail[i].life -= dt;
      if (this.dashTrail[i].life <= 0) {
        this.dashTrail.splice(i, 1);
      }
    }

    this.animTimer += dt * (Math.abs(this.vx) > 20 ? 11 : 3.2);
  }

  triggerInteract() {
    this.interactTimer = 0.28;
  }

  getAnimState() {
    if (this.dashTimer > 0) return 'dash';
    if (!this.onGround) return this.vy < 0 ? 'jump' : 'fall';
    if (this.landTimer > 0) return 'land';
    if (Math.abs(this.vx) > 20) return 'walk';
    return 'idle';
  }

  render(ctx, camera) {
    const camX = camera.getRenderX();
    const camY = camera.getRenderY();

    // Blue speed trails
    for (const ghost of this.dashTrail) {
      const gx = Math.round(ghost.x - camX);
      const gy = Math.round(ghost.y - camY);
      const ratio = ghost.life / 0.22;
      ctx.fillStyle = `rgba(56, 189, 248, ${(ratio * 0.55).toFixed(2)})`;
      ctx.fillRect(gx + 2, gy + 4, 16, 24);
      ctx.fillStyle = `rgba(186, 230, 253, ${(ratio * 0.8).toFixed(2)})`;
      ctx.fillRect(gx - this.facing * 6, gy + 10, 10, 2);
      ctx.fillRect(gx - this.facing * 10, gy + 18, 12, 2);
    }

    const rx = Math.round(this.x - camX);
    const ry = Math.round(this.y - camY);
    const anim = this.getAnimState();

    let bob = 0;
    let squashY = 0;
    if (anim === 'walk') bob = Math.round(Math.sin(this.animTimer * 1.4));
    else if (anim === 'idle') bob = Math.sin(this.animTimer) > 0.4 ? 1 : 0;
    else if (anim === 'land') squashY = 2;
    else if (anim === 'jump') squashY = -1;

    // Boots / legs
    ctx.fillStyle = '#192a38';
    if (anim === 'jump') {
      ctx.fillRect(rx + 3, ry + 22, 5, 6);
      ctx.fillRect(rx + 12, ry + 20, 5, 6);
    } else if (anim === 'fall') {
      ctx.fillRect(rx + 3, ry + 23, 5, 7);
      ctx.fillRect(rx + 12, ry + 23, 5, 7);
    } else if (anim === 'walk') {
      const stride = Math.round(Math.sin(this.animTimer * 1.4) * 3);
      ctx.fillRect(rx + 4 + stride, ry + 24, 5, 6);
      ctx.fillRect(rx + 11 - stride, ry + 24, 5, 6);
    } else {
      ctx.fillRect(rx + 4, ry + 24, 5, 6);
      ctx.fillRect(rx + 11, ry + 24, 5, 6);
    }

    // Arctic parka torso
    ctx.fillStyle = this.interactTimer > 0 ? '#ffb347' : '#d96b27';
    ctx.fillRect(rx + 2, ry + 10 + bob + squashY, 16, 15 - squashY);
    ctx.fillStyle = '#f29f4b';
    ctx.fillRect(rx + 4, ry + 12 + bob + squashY, 12, 5);

    // Scarf (flutters during dash/fall)
    ctx.fillStyle = '#7bd0f0';
    ctx.fillRect(rx + 3, ry + 9 + bob + squashY, 14, 3);
    if (anim === 'dash' || anim === 'fall') {
      const tailX = this.facing > 0 ? rx - 3 : rx + 17;
      ctx.fillRect(tailX, ry + 9 + bob, 6, 3);
    }

    // Hood & visor
    ctx.fillStyle = '#e6f5ff';
    ctx.fillRect(rx + 3, ry + 1 + bob + squashY, 14, 9);
    ctx.fillStyle = '#102536';
    const visorX = this.facing > 0 ? rx + 8 : rx + 4;
    ctx.fillRect(visorX, ry + 3 + bob + squashY, 8, 5);
    ctx.fillStyle = anim === 'dash' ? '#ffffff' : '#67e8f9';
    ctx.fillRect(visorX + (this.facing > 0 ? 2 : 1), ry + 4 + bob + squashY, 5, 2);

    if (this.lowBatWarningTimer > 0) {
      ctx.fillStyle = '#ff6b6b';
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LOW BAT B!', rx + this.width / 2, ry - 8);
    }
  }
}
