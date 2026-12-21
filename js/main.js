import { GameState, createGameState, setGameMode } from './state.js';
import { Camera } from './camera.js';
import { stepEntityPhysics } from './physics.js';
import { FjordWorld } from './world.js';
import { SnowParticleSystem } from './particles.js';
import { Player } from './player.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const hudTemp = document.getElementById('hud-temp');
const hudPower = document.getElementById('hud-power');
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

    const nearThermopile = Math.abs(player.x + player.width / 2 - 324) < 48 && player.y > 400;
    if (input.interactPressed && nearThermopile) {
      player.triggerInteract();
      gameState.thermopilePower = Math.min(100, gameState.thermopilePower + 10);
    }

    camera.follow(player, dt);
    snow.update(dt, gameState.elapsed);

    const tempWave = -18.4 + Math.sin(gameState.elapsed * 0.25) * 0.6;
    hudTemp.textContent = `${tempWave.toFixed(1)}°C`;
    hudPower.textContent = `${Math.round(gameState.thermopilePower)}%`;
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
  player.render(ctx, camera);
  snow.render(ctx);

  if (gameState.mode === GameState.PLAYING) {
    const nearThermopile = Math.abs(player.x + player.width / 2 - 324) < 48 && player.y > 400;
    if (nearThermopile) {
      const px = Math.round(324 - camera.getRenderX());
      const py = Math.round(406 - camera.getRenderY());
      ctx.fillStyle = 'rgba(7, 19, 31, 0.85)';
      ctx.fillRect(px - 62, py - 14, 124, 18);
      ctx.strokeStyle = '#7ec8e3';
      ctx.strokeRect(px - 62, py - 14, 124, 18);
      ctx.fillStyle = '#ffb347';
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('[E] THERMOPILE', px, py - 2);
    }
  }

  requestAnimationFrame(gameLoop);
}

syncOverlay();
camera.follow(player, 1);
requestAnimationFrame(gameLoop);
