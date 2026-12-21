import { GameState, createGameState, setGameMode } from './state.js';
import { Camera } from './camera.js';
import { stepEntityPhysics } from './physics.js';
import { FjordWorld } from './world.js';
import { SnowParticleSystem } from './particles.js';
import { Player } from './player.js';
import { ThermopileMachine } from './thermopile.js';
import { EmberSource } from './embers.js';
import { CalvingIceberg } from './icebergs.js';
import { FallingIceFragment, UnsafePlatformZone } from './hazards.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const hudBadge = document.querySelector('.hud-badge');
const hudHealth = document.getElementById('hud-health');
const hudScore = document.getElementById('hud-score');
const hudTemp = document.getElementById('hud-temp');
const hudBatA = document.getElementById('hud-bat-a');
const hudBatB = document.getElementById('hud-bat-b');
const batAMeter = document.getElementById('bat-a-meter');
const batBMeter = document.getElementById('bat-b-meter');
const batAFill = document.getElementById('bat-a-fill');
const batBFill = document.getElementById('bat-b-fill');
const hudObjective = document.getElementById('hud-objective');
const hudState = document.getElementById('hud-state');
const screenOverlay = document.getElementById('screen-overlay');
const screenTitle = document.getElementById('screen-title');
const screenSubtitle = document.getElementById('screen-subtitle');
const screenActionBtn = document.getElementById('screen-action-btn');
const screenRestartBtn = document.getElementById('screen-restart-btn');
const levelSelectEl = document.getElementById('level-select');

const SAVE_KEY = 'g1305_fjord_save';
let saveData = { unlockedLevel: 1, highScore: 0 };
try {
  const raw = localStorage.getItem(SAVE_KEY);
  if (raw) saveData = { ...saveData, ...JSON.parse(raw) };
} catch {}

function persistSave() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
  } catch {}
}

function renderLevelSelect() {
  levelSelectEl.innerHTML = '';
  for (let lvl = 1; lvl <= 5; lvl += 1) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `level-btn${gameState.level === lvl ? ' active' : ''}`;
    btn.textContent = lvl <= saveData.unlockedLevel ? `L${lvl}` : `L${lvl} 🔒`;
    btn.disabled = lvl > saveData.unlockedLevel;
    btn.addEventListener('click', () => {
      gameState.level = lvl;
      setupLevelEntities(lvl);
      renderLevelSelect();
    });
    levelSelectEl.appendChild(btn);
  }
}

const gameState = createGameState();
const world = new FjordWorld();
const camera = new Camera(canvas.width, canvas.height, world.width, world.height);
const snow = new SnowParticleSystem(120, canvas.width, canvas.height);
const player = new Player(150, 440);
gameState.thermopilePower = 0;

let thermopiles = [];
let embers = [];
let icebergs = [];
let fallingFragments = [];
let unsafeZones = [];
let hazardFlashTimer = 0;
let shakeTimer = 0;
let calvingEscapeActive = false;
let calvingTimer = 0;

function damagePlayer() {
  sfx.playFail();
  hazardFlashTimer = 0.25;
  shakeTimer = 0.22;
  gameState.health = Math.max(0, gameState.health - 1);
  if (gameState.health <= 0) {
    setGameMode(gameState, GameState.GAME_OVER);
    syncOverlay();
  } else {
    player.respawn();
    if (calvingEscapeActive) {
      calvingEscapeActive = false;
      calvingTimer = 0;
      world.door3Open = false;
      world.door3Timer = 0;
    }
  }
}

function setupLevelEntities(level) {
  world.loadLevel(level);
  snow.setStorm(level >= 4);
  if (level >= 2) {
    hudBadge.textContent =
      level >= 5
        ? `LEVEL ${level} // GREAT CALVING FINALE`
        : level >= 4
          ? `LEVEL ${level} // FROZEN FJORD SURVIVAL`
          : level >= 3
            ? `LEVEL ${level} // ICEBERG DANGER ZONE`
            : `LEVEL ${level} // BATTERY MANAGEMENT`;
    thermopiles =
      level >= 3
        ? [
            new ThermopileMachine('TP-01', 595, 466),
            new ThermopileMachine('TP-02', 1350, 406),
            new ThermopileMachine('TP-03', 1620, 448),
          ]
        : [
            new ThermopileMachine('TP-01', 595, 466),
            new ThermopileMachine('TP-02', 1350, 406),
          ];
    embers = [
      new EmberSource(548, 500, 'minor'),
      new EmberSource(1302, 440, 'standard'),
      new EmberSource(1660, 482, 'intense'),
    ];
    icebergs =
      level >= 5
        ? [
            new CalvingIceberg({ x: 780, y: 430, width: 64, height: 84, pattern: 'vertical', minY: 340, maxY: 500, speed: 90 }),
            new CalvingIceberg({ x: 1180, y: 380, width: 64, height: 84, pattern: 'patrol', minX: 1150, maxX: 1340, speed: 75 }),
            new CalvingIceberg({ x: 1860, y: 430, width: 64, height: 84, pattern: 'horizontal', minX: 1820, maxX: 2020, speed: 95 }),
            new CalvingIceberg({ x: 1500, y: 400, width: 58, height: 76, pattern: 'random', minX: 1450, maxX: 1620, minY: 350, maxY: 455, speed: 68 }),
          ]
        : [
            new CalvingIceberg({ x: 780, y: 440, pattern: 'vertical', minY: 360, maxY: 500, speed: 75 }),
            new CalvingIceberg({ x: 1180, y: 390, pattern: 'patrol', minX: 1160, maxX: 1320, speed: 60 }),
            new CalvingIceberg({ x: 1860, y: 440, pattern: 'horizontal', minX: 1820, maxX: 2010, speed: 85 }),
            new CalvingIceberg({ x: 1500, y: 410, pattern: 'random', minX: 1460, maxX: 1620, minY: 360, maxY: 450, speed: 55 }),
          ];
    fallingFragments = [
      new FallingIceFragment(640, 120, 4.0),
      new FallingIceFragment(1380, 120, 3.6),
    ];
    unsafeZones = [
      new UnsafePlatformZone(1010, 486, 70),
      new UnsafePlatformZone(1620, 492, 76),
    ];
  } else {
    hudBadge.textContent = 'LEVEL 1 // FROZEN BEGINNING';
    thermopiles = [new ThermopileMachine('TP-01', 590, 480)];
    embers = [new EmberSource(542, 514, 'standard')];
    icebergs = [];
    fallingFragments = [];
    unsafeZones = [];
  }
}

setupLevelEntities(1);

const input = {
  left: false,
  right: false,
  jumpPressed: false,
  dashPressed: false,
  interactPressed: false,
};

function syncOverlay() {
  hudState.textContent = `STATE: ${gameState.mode}`;
  levelSelectEl.classList.add('hidden');
  screenRestartBtn.classList.add('hidden');

  if (gameState.mode === GameState.TITLE) {
    screenTitle.textContent = 'FJORD THERMOPILE';
    screenSubtitle.textContent =
      `Select a sector (High Score: ${saveData.highScore}). Move: A/D · Jump: Space/W · Dash: Shift · Interact: E`;
    screenActionBtn.textContent = `DEPLOY TO LEVEL ${gameState.level}`;
    renderLevelSelect();
    levelSelectEl.classList.remove('hidden');
    screenOverlay.classList.remove('hidden');
  } else if (gameState.mode === GameState.PAUSED) {
    screenTitle.textContent = 'SIMULATION PAUSED';
    screenSubtitle.textContent = 'Press P or click Resume to continue monitoring Outpost G1305.';
    screenActionBtn.textContent = 'RESUME';
    screenRestartBtn.classList.remove('hidden');
    screenOverlay.classList.remove('hidden');
  } else if (gameState.mode === GameState.LEVEL_COMPLETE) {
    const isFinale = gameState.level >= 5;
    screenTitle.textContent = isFinale ? 'EXPEDITION COMPLETE!' : `LEVEL ${gameState.level} COMPLETE`;
    const efficiencyNote =
      gameState.batteryA >= 85 && gameState.batteryB >= 60 ? ' [EFFICIENCY BONUS!]' : '';
    screenSubtitle.textContent =
      (isFinale
        ? `Outpost G1305 saved! Final Score: ${gameState.score} (Best: ${saveData.highScore}).`
        : gameState.level === 1
          ? 'Frozen Beginning cleared! Outpost G1305 thermal power is online.'
          : `Sector ${gameState.level} cleared! Score: ${gameState.score}.`) + efficiencyNote;
    screenActionBtn.textContent = isFinale ? 'PLAY AGAIN (L1)' : `CONTINUE TO LEVEL ${gameState.level + 1}`;
    screenRestartBtn.classList.remove('hidden');
    screenOverlay.classList.remove('hidden');
  } else if (gameState.mode === GameState.GAME_OVER) {
    screenTitle.textContent = 'OUTPOST SIGNAL LOST';
    screenSubtitle.textContent = 'The freezing fjord claimed your suit. Re-deploy to retry the sector.';
    screenActionBtn.textContent = 'RETRY LEVEL';
    screenOverlay.classList.remove('hidden');
  } else {
    screenOverlay.classList.add('hidden');
  }
}

function togglePause() {
  if (gameState.mode === GameState.PLAYING) {
    setGameMode(gameState, GameState.PAUSED);
  } else if (gameState.mode === GameState.PAUSED) {
    setGameMode(gameState, GameState.PLAYING);
  }
  syncOverlay();
}

function restartCurrentLevel(nextLevel = gameState.level) {
  gameState.level = nextLevel;
  gameState.thermopilePower = 0;
  gameState.batteryA = 0;
  gameState.batteryB = 100;
  gameState.health = gameState.maxHealth;
  gameState.stationCharged = false;
  calvingEscapeActive = false;
  calvingTimer = 0;
  setupLevelEntities(gameState.level);
  player.setCheckpoint(150, 440);
  player.reset();
  setGameMode(gameState, GameState.PLAYING);
  syncOverlay();
}

screenActionBtn.addEventListener('click', () => {
  sfx.startMusic();
  if (gameState.mode === GameState.TITLE || gameState.mode === GameState.PAUSED) {
    setGameMode(gameState, GameState.PLAYING);
    syncOverlay();
  } else if (gameState.mode === GameState.LEVEL_COMPLETE) {
    const nextLvl = gameState.level >= 5 ? 1 : gameState.level + 1;
    if (gameState.level >= 5) gameState.score = 0;
    restartCurrentLevel(nextLvl);
  } else if (gameState.mode === GameState.GAME_OVER) {
    restartCurrentLevel(gameState.level);
  }
});

screenRestartBtn.addEventListener('click', () => {
  sfx.startMusic();
  restartCurrentLevel(gameState.level);
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = true;
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    if (!e.repeat) input.jumpPressed = true;
  }
  if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) {
    input.dashPressed = true;
  }
  if (e.code === 'KeyE' && !e.repeat) {
    input.interactPressed = true;
  }
  if (e.code === 'KeyP' && !e.repeat) {
    togglePause();
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = false;
});

let lastTimestamp = performance.now();

function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;

  if (gameState.mode === GameState.PLAYING) {
    gameState.elapsed += dt;
    world.update(dt);
    input.canDash = gameState.batteryB >= 30;
    player.update(input, dt);
    if (player.didDash) {
      gameState.batteryB = Math.max(0, gameState.batteryB - 30);
      sfx.playInteract();
    } else if (player.lowBatRejected) {
      sfx.playFail();
    }
    stepEntityPhysics(player, world.getPlatforms(), world.width, world.height, dt);

    // Update checkpoints
    if (player.onGround && player.x > 1580 && player.spawnX < 1580) {
      player.setCheckpoint(1600, 430);
    } else if (player.onGround && player.x > 960 && player.spawnX < 960) {
      player.setCheckpoint(990, 420);
    }

    // Freezing water fall check
    if (player.y + player.height > world.waterLevel + 18) {
      damagePlayer();
    }

    let activeCount = 0;
    let batACharging = false;
    for (const ember of embers) {
      ember.update(dt);
    }

    for (const berg of icebergs) {
      berg.update(calvingEscapeActive ? dt * 1.45 : dt);
      if (berg.checkCollision(player)) {
        damagePlayer();
        break;
      }
    }

    if (calvingEscapeActive) {
      calvingTimer = Math.max(0, calvingTimer - dt);
      shakeTimer = Math.max(shakeTimer, 0.08);
      if (calvingTimer <= 0) {
        damagePlayer();
      }
    }

    for (const frag of fallingFragments) {
      frag.update(dt, world.waterLevel);
      if (frag.checkCollision(player)) {
        damagePlayer();
        break;
      }
    }

    for (const zone of unsafeZones) {
      zone.update(dt);
      if (zone.checkCollision(player)) {
        damagePlayer();
        break;
      }
    }

    hazardFlashTimer = Math.max(0, hazardFlashTimer - dt);
    shakeTimer = Math.max(0, shakeTimer - dt);

    for (let i = 0; i < thermopiles.length; i++) {
      const tp = thermopiles[i];
      const ember = embers[i];
      tp.update(dt);
      if (input.interactPressed && tp.isPlayerNear(player)) {
        const result = tp.interact(sfx);
        player.triggerInteract();
        if (result.aligned && ember && !ember.harvested) {
          ember.harvested = true;
          const gain = ember.config.energy;
          gameState.thermopilePower = Math.min(100, gameState.thermopilePower + gain);
          gameState.batteryA = Math.min(100, gameState.batteryA + gain);
          gameState.score += gain * 10;
          tp.feedbackText = `+${gain}% ENERGY!`;
          tp.feedbackColor = '#fde047';
          tp.feedbackTimer = 1.8;
        }
      }
      if (tp.state === 'active') activeCount += 1;
    }

    if (activeCount > 0) {
      gameState.thermopilePower = Math.min(100, gameState.thermopilePower + activeCount * 8 * dt);
      gameState.batteryA = Math.min(100, gameState.batteryA + activeCount * 8 * dt);
      batACharging = true;
    }

    // Battery B recharges only at Thermal Energy Recovery Stations (Main Station or active Thermopiles)
    const prevBatB = gameState.batteryB;
    const atRecoveryStation =
      player.x < 360 || thermopiles.some((tp) => tp.state === 'active' && tp.isPlayerNear(player));
    if (atRecoveryStation && gameState.batteryB < 100 && gameState.batteryA > 10) {
      gameState.batteryB = Math.min(100, gameState.batteryB + 26 * dt);
    }
    const batBCharging = gameState.batteryB > prevBatB + 0.01;

    // Step 4: Charge main thermal energy station
    const nearStation = Math.abs(player.x + player.width / 2 - 324) < 52 && player.y > 400;
    if (input.interactPressed && nearStation && gameState.thermopilePower >= 50 && !gameState.stationCharged) {
      gameState.stationCharged = true;
      player.triggerInteract();
      sfx.playSuccess();
    }

    // Step 5: Open auxiliary doors (or timed switches in Level 3+)
    if (gameState.level >= 3) {
      for (const sw of world.switches) {
        const nearSw = Math.abs(player.x + player.width / 2 - (sw.x + sw.width / 2)) < 38;
        if (input.interactPressed && nearSw) {
          if (gameState.batteryA >= sw.reqEnergy) {
            player.triggerInteract();
            sfx.playSuccess();
            if (sw.doorIndex === 1) {
              world.doorOpen = true;
              world.doorTimer = sw.duration;
            } else if (sw.doorIndex === 3) {
              world.door3Open = true;
              world.door3Timer = sw.duration;
              if (gameState.level >= 5) {
                calvingEscapeActive = true;
                calvingTimer = 14.0;
                shakeTimer = 0.6;
              }
            } else {
              world.door2Open = true;
              world.door2Timer = sw.duration;
            }
          } else {
            sfx.playFail();
          }
        }
      }
    } else {
      const nearDoor = Math.abs(player.x + player.width / 2 - world.auxDoor.x) < 48;
      const canOpenDoor1 = gameState.level >= 2 ? gameState.batteryA >= 40 : gameState.stationCharged;
      if (input.interactPressed && nearDoor && canOpenDoor1 && !world.doorOpen) {
        world.doorOpen = true;
        player.triggerInteract();
        sfx.playSuccess();
      }

      if (world.auxDoor2) {
        const nearDoor2 = Math.abs(player.x + player.width / 2 - world.auxDoor2.x) < 48;
        if (input.interactPressed && nearDoor2 && gameState.batteryA >= 80 && !world.door2Open) {
          world.door2Open = true;
          player.triggerInteract();
          sfx.playSuccess();
        }
      }
    }

    // Level 4 simultaneous Door 2 condition: TP-01 & TP-02 active + 65% Bat A
    if (
      gameState.level >= 4 &&
      !world.door2Open &&
      thermopiles[0]?.state === 'active' &&
      thermopiles[1]?.state === 'active' &&
      gameState.batteryA >= 65
    ) {
      world.door2Open = true;
      sfx.playSuccess();
    }

    // Step 6: Reach exit
    const allDoorsOpen =
      world.doorOpen && (!world.auxDoor2 || world.door2Open) && (!world.auxDoor3 || world.door3Open);
    if (
      allDoorsOpen &&
      player.x + player.width > world.exitZone.x &&
      player.x < world.exitZone.x + world.exitZone.width
    ) {
      gameState.score += 500 + (gameState.batteryA >= 85 && gameState.batteryB >= 60 ? 250 : 0);
      saveData.unlockedLevel = Math.min(5, Math.max(saveData.unlockedLevel, gameState.level + 1));
      saveData.highScore = Math.max(saveData.highScore, gameState.score);
      persistSave();
      setGameMode(gameState, GameState.LEVEL_COMPLETE);
      sfx.playSuccess();
      syncOverlay();
    }

    // Update tutorial objective indicator
    if (gameState.level >= 5) {
      const activeTP = thermopiles.filter((t) => t.state === 'active').length;
      const doorsOpenCount = (world.doorOpen ? 1 : 0) + (world.door2Open ? 1 : 0) + (world.door3Open ? 1 : 0);
      if (!world.doorOpen && gameState.batteryA < 40) {
        hudObjective.textContent = `FINALE: Align TP-01 & harvest 40% Bat A [TP ${activeTP}/3 · Doors ${doorsOpenCount}/3]`;
      } else if (!world.doorOpen) {
        hudObjective.textContent = `FINALE: Hit [E] SW1 & dash through Door 1 (${world.doorTimer.toFixed(1)}s)`;
      } else if (!world.door2Open) {
        hudObjective.textContent = `FINALE: Align TP-02 + 65% Bat A for Door 2 [TP ${activeTP}/3 · Doors ${doorsOpenCount}/3]`;
      } else if (!world.door3Open) {
        hudObjective.textContent = `FINALE: Align TP-03 (85% Bat A) & hit [E] SW2 [TP ${activeTP}/3]`;
      } else {
        hudObjective.textContent = `GLACIER CALVING! ESCAPE IN ${calvingTimer.toFixed(1)}s — DASH TO EXIT!`;
      }
    } else if (gameState.level >= 3) {
      if (gameState.batteryA < 40) {
        hudObjective.textContent = `L${gameState.level}: Harvest 40% Bat A, then hit [E] SW1 & dash through Door 1`;
      } else if (!world.door2Open) {
        hudObjective.textContent = `L${gameState.level}: Harvest 75% Bat A, hit [E] SW2 & dash to EXIT!`;
      } else {
        hudObjective.textContent = `L${gameState.level}: HURRY! Reach the EXIT before Door 2 closes (${world.door2Timer.toFixed(1)}s)`;
      }
    } else if (gameState.level === 2) {
      if (gameState.batteryA < 40) {
        hudObjective.textContent = `L${gameState.level}: Align TP-01 & Dash [Shift] across gaps (${Math.round(gameState.batteryA)}/40% Bat A)`;
      } else if (!world.doorOpen) {
        hudObjective.textContent = `L${gameState.level}: Press [E] at Auxiliary Door 1 to unlock`;
      } else if (gameState.batteryA < 80) {
        hudObjective.textContent = `L${gameState.level}: Align TP-02 & harvest embers (${Math.round(gameState.batteryA)}/80% Bat A)`;
      } else if (!world.door2Open) {
        hudObjective.textContent = `L${gameState.level}: Press [E] at Auxiliary Door 2 to unlock`;
      } else {
        hudObjective.textContent = `L${gameState.level}: Enter the glowing EXIT beacon!`;
      }
    } else {
      const tp = thermopiles[0];
      if (tp.state !== 'active' && player.x < 480) {
        hudObjective.textContent = '1. Move across the ice platforms (A/D, Space) to the Thermopile';
      } else if (tp.state !== 'active') {
        hudObjective.textContent = '2. Press [E] at the Thermopile to align Hot Embers & Cold Glacier';
      } else if (gameState.thermopilePower < 50) {
        hudObjective.textContent = '3. Harvest Thermal Energy (wait for 50% charge)';
      } else if (!gameState.stationCharged) {
        hudObjective.textContent = '4. Return to the Main Station (left) & press [E] to charge power';
      } else if (!world.doorOpen) {
        hudObjective.textContent = '5. Go to the Auxiliary Door (right) & press [E] to open it';
      } else {
        hudObjective.textContent = '6. Enter the glowing EXIT beacon to complete Level 1!';
      }
    }

    camera.follow(player, dt);
    snow.update(dt, gameState.elapsed);

    const tempWave = -18.4 + Math.sin(gameState.elapsed * 0.25) * 0.6;
    hudTemp.textContent = `${tempWave.toFixed(1)}°C`;
    hudHealth.textContent = '♥'.repeat(gameState.health) + '♡'.repeat(gameState.maxHealth - gameState.health);
    hudScore.textContent = `${gameState.score}`;

    const batAPct = Math.round(gameState.batteryA);
    const batBPct = Math.round(gameState.batteryB);
    hudBatA.textContent = `${batAPct}%`;
    hudBatB.textContent = `${batBPct}%`;
    batAFill.style.width = `${batAPct}%`;
    batBFill.style.width = `${batBPct}%`;

    batAMeter.classList.toggle('charging', batACharging && batAPct < 100);
    batAMeter.classList.toggle('low-battery', batAPct < 25);
    batBMeter.classList.toggle('charging', batBCharging && batBPct < 100);
    batBMeter.classList.toggle('low-battery', batBPct < 25);
  } else {
    // Keep ambient snow & water alive on title screen
    world.update(dt * 0.4);
    snow.update(dt * 0.6, now / 1000);
  }

  input.jumpPressed = false;
  input.dashPressed = false;
  input.interactPressed = false;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  if (shakeTimer > 0) {
    const sx = Math.round((Math.random() - 0.5) * 8);
    const sy = Math.round((Math.random() - 0.5) * 8);
    ctx.translate(sx, sy);
  }
  world.render(ctx, camera);
  for (const zone of unsafeZones) {
    zone.render(ctx, camera);
  }
  for (const ember of embers) {
    ember.render(ctx, camera);
  }
  for (const tp of thermopiles) {
    tp.render(ctx, camera, player);
  }
  for (const berg of icebergs) {
    berg.render(ctx, camera);
  }
  for (const frag of fallingFragments) {
    frag.render(ctx, camera);
  }
  player.render(ctx, camera);
  snow.render(ctx);
  ctx.restore();

  if (hazardFlashTimer > 0) {
    ctx.fillStyle = `rgba(239, 68, 68, ${(hazardFlashTimer * 1.4).toFixed(2)})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  requestAnimationFrame(gameLoop);
}

syncOverlay();
camera.follow(player, 1);
requestAnimationFrame(gameLoop);
