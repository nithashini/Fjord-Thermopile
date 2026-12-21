export const GameState = {
  TITLE: 'TITLE',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_OVER: 'GAME_OVER',
};

export function createGameState() {
  return {
    mode: GameState.TITLE,
    level: 1,
    elapsed: 0,
    ambientTempC: -18.4,
    thermopilePower: 0,
    batteryA: 0,
    batteryB: 100,
    score: 0,
    health: 3,
    maxHealth: 3,
    stationCharged: false,
    doorOpen: false,
  };
}

export function setGameMode(state, nextMode) {
  state.mode = nextMode;
}
