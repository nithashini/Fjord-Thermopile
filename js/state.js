export const GameState = {
  TITLE: 'TITLE',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
};

export function createGameState() {
  return {
    mode: GameState.TITLE,
    elapsed: 0,
    ambientTempC: -18.4,
    thermopilePower: 100,
  };
}

export function setGameMode(state, nextMode) {
  state.mode = nextMode;
}
