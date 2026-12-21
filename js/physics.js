export const PHYSICS = {
  gravity: 1180,
  maxFallSpeed: 640,
};

export function aabbOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function stepEntityPhysics(entity, platforms, worldWidth, worldHeight, dt) {
  entity.vy = Math.min(PHYSICS.maxFallSpeed, entity.vy + PHYSICS.gravity * dt);

  // Horizontal movement & collision
  entity.x += entity.vx * dt;
  for (const plat of platforms) {
    if (aabbOverlap(entity, plat)) {
      if (entity.vx > 0) {
        entity.x = plat.x - entity.width;
        entity.vx = 0;
      } else if (entity.vx < 0) {
        entity.x = plat.x + plat.width;
        entity.vx = 0;
      }
    }
  }

  entity.x = Math.max(0, Math.min(worldWidth - entity.width, entity.x));

  // Vertical movement & collision
  entity.y += entity.vy * dt;
  entity.onGround = false;
  entity.groundSurface = 'snow';
  entity.standingPlatform = null;

  for (const plat of platforms) {
    if (aabbOverlap(entity, plat)) {
      if (entity.vy > 0) {
        entity.y = plat.y - entity.height;
        entity.vy = 0;
        entity.onGround = true;
        entity.groundSurface = plat.surface || 'snow';
        entity.standingPlatform = plat;
      } else if (entity.vy < 0) {
        entity.y = plat.y + plat.height;
        entity.vy = 0;
      }
    }
  }

  // Carry player with moving glacier floes
  if (entity.onGround && entity.standingPlatform && entity.standingPlatform.dx) {
    entity.x += entity.standingPlatform.dx;
    entity.x = Math.max(0, Math.min(worldWidth - entity.width, entity.x));
  }

  // Trigger freezing water respawn if player falls into the fjord
  if (entity.y + entity.height > worldHeight - 60) {
    entity.respawn();
  }
}
