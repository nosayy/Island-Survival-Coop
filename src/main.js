import { createIsland, isLand, resolveLandMovement } from "./world/islandGen.js";
import { createPlayer, updateNeeds } from "./entities/player.js";
import { render } from "./engine/renderer.js";
import { setupControls } from "./ui/mobileControls.js";
import { createInventory, addItem, weightOf, ITEM_DATA } from "./systems/inventory.js";
import { craft } from "./systems/crafting.js";
import { saveGame, loadGame } from "./systems/save.js";

const canvas = document.querySelector("#world");
const ctx = canvas.getContext("2d", { alpha: false });
const saved = loadGame();
const island = createIsland(saved?.seed ?? 1847);
const state = {
  island,
  player: saved?.player ?? createPlayer(),
  inventory: saved?.inventory ?? createInventory(),
  collected: new Set(saved?.collected ?? []),
  worldTime: Number.isFinite(saved?.worldTime) ? saved.worldTime : 0
};
const controls = setupControls();
let last = performance.now();
let toastTimer = 0;
let actionLatch = false;
let autosaveElapsed = 0;

const toast = (message) => {
  const element = document.querySelector("#toast");
  element.textContent = message;
  element.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove("show"), 1500);
};

const nearResource = () => state.island.resources
  .filter((resource) => !state.collected.has(resource.id))
  .map((resource) => ({ ...resource, distance: Math.hypot(resource.x - state.player.x, resource.y - state.player.y) }))
  .filter((resource) => resource.distance < 1.55)
  .sort((a, b) => a.distance - b.distance)[0];

function interact() {
  const resource = nearResource();
  if (!resource) {
    toast("V blízkosti nie je nič na zber.");
    return;
  }
  if (!addItem(state.inventory, resource.type)) {
    toast("Inventár je plný.");
    return;
  }
  state.collected.add(resource.id);
  toast("Získal si: " + ITEM_DATA[resource.type].name);
  updateInventoryUI();
}

function updateInventoryUI() {
  const inventory = state.inventory;
  document.querySelector("#inventory").innerHTML = Object.entries(ITEM_DATA)
    .filter(([id]) => inventory[id] > 0)
    .map(([id, item]) => '<div class="inventory-item"><span>' + item.name + '</span><b>' + inventory[id] + '</b></div>')
    .join("") || "<small>Zatiaľ prázdny inventár</small>";
  document.querySelector("#weight").textContent = weightOf(inventory).toFixed(1) + " / " + inventory.capacity + " kg";
}

function updateNeedsUI() {
  for (const key of ["health", "hunger", "thirst", "temperature"]) {
    document.getElementById(key).value = state.player[key];
  }
}

function updateClockUI() {
  const cycleSeconds = state.worldTime % 1200;
  const gameMinutes = (360 + Math.floor(cycleSeconds * 1.2)) % 1440;
  const hours = Math.floor(gameMinutes / 60);
  const minutes = gameMinutes % 60;
  const day = Math.floor(state.worldTime / 1200) + 1;
  document.querySelector("#daytime").textContent =
    "DEŇ " + day + " · " + String(hours).padStart(2, "0") + ":" + String(minutes).padStart(2, "0");
}

document.querySelectorAll("[data-recipe]").forEach((button) => {
  button.addEventListener("click", () => {
    const result = craft(state.inventory, button.dataset.recipe);
    if (result.ok) toast("Vyrobené: " + ITEM_DATA[result.item].name);
    else toast(result.reason);
    updateInventoryUI();
  });
});

document.querySelector("#save-button").addEventListener("click", () => {
  toast(saveGame(state) ? "Hra uložená v tomto zariadení." : "Uloženie zlyhalo. Skontroluj úložisko prehliadača.");
});

const saveSafely = () => saveGame(state);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") saveSafely();
});
window.addEventListener("pagehide", saveSafely);

document.addEventListener("toggle-stealth", () => {
  state.player.stealth = !state.player.stealth;
  document.querySelector("#stealth").classList.toggle("selected", state.player.stealth);
  toast(state.player.stealth ? "Plíženie zapnuté" : "Plíženie vypnuté");
});

document.querySelectorAll(".slot").forEach((element) => {
  element.addEventListener("click", () => {
    document.querySelectorAll(".slot").forEach((slot) => slot.classList.remove("active"));
    element.classList.add("active");
  });
});

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  state.worldTime += dt;
  autosaveElapsed += dt;

  const { input, keys } = controls;
  let x = input.x
    + (keys.has("a") || keys.has("arrowleft") ? -1 : 0)
    + (keys.has("d") || keys.has("arrowright") ? 1 : 0);
  let y = input.y
    + (keys.has("w") || keys.has("arrowup") ? -1 : 0)
    + (keys.has("s") || keys.has("arrowdown") ? 1 : 0);
  const length = Math.hypot(x, y);
  if (length > 1) {
    x /= length;
    y /= length;
  }

  const speed = state.player.speed * (state.player.stealth ? 0.48 : 1);
  const movement = resolveLandMovement(
    state.island,
    state.player.x,
    state.player.y,
    x * speed * dt,
    y * speed * dt
  );
  state.player.x = movement.x;
  state.player.y = movement.y;
  if (length > 0.05) state.player.facing = { x, y };

  updateNeeds(state.player, dt);
  if (input.action && !actionLatch) {
    interact();
    actionLatch = true;
  }
  if (!input.action) actionLatch = false;

  if (autosaveElapsed >= 15) {
    saveSafely();
    autosaveElapsed = 0;
  }

  render(ctx, canvas, state);
  updateClockUI();
  updateNeedsUI();
  requestAnimationFrame(frame);
}

if (saved) toast("Pokračuješ v uloženej hre.");
else toast("Vitaj na ostrove. Zbieraj suroviny.");
updateInventoryUI();
updateNeedsUI();
updateClockUI();
requestAnimationFrame(frame);
