import { GameState, createGameState, setGameMode } from './state.js';
import { Camera } from './camera.js';
import { stepEntityPhysics } from './physics.js';
import { FjordWorld } from './world.js';
import { SnowParticleSystem } from './particles.js';
import { Player } from './player.js';
import { ThermopileMachine } from './thermopile.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const hudTemp = document.getElementById('hud-temp');
const hudPower = document.getElementById('hud-power');
const energyMeterFill = document.getElementById('energy-meter-fill');
const hudState = document.getElementById('hud-state');
const screenOverlay = document.getElementById('screen-overlay');
const screenTitle = document.getElementById('screen-title');
const screenSubtitle = document.getElementById('screen-subtitle');
const screenActionBtn = document.getElementById('screen-action-btn');

const gameState = createGameState();
const world = new FjordWorld();
const camera = new Camera(canvas.width, canvas.height, world.width, world.height);
const snow = new SnowParticleSystem(120, canvas.width, canvas.height);
const player = new Player(150, 440);
gameState.thermopilePower = 0;

const thermopiles = [
  new ThermopileMachine('TP-01', 590, 480),
  new ThermopileMachine('TP-02', 1250, 386),
  new ThermopileMachine('TP-03', 2175, 428),
];

const input = {
  left: false,
  right: false,
  jumpPressed: false,
  dashPressed: false,
  interactPressed: false,
};

function syncOverlay() {
  hudState.textContent = `STATE: ${gameState.mode}`;
  if (gameState.mode === GameState.TITLE) {
    screenTitle.textContent = 'FJORD THERMOPILE';
    screenSubtitle.textContent =
      'Traverse the frozen fjord, inspect the glacier floes, and keep the research station thermopile online.';
    screenActionBtn.textContent = 'DEPLOY TO FJORD';
    screenOverlay.classList.remove('hidden');
  } else if (gameState.mode === GameState.PAUSED) {
    screenTitle.textContent = 'SIMULATION PAUSED';
    screenSubtitle.textContent = 'Press P or click Resume to continue monitoring Outpost G1305.';
    screenActionBtn.textContent = 'RESUME';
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

screenActionBtn.addEventListener('click', () => {
  if (gameState.mode === GameState.TITLE || gameState.mode === GameState.PAUSED) {
    setGameMode(gameState, GameState.PLAYING);
    syncOverlay();
  }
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
    player.update(input, dt);
    stepEntityPhysics(player, world.getPlatforms(), world.width, world.height, dt);

    let activeCount = 0;
    for (const tp of thermopiles) {
      tp.update(dt);
      if (input.interactPressed && tp.isPlayerNear(player)) {
        const result = tp.interact(sfx);
        player.triggerInteract();
        if (result.aligned) {
          gameState.thermopilePower = Math.min(100, gameState.thermopilePower + 25);
        }
      }
      if (tp.state === 'active') activeCount += 1;
    }

    if (activeCount > 0) {
      gameState.thermopilePower = Math.min(100, gameState.thermopilePower + activeCount * 2.2 * dt);
    }

    camera.follow(player, dt);
    snow.update(dt, gameState.elapsed);

    const tempWave = -18.4 + Math.sin(gameState.elapsed * 0.25) * 0.6;
    hudTemp.textContent = `${tempWave.toFixed(1)}°C`;
    const powerPct = Math.round(gameState.thermopilePower);
    hudPower.textContent = `${powerPct}%`;
    energyMeterFill.style.width = `${powerPct}%`;
  } else {
    // Keep ambient snow & water alive on title screen
    world.update(dt * 0.4);
    snow.update(dt * 0.6, now / 1000);
  }

  input.jumpPressed = false;
  input.dashPressed = false;
  input.interactPressed = false;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  world.render(ctx, camera);
  for (const tp of thermopiles) {
    tp.render(ctx, camera, player);
  }
  player.render(ctx, camera);
  snow.render(ctx);

  requestAnimationFrame(gameLoop);
}

syncOverlay();
camera.follow(player, 1);
requestAnimationFrame(gameLoop);
