export const GameState = {
  TITLE: 'TITLE',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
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
    stationCharged: false,
    doorOpen: false,
  };
}

export function setGameMode(state, nextMode) {
  state.mode = nextMode;
}
