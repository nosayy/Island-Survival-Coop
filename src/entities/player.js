import { CAMPFIRE_MAX_WARMTH } from "../systems/campfire.js";

export function createPlayer() {
  return { x: 18, y: 18, speed: 3.2, health: 100, hunger: 100, thirst: 100, temperature: 75, stealth: false, facing: { x: 0, y: 1 } };
}
export function updateNeeds(player, dt, campfireWarmth = 0) {
  player.hunger = Math.max(0, player.hunger - dt * .035);
  player.thirst = Math.max(0, player.thirst - dt * .055);
  if (player.hunger <= 0 || player.thirst <= 0) player.health = Math.max(0, player.health - dt * .8);
  const warmth = Number.isFinite(campfireWarmth) ? Math.max(0, Math.min(1, campfireWarmth)) : 0;
  const targetTemperature = 75 + warmth * CAMPFIRE_MAX_WARMTH;
  player.temperature += (targetTemperature - player.temperature) * Math.min(1, dt * .012);
}
