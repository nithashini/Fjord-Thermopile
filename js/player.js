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
    this.groundSurface = 'snow';
    this.standingPlatform = null;
    this.coyoteTimer = 0;
    this.animTimer = 0;
  }

  respawn() {
    this.reset();
  }

  update(input, dt) {
    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (moveDir !== 0) {
      this.facing = moveDir;
    }

    const maxSpeed = 215;
    const accel = this.groundSurface === 'ice' ? 680 : 1450;
    const friction = this.groundSurface === 'ice' ? 280 : 1600;

    if (moveDir !== 0) {
      const targetVx = moveDir * maxSpeed;
      if (this.vx < targetVx) {
        this.vx = Math.min(targetVx, this.vx + accel * dt);
      } else if (this.vx > targetVx) {
        this.vx = Math.max(targetVx, this.vx - accel * dt);
      }
    } else {
      if (this.vx > 0) {
        this.vx = Math.max(0, this.vx - friction * dt);
      } else if (this.vx < 0) {
        this.vx = Math.min(0, this.vx + friction * dt);
      }
    }

    if (this.onGround) {
      this.coyoteTimer = 0.1;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (input.jumpPressed && this.coyoteTimer > 0) {
      this.vy = -475;
      this.onGround = false;
      this.coyoteTimer = 0;
    }

    this.animTimer += dt * (Math.abs(this.vx) > 20 ? 10 : 3);
  }

  render(ctx, camera) {
    const rx = Math.round(this.x - camera.getRenderX());
    const ry = Math.round(this.y - camera.getRenderY());
    const moving = Math.abs(this.vx) > 20 && this.onGround;
    const bob = moving ? Math.round(Math.sin(this.animTimer * 1.4)) : 0;

    // Boots / legs
    ctx.fillStyle = '#192a38';
    if (!this.onGround) {
      ctx.fillRect(rx + 3, ry + 23, 5, 6);
      ctx.fillRect(rx + 12, ry + 21, 5, 6);
    } else if (moving) {
      const stride = Math.round(Math.sin(this.animTimer * 1.4) * 3);
      ctx.fillRect(rx + 4 + stride, ry + 24, 5, 6);
      ctx.fillRect(rx + 11 - stride, ry + 24, 5, 6);
    } else {
      ctx.fillRect(rx + 4, ry + 24, 5, 6);
      ctx.fillRect(rx + 11, ry + 24, 5, 6);
    }

    // Arctic parka torso
    ctx.fillStyle = '#d96b27';
    ctx.fillRect(rx + 2, ry + 10 + bob, 16, 15);
    ctx.fillStyle = '#f29f4b';
    ctx.fillRect(rx + 4, ry + 12 + bob, 12, 5);

    // Scarf
    ctx.fillStyle = '#7bd0f0';
    ctx.fillRect(rx + 3, ry + 9 + bob, 14, 3);

    // Hood & visor
    ctx.fillStyle = '#e6f5ff';
    ctx.fillRect(rx + 3, ry + 1 + bob, 14, 9);
    ctx.fillStyle = '#102536';
    const visorX = this.facing > 0 ? rx + 8 : rx + 4;
    ctx.fillRect(visorX, ry + 3 + bob, 8, 5);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(visorX + (this.facing > 0 ? 2 : 1), ry + 4 + bob, 5, 2);
  }
}
