const SAVE_KEY = "archipelago-survival-save-v1";

export function saveGame(state) {
  const data = {
    version: 1,
    savedAt: Date.now(),
    player: state.player,
    inventory: state.inventory,
    seed: state.island.seed,
    collected: Array.from(state.collected),
    worldTime: state.worldTime
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
