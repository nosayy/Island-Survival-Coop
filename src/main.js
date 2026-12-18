import { createIsland } from "./world/islandGen.js";
import { createPlayer, updateNeeds } from "./entities/player.js";
import { findNearbyCampfire, getCampfireWarmth, addCampfireFuel, lightCampfire, extinguishCampfire, startCampfireCooking, collectCampfireCooking, updateCampfires, CAMPFIRE_MAX_FUEL_SECONDS, CAMPFIRE_FUEL } from "./systems/campfire.js";
import { render } from "./engine/renderer.js";
import { setupControls } from "./ui/mobileControls.js";
import { toggleHudVisibility, setRadialMenuOpen, setContextActionLabel, setBuildButtonState, temperatureIndexToCelsius, isGameplayInputBlocked } from "./ui/hud.js";
import { getActiveMoodles } from "./ui/moodles.js";
import { drawIslandMap } from "./ui/islandMap.js";
import { createInventory, weightOf, ITEM_DATA, setDebugInfiniteInventory } from "./systems/inventory.js";
import { findNearbyItem, listNearbyItems, collectNearbyItem, takeUsefulNearbyItems, dropInventoryItem } from "./systems/foraging.js";
import { getMovementIntent, getMovementSpeed, getDodgeStep } from "./systems/movement.js";
import { craft, RECIPES } from "./systems/crafting.js";
import { saveGame, loadGame, clearGameSave } from "./systems/save.js";
import { grantDebugResources, toggleDebugTime, healDebugPlayer, teleportDebugPlayerToSpawn } from "./systems/debug.js";
import { createTutorial, advanceTutorialTime, recordTutorialCraft, recordTutorialRaftLaunch, getTutorialStatus, getTutorialMetrics } from "./systems/tutorial.js";
import { createHotbar, assignHotbarItem, consumeCoconut, consumeCrabMeat, consumeCookedCrabMeat, useHotbarItem } from "./systems/hotbar.js";
import { placeInventoryObject } from "./systems/placement.js";
import { BUILD_CATALOG, BUILD_CATEGORY_LABELS, getBuildMaterials, getBuildSelectionPlan, getBuildPlanPreview, placeBuildPlan, getBuildingUpgradePreview, upgradeBuildingPiece, demolishBuildingPiece, demolishPlacedObject, findNearbyDoor, toggleBuildingDoor, findNearbyStorage, transferToStorage, transferFromStorage, transferAllToStorage, transferAllFromStorage, resolveBuildingMovement } from "./systems/building.js";
import { TILE_W, TILE_H, fromScreen } from "./engine/iso.js";
import { createAudioSynth } from "./audio/synth.js";
import { getPinchZoom, clampCameraZoom } from "./engine/camera.js";
import { renderBuildCatalog, setBuildCategoryTabs } from "./ui/buildUI.js";
import { findNearbyCrabTrap, interactWithCrabTrap } from "./systems/crabTrap.js";
import { discoverNearbyLandmarks, findNearbyLandmark, searchLandmark, revealNearbyTiles } from "./systems/exploration.js";
import { findNearbyRaft, getActiveRaft, getRaftDimensions, boardRaft, disembarkRaft, moveRaft, expandRaft, setRaftAnchored, RAFT_UPGRADE_COST, RAFT_SPEED } from "./systems/vehicles.js";

const canvas = document.querySelector("#world");
const ctx = canvas.getContext("2d", { alpha: false });
const saved = loadGame();
const island = createIsland(saved?.seed ?? 1847);
const state = {
  island,
  player: saved?.player ?? createPlayer(),
  inventory: saved?.inventory ?? createInventory(),
  hotbar: saved?.hotbar ?? createHotbar(),
  collected: new Set(saved?.collected ?? []),
  groundItems: saved?.groundItems ?? [],
  placedObjects: saved?.placedObjects ?? [],
  activeRaftId: saved?.activeRaftId ?? null,
  buildings: saved?.buildings ?? [],
  nextBuildingId: 1,
  discoveredLandmarks: new Set(saved?.discoveredLandmarks ?? []),
  exploredTiles: new Set(saved?.exploredTiles ?? []),
  lootedLandmarks: new Set(saved?.lootedLandmarks ?? []),
  mapClue: saved?.mapClue === true,
  nextPlacedObjectId: 1,
  nextGroundItemId: 1,
  worldTime: Number.isFinite(saved?.worldTime) ? saved.worldTime : 0,
  cameraZoom: 1,
  cameraTarget: null,
  tutorial: saved?.tutorial ?? createTutorial(),
  visualEffects: { impacts: [], footprints: [], wakes: [], footprintElapsed: 0, wakeElapsed: 0 }
};
state.nextBuildingId = state.buildings.reduce((max, piece) => {
  const match = /^building-(\d+)$/.exec(piece.id);
  return match ? Math.max(max, Number(match[1]) + 1) : max;
}, 1);
state.nextPlacedObjectId = state.placedObjects.reduce((max, item) => {
  const match = /^placed-(\d+)$/.exec(item.id);
  return match ? Math.max(max, Number(match[1]) + 1) : max;
}, 1);
state.nextGroundItemId = state.groundItems.reduce((max, item) => {
  const match = /^drop-(\d+)$/.exec(item.id);
  return match ? Math.max(max, Number(match[1]) + 1) : max;
}, 1);
revealNearbyTiles(state);

const controls = setupControls();
const audioSynth = createAudioSynth();
let audioUnlocked = false;
let audioAmbientElapsed = 0;
const audioToggle = document.querySelector("#audio-toggle");
const savedMute = localStorage.getItem("archipelago-audio-muted") === "1";
audioSynth.setMuted(savedMute);
audioToggle.setAttribute("aria-pressed", String(savedMute));
audioToggle.setAttribute("aria-label", savedMute ? "Zapnúť zvuk" : "Vypnúť zvuk");
audioToggle.title = savedMute ? "Zvuk vypnutý" : "Zvuk zapnutý";
audioToggle.querySelector("span:last-child").textContent = savedMute ? "MUTE" : "ZVUK";
document.addEventListener("pointerdown", async () => {
  if (audioUnlocked) return;
  audioUnlocked = await audioSynth.unlock();
}, { once: true, passive: true });
audioToggle.addEventListener("click", async () => {
  if (!audioUnlocked) audioUnlocked = await audioSynth.unlock();
  const muted = audioSynth.setMuted(!audioSynth.muted);
  localStorage.setItem("archipelago-audio-muted", muted ? "1" : "0");
  audioToggle.setAttribute("aria-pressed", String(muted));
  audioToggle.setAttribute("aria-label", muted ? "Zapnúť zvuk" : "Vypnúť zvuk");
  audioToggle.title = muted ? "Zvuk vypnutý" : "Zvuk zapnutý";
  audioToggle.querySelector("span:last-child").textContent = muted ? "MUTE" : "ZVUK";
});
let last = performance.now();
let toastTimer = 0;
let actionLatch = false;
let dodgeLatch = false;
let dodgeRemaining = 0;
let dodgeCooldown = 0;
let dodgeDirection = { x: 0, y: 1 };
let autosaveElapsed = 0;
let gamePaused = document.visibilityState === "hidden";
let startingNewGame = false;
const debugEnabled = new URLSearchParams(window.location.search).get("debug") === "1";
let debugInfiniteInventory = false;

const toast = (message) => {
  const element = document.querySelector("#toast");
  element.textContent = message;
  element.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove("show"), 1500);
};

let lastContextTargetKey = null;
let selectedInventoryItem = null;
let activeHotbarSlot = 0;
let buildMode = false;
let selectedBuildId = "foundation";
let buildCategory = "base";
let buildingRotation = 0;
let buildPreview = null;
let selectedBuildPiece = null;
let buildGesture = null;
const buildPointers = new Map();
let buildPinchDistance = 0;
let buildPinchZoom = 1;

const ITEM_ICONS = {
  wood: "🪵", stone: "🪨", coconut: "🥥", fiber: "🌿", driftwood: "🪵", liana: "🌱",
  stone_axe: "🪓", spear: "🔱", campfire: "🔥", raft: "🛶", crab_trap: "🦀", crab_meat: "🦀", cooked_crab_meat: "🍖"
};
const CRAFT_RECIPE_CATEGORIES = {
  stone_axe: "tools", spear: "weapons", campfire: "survival", raft: "vessel", crab_trap: "survival"
};
const CRAFT_CATEGORY_LABELS = {
  all: "Všetky recepty", tools: "Nástroje", weapons: "Zbrane", survival: "Prežitie", vessel: "Plavidlá"
};
let activeCraftCategory = "all";


let activeStorage = null;
let activeCampfire = null;
let campfireUiElapsed = 0;
const campfireScreen = document.createElement("section");
campfireScreen.id = "campfire-screen";
campfireScreen.className = "campfire-screen";
campfireScreen.hidden = true;
campfireScreen.setAttribute("role", "dialog");
campfireScreen.setAttribute("aria-modal", "true");
campfireScreen.setAttribute("aria-labelledby", "campfire-title");
campfireScreen.innerHTML = `
  <div class="campfire-window">
    <header class="campfire-header">
      <div><b id="campfire-title">OHNISKO</b><small>Palivo, teplo a príprava jedla</small></div>
      <button type="button" data-fire-action="close" aria-label="Zavrieť ohnisko">✕</button>
    </header>
    <div class="campfire-content">
      <p id="campfire-status" class="campfire-status">Ohnisko je studené.</p>
      <progress id="campfire-fuel-progress" max="600" value="0"></progress>
      <small id="campfire-fuel-label">Palivo: 0:00</small>
      <div class="campfire-actions">
        <button type="button" data-fire-action="add-wood">+ Drevo · 3:00</button>
        <button type="button" data-fire-action="add-driftwood">+ Naplavené drevo · 2:00</button>
        <button type="button" data-fire-action="light">ZAPÁLIŤ</button>
        <button type="button" data-fire-action="extinguish">ZAHASIŤ</button>
      </div>
      <div class="campfire-cooking">
        <b>VARENIE</b>
        <p id="campfire-cooking-status">Mäso môžeš pripraviť na rozohriatom ohni.</p>
        <div class="campfire-actions">
          <button type="button" data-fire-action="cook">UPIECŤ KRABIE MÄSO · 24 s</button>
          <button type="button" data-fire-action="collect">VYZDVIHNÚŤ</button>
        </div>
      </div>
    </div>
  </div>`;
document.querySelector("#game").append(campfireScreen);

function updateCampfireUI() {
  if (!activeCampfire) return;
  const fire = activeCampfire;
  const fuel = Number.isFinite(fire.fuelSeconds) ? Math.max(0, Math.min(CAMPFIRE_MAX_FUEL_SECONDS, fire.fuelSeconds)) : 0;
  const lit = fire.lit === true && fuel > 0;
  const totalSeconds = Math.ceil(fuel);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  campfireScreen.querySelector("#campfire-status").textContent = lit
    ? "Oheň horí · poskytuje teplo a môžeš na ňom piecť."
    : fuel > 0 ? "Oheň je uhasený · palivo zostalo zachované."
    : "Ohnisko je studené · najprv pridaj palivo.";
  campfireScreen.querySelector("#campfire-fuel-progress").value = fuel;
  campfireScreen.querySelector("#campfire-fuel-label").textContent =
    "Palivo: " + minutes + ":" + String(seconds).padStart(2, "0") + " · maximum 10:00";
  const setDisabled = (action, disabled) => {
    const button = campfireScreen.querySelector('[data-fire-action="' + action + '"]');
    if (button) button.disabled = Boolean(disabled);
  };
  const full = fuel >= CAMPFIRE_MAX_FUEL_SECONDS;
  setDisabled("add-wood", state.inventory.wood < 1 || fuel + CAMPFIRE_FUEL.wood > CAMPFIRE_MAX_FUEL_SECONDS);
  setDisabled("add-driftwood", state.inventory.driftwood < 1 || fuel + CAMPFIRE_FUEL.driftwood > CAMPFIRE_MAX_FUEL_SECONDS);
  setDisabled("light", lit || fuel <= 0);
  setDisabled("extinguish", !lit);
  const cooking = fire.cookingState === "cooking";
  const ready = fire.cookingState === "ready";
  setDisabled("cook", !lit || cooking || ready || state.inventory.crab_meat < 1);
  setDisabled("collect", !ready);
  campfireScreen.querySelector("#campfire-cooking-status").textContent = cooking
    ? "Mäso sa pečie · zostáva približne " + Math.ceil(fire.cookingRemainingSeconds || 0) + " s."
    : ready ? "Krabie mäso je hotové. Vyzdvihni ho, kým zostane v ohnisku."
    : "Surové krabie mäso: " + state.inventory.crab_meat + " ks.";
}

function openCampfire(fire) {
  activeCampfire = fire;
  campfireScreen.hidden = false;
  campfireUiElapsed = 0;
  updateCampfireUI();
}

function closeCampfire() {
  campfireScreen.hidden = true;
  activeCampfire = null;
  campfireUiElapsed = 0;
  lastContextTargetKey = null;
}

campfireScreen.addEventListener("click", (event) => {
  const action = event.target.closest("[data-fire-action]")?.dataset.fireAction;
  if (!action) return;
  if (action === "close") { closeCampfire(); return; }
  if (!activeCampfire) return;
  const fire = activeCampfire;
  const actions = {
    "add-wood": () => addCampfireFuel(state, fire, "wood"),
    "add-driftwood": () => addCampfireFuel(state, fire, "driftwood"),
    light: () => lightCampfire(state, fire),
    extinguish: () => extinguishCampfire(state, fire),
    cook: () => startCampfireCooking(state, fire),
    collect: () => collectCampfireCooking(state, fire)
  };
  const result = actions[action]?.();
  const messages = {
    fuel_full: "Ohnisko má maximálnu zásobu paliva.",
    fuel_capacity: "V ohnisku nie je dosť voľného miesta pre tento kus paliva.",
    missing_fuel: "Nemáš potrebné palivo v batohu.",
    no_fuel: "Najprv pridaj drevo alebo naplavené drevo.",
    fire_not_lit: "Najprv zapáľ ohnisko.",
    missing_food: "Nemáš surové krabie mäso.",
    already_cooking: "V ohnisku sa už pripravuje jedlo.",
    inventory_full: "V batohu nie je miesto. Hotové mäso zostáva v ohnisku."
  };
  toast(result?.ok
    ? action === "cook" ? "Krabie mäso sa začalo piecť."
      : action === "collect" ? "Vyzdvihol si pečené krabie mäso."
      : action === "light" ? "Ohnisko horí."
      : action === "extinguish" ? "Oheň uhasený. Zvyšné palivo zostalo."
      : "Palivo pridané do ohniska."
    : messages[result?.reason] || "S ohniskom sa nepodarilo pracovať.");
  if (result?.ok) saveSafely();
  updateCampfireUI();
  updateInventoryUI();
});


function updateStorageUI() {
  if (!activeStorage) return;
  const storage = activeStorage.storage || {};
  const rows = Object.entries(ITEM_DATA).filter(([id]) =>
    state.inventory[id] > 0 || (storage[id] || 0) > 0
  );
  document.querySelector("#storage-items").innerHTML = rows.map(([id, item]) =>
    '<div class="storage-row"><span>' + ITEM_ICONS[id] + ' ' + item.name + '</span>' +
    '<span>Batoh: ' + state.inventory[id] + ' · Truhlica: ' + (storage[id] || 0) + '</span>' +
    '<button type="button" data-storage-deposit="' + id + '" ' +
      (state.inventory[id] < 1 ? "disabled" : "") + '>Uložiť 1</button>' +
    '<button type="button" data-storage-withdraw="' + id + '" ' +
      ((storage[id] || 0) < 1 ? "disabled" : "") + '>Vybrať 1</button></div>'
  ).join("") || '<p class="empty-state">Batoh aj truhlica sú prázdne.</p>';
  const total = Object.values(storage).reduce((sum, count) =>
    sum + (Number.isSafeInteger(count) ? count : 0), 0
  );
  document.querySelector("#storage-capacity").textContent = total + " / 30 miest";
  document.querySelector("#storage-deposit-all").disabled = !Object.keys(ITEM_DATA).some((id) => state.inventory[id] > 0) || total >= 30;
  document.querySelector("#storage-withdraw-all").disabled = total < 1 || weightOf(state.inventory) >= state.inventory.capacity;
}

function openStorage(chest) {
  activeStorage = chest;
  updateStorageUI();
  document.querySelector("#storage-screen").hidden = false;
}

function closeStorage() {
  document.querySelector("#storage-screen").hidden = true;
  activeStorage = null;
}

function updateRaftUpgradeUI(raft = findNearbyRaft(state)) {
  const panel = document.querySelector("#raft-upgrade-panel");
  const button = document.querySelector("#raft-upgrade");
  if (!panel || !button) return;
  const canUpgrade = Boolean(raft && (raft.size !== 3));
  panel.hidden = !canUpgrade;
  if (!canUpgrade) return;
  const missing = Object.entries(RAFT_UPGRADE_COST).filter(([id, amount]) =>
    state.inventory[id] < amount
  );
  button.disabled = missing.length > 0;
  button.textContent = "Rozšíriť na 3×3 · " + Object.entries(RAFT_UPGRADE_COST)
    .map(([id, amount]) => amount + " " + ITEM_DATA[id].name.toLowerCase())
    .join(" · ");
  button.setAttribute("aria-label", missing.length
    ? "Na rozšírenie chýbajú materiály"
    : "Rozšíriť plť na tri krát tri");
}

function updateRaftAnchorUI(raft = findNearbyRaft(state)) {
  const panel = document.querySelector("#raft-anchor-panel");
  const button = document.querySelector("#raft-anchor");
  if (!panel || !button) return;
  panel.hidden = !raft;
  if (!raft) return;
  button.textContent = raft.anchored ? "ODKOTVIŤ PLŤ" : "ZAKOTVIŤ PLŤ";
  button.setAttribute("aria-label", raft.anchored ? "Uvoľniť kotvu plte" : "Spustiť kotvu plte");
}

function updateContextActionUI() {
  const activeRaft = getActiveRaft(state);
  const nearbyRaft = activeRaft ? null : findNearbyRaft(state);
  updateRaftAnchorUI(activeRaft || nearbyRaft);
  const campfire = activeRaft || nearbyRaft ? null : findNearbyCampfire(state);
  const trap = activeRaft || nearbyRaft || campfire ? null : findNearbyCrabTrap(state);
  const door = activeRaft || nearbyRaft || campfire || trap ? null : findNearbyDoor(state);
  const chest = activeRaft || nearbyRaft || campfire || trap || door ? null : findNearbyStorage(state);
  const landmark = activeRaft || nearbyRaft || campfire || trap || door || chest ? null : findNearbyLandmark(state);
  const target = activeRaft || nearbyRaft || campfire || trap || door || chest || landmark ? null : findNearbyItem(state);
  const landmarkLooted = landmark && state.lootedLandmarks.has(landmark.id);
  const key = activeRaft ? "raft:aboard:" + activeRaft.id
    : nearbyRaft ? "raft:near:" + nearbyRaft.id
    : campfire ? "campfire:" + campfire.id
    : trap ? "trap:" + trap.id + ":" + (Number.isFinite(trap.readyAt) ? "baited" : "empty")
    : door ? "door:" + door.id + ":" + (door.open === true ? "open" : "closed")
    : chest ? "chest:" + chest.id
    : landmark ? "landmark:" + landmark.id + ":" + (landmarkLooted ? "looted" : "ready")
    : target?.key ?? "";
  if (key === lastContextTargetKey) return;
  lastContextTargetKey = key;
  updateRaftUpgradeUI(activeRaft || nearbyRaft);
  const button = document.querySelector("#action");
  setContextActionLabel(button, activeRaft ? "VYSTÚPIŤ"
    : nearbyRaft ? "NASTÚPIŤ NA PLŤ"
    : campfire ? "OBSLÚŽIŤ OHNISKO"
    : trap ? (Number.isFinite(trap.readyAt) ? "VYZDVIHNÚŤ" : "NASTRAŽIŤ")
    : door ? (door.open === true ? "ZATVORIŤ DVERE" : "OTVORIŤ DVERE")
    : chest ? "OTVORIŤ TRUHLICU"
    : landmark ? (landmarkLooted ? "PRESKÚMANÉ" : landmark.type === "camp" ? "VYZDVIHNÚŤ ZÁSOBY" : landmark.type === "cache" ? "VYKOPAŤ SKRÝŠU" : landmark.type === "cave" ? "PRESKÚMAŤ JASKYŇU" : landmark.type === "map_bottle" ? "OTVORIŤ FĽAŠU" : landmark.type === "suitcase" ? "OTVORIŤ KUFOR" : "PREHĽADAŤ VRAK")
    : target ? (target.requiresTool === "stone_axe"
      ? (state.inventory.stone_axe > 0 ? "VYRÚBAŤ STROM" : "CHÝBA SEKERA")
      : "ZOBRAŤ") : "HĽADAŤ");
  button.classList.toggle("has-target", Boolean(activeRaft || nearbyRaft || campfire || target || trap || door || chest || (landmark && !landmarkLooted)));
  button.setAttribute("aria-label", activeRaft ? "Vystúpiť z plte na blízky breh"
    : nearbyRaft ? "Nastúpiť na plť"
    : campfire ? "Otvoriť správu ohniska"
    : trap ? (Number.isFinite(trap.readyAt) ? "Skontrolovať krabiu pascu" : "Nastrážiť krabiu pascu")
    : door ? (door.open === true ? "Zatvoriť dvere" : "Otvoriť dvere")
    : chest ? "Otvoriť truhlicu"
    : landmark ? (landmarkLooted ? "Toto miesto už bolo preskúmané" : landmark.type === "camp" ? "Vyzdvihnúť zásoby z opusteného tábora" : landmark.type === "cache" ? "Vykopať skrytú zásobnú skrýšu" : landmark.type === "cave" ? "Preskúmať vchod do jaskyne" : landmark.type === "map_bottle" ? "Prečítať mapu z fľaše" : landmark.type === "suitcase" ? "Otvoriť zabudnutý kufor" : "Prehľadať vrak")
    : target ? (target.requiresTool === "stone_axe"
      ? (state.inventory.stone_axe > 0 ? "Vyrúbať strom a získať drevo" : "Na vyrúbanie stromu potrebuješ kamennú sekeru")
      : "Zobrať: " + ITEM_DATA[target.type].name) : "Hľadať predmety v okolí");
}

function interact() {
  const activeRaft = getActiveRaft(state);
  if (activeRaft) {
    const result = disembarkRaft(state);
    toast(result.ok ? "Vystúpil si na breh." : "V blízkosti nie je bezpečný breh na vystúpenie.");
    if (result.ok) saveSafely();
    lastContextTargetKey = null;
    updateContextActionUI();
    return;
  }
  const nearbyRaft = findNearbyRaft(state);
  if (nearbyRaft) {
    const result = boardRaft(state, nearbyRaft);
    toast(result.ok ? "Nastúpil si na plť. Pádluj joystickom." : "Na plť sa teraz nedá nastúpiť.");
    if (result.ok) saveSafely();
    lastContextTargetKey = null;
    updateContextActionUI();
    return;
  }
  const campfire = findNearbyCampfire(state);
  if (campfire) {
    openCampfire(campfire);
    return;
  }
  const trap = findNearbyCrabTrap(state);
  if (trap) {
    const result = interactWithCrabTrap(state, trap);
    const messages = {
      no_bait: "Na nastraženie potrebuješ kokos ako návnadu.",
      not_baited: "Pasca ešte nie je nastražená.",
      inventory_full: "V batohu nemáš miesto na krabie mäso."
    };
    if (result.ok) toast(result.item
      ? "Chytil si kraba! Získal si krabie mäso."
      : "Pasca nastražená. Úlovok bude pripravený približne za 90 sekúnd.");
    else if (result.reason === "not_ready") toast("Pasca ešte čaká: " + Math.ceil(result.remaining) + " s.");
    else toast(messages[result.reason] || "S pascou sa nepodarilo pracovať.");
    updateInventoryUI();
    saveSafely();
    lastContextTargetKey = null;
    updateContextActionUI();
    return;
  }
  const door = findNearbyDoor(state);
  if (door) {
    const result = toggleBuildingDoor(state, door);
    if (result.ok) {
      toast(result.open ? "Dvere otvorené." : "Dvere zatvorené.");
      saveSafely();
    } else {
      toast("S dverami sa nepodarilo pracovať.");
    }
    lastContextTargetKey = null;
    updateContextActionUI();
    return;
  }
  const chest = findNearbyStorage(state);
  if (chest) {
    openStorage(chest);
    return;
  }
  const landmark = findNearbyLandmark(state);
  if (landmark) {
    const result = searchLandmark(state, landmark);
    if (result.ok) {
      const rewardText = Object.entries(result.reward)
        .map(([id, amount]) => amount + "× " + ITEM_DATA[id].name.toLowerCase())
        .join(", ");
      const sourceName = landmark.type === "camp" ? "V tábore si našiel: "
        : landmark.type === "cache" ? "V skrýši si našiel: "
        : landmark.type === "cave" ? "V jaskyni si našiel: "
        : landmark.type === "suitcase" ? "V kufri si našiel: " : "Vo vraku si našiel: ";
      toast(result.mapClue ? "V mape máš nový orientačný záznam z fľaše." : sourceName + rewardText + ".");
      updateInventoryUI();
      saveSafely();
    } else if (result.reason === "inventory_full") {
      toast("V batohu nemáš dosť voľného miesta. Zásoby tu zostanú.");
    } else {
      toast("Toto miesto už bolo preskúmané.");
    }
    lastContextTargetKey = null;
    updateContextActionUI();
    return;
  }
  const target = findNearbyItem(state);
  if (!target) {
    toast("V dosahu nie je žiadny predmet.");
    return;
  }
  const result = collectNearbyItem(state, target.key, 1.55);
  if (!result.ok) {
    toast(result.reason === "tool_required"
      ? "Na vyrúbanie stromu potrebuješ kamennú sekeru."
      : "Inventár je plný alebo predmet nie je možné uložiť.");
    return;
  }
  audioSynth.play(result.item.requiresTool === "stone_axe" || result.item.type === "wood" ? "wood" : result.item.type === "stone" ? "stone" : "brush");
  if (target.source === "resource") {
    const resource = state.island.resources.find((entry) => entry.id === target.sourceId);
    if (resource) state.visualEffects.impacts.push({
      x: resource.x, y: resource.y, type: resource.type, time: state.worldTime,
      duration: 1.2, shakeDuration: 0.15, hp: 0, maxHp: 1
    });
  }
  toast(result.item.requiresTool === "stone_axe"
    ? "Vyrúbal si strom: získal si " + result.item.amount + "× drevo."
    : "Získal si: " + ITEM_DATA[result.item.type].name);
  updateInventoryUI();
  updateContextActionUI();
}

function updateHotbarUI() {
  document.querySelectorAll(".slot").forEach((element) => {
    const slot = Number(element.dataset.slot);
    const itemId = state.hotbar[slot];
    const count = itemId ? state.inventory[itemId] : 0;
    element.classList.toggle("active", slot === activeHotbarSlot);
    element.innerHTML = '<span class="slot-number">' + (slot + 1) + '</span>' +
      '<strong>' + (itemId ? ITEM_ICONS[itemId] : "＋") + '</strong>' +
      '<small>' + (itemId ? ITEM_DATA[itemId].name : "Prázdny") + (itemId ? " · " + count : "") + '</small>';
    element.setAttribute("aria-label", itemId
      ? "Slot " + (slot + 1) + ": " + ITEM_DATA[itemId].name + ", " + count + " kusov"
      : "Prázdny slot " + (slot + 1));
  });
  const itemId = state.hotbar[activeHotbarSlot];
  const useButton = document.querySelector("#hotbar-use");
  useButton.disabled = !["coconut", "crab_meat", "cooked_crab_meat"].includes(itemId) || state.inventory[itemId] < 1;
  useButton.textContent = itemId === "coconut" ? "ZJESŤ 🥥" : itemId === "crab_meat" ? "ZJESŤ 🦀" : itemId === "cooked_crab_meat" ? "ZJESŤ 🍖" : "POUŽIŤ";
}

function updateInventoryUI() {
  const inventory = state.inventory;
  const nearby = listNearbyItems(state);
  document.querySelector("#nearby-items").innerHTML = nearby.map((entry) =>
    '<button class="item-card nearby-card" data-pickup="' + entry.key + '">' +
      '<span class="item-icon">' + ITEM_ICONS[entry.type] + '</span>' +
      '<span class="item-details"><b>' + ITEM_DATA[entry.type].name + '</b><small>' +
      entry.amount + ' ks · ' + entry.distance.toFixed(1) + ' m</small></span><span class="card-action">' +
      (entry.requiresTool ? (state.inventory[entry.requiresTool] > 0 ? "Rúbať" : "Chýba sekera") : "Zobrať") +
      '</span></button>'
  ).join("") || '<p class="empty-state">V okolí nie sú žiadne predmety.</p>';

  if (!selectedInventoryItem || inventory[selectedInventoryItem] < 1) {
    selectedInventoryItem = null;
  }
  document.querySelector("#inventory").innerHTML = Object.entries(ITEM_DATA)
    .filter(([id]) => inventory[id] > 0)
    .map(([id, item]) =>
      '<button class="item-card bag-card' + (selectedInventoryItem === id ? ' selected' : '') +
      '" data-select="' + id + '" aria-pressed="' + (selectedInventoryItem === id) + '">' +
      '<span class="item-icon">' + ITEM_ICONS[id] + '</span>' +
      '<span class="item-details"><b>' + item.name + '</b><small>' +
      inventory[id] + ' ks · ' + (inventory[id] * item.weight).toFixed(1) + ' kg</small></span>' +
      '<span class="card-action">Vybrať</span></button>'
    ).join("") || '<p class="empty-state">Batoh je prázdny.</p>';

  const actions = document.querySelector("#item-actions");
  actions.hidden = !selectedInventoryItem;
  if (selectedInventoryItem) {
    document.querySelector("#item-action-use").hidden = !["coconut", "crab_meat", "cooked_crab_meat"].includes(selectedInventoryItem);
    document.querySelector("#item-action-use").textContent = selectedInventoryItem === "coconut" ? "Zjesť kokos" : selectedInventoryItem === "cooked_crab_meat" ? "Zjesť pečené krabie mäso" : "Zjesť surové krabie mäso";
    for (const button of document.querySelectorAll("[data-hotbar-slot]")) {
      button.textContent = "Slot " + (Number(button.dataset.hotbarSlot) + 1);
    }
    const placeable = ["campfire", "raft", "crab_trap"].includes(selectedInventoryItem);
    document.querySelector("#item-action-place").hidden = !placeable;
    document.querySelector("#item-action-place").textContent = selectedInventoryItem === "raft" ? "Spustiť plť" : selectedInventoryItem === "crab_trap" ? "Umiestniť pascu" : "Rozložiť ohnisko";
    document.querySelector("#item-action-drop").hidden = placeable;
    document.querySelector("#item-action-drop").textContent = "Položiť 1";
  }
  document.querySelector("#weight").textContent = weightOf(inventory).toFixed(1) + " / " + (debugInfiniteInventory ? "∞" : inventory.capacity) + " kg";
  document.querySelector("#nearby-count").textContent = nearby.length + " predmetov";
  updateHotbarUI();
  updateRaftUpgradeUI();
  updateCraftUI();
  if (buildMode) updateBuildCatalogUI();
}

function updateCraftUI() {
  const container = document.querySelector("#craft-recipes");
  if (!container) return;
  const entries = Object.entries(RECIPES).filter(([id]) =>
    activeCraftCategory === "all" || CRAFT_RECIPE_CATEGORIES[id] === activeCraftCategory
  );
  let availableCount = 0;
  container.innerHTML = entries.map(([id, recipe]) => {
    const hasMaterials = Object.entries(recipe.costs).every(([item, amount]) =>
      Number.isSafeInteger(state.inventory[item]) && state.inventory[item] >= amount
    );
    const usedWeight = Object.entries(recipe.costs).reduce((sum, [item, amount]) =>
      sum + ITEM_DATA[item].weight * amount, 0
    );
    const resultingWeight = weightOf(state.inventory) - usedWeight + ITEM_DATA[recipe.result].weight;
    const hasCapacity = debugEnabled || resultingWeight <= state.inventory.capacity;
    const ready = hasMaterials && hasCapacity;
    if (ready) availableCount += 1;
    const materials = Object.entries(recipe.costs).map(([item, amount]) => {
      const owned = Number.isSafeInteger(state.inventory[item]) ? state.inventory[item] : 0;
      return '<span class="craft-material' + (owned >= amount ? ' enough' : ' missing') + '">' +
        ITEM_ICONS[item] + ' ' + owned + '/' + amount + '</span>';
    }).join("");
    const status = ready ? "PRIPRAVENÉ" : !hasMaterials ? "CHÝBAJÚ SUROVINY" : "PLNÝ BATOH";
    return '<button class="craft-recipe' + (ready ? ' ready' : '') + '" type="button" data-recipe="' + id + '"' +
      (ready ? '' : ' disabled') + '>' +
      '<span class="craft-recipe-icon">' + ITEM_ICONS[recipe.result] + '</span>' +
      '<span class="craft-recipe-main"><b>' + recipe.label + '</b><small>' + materials + '</small></span>' +
      '<span class="craft-recipe-status">' + status + '</span></button>';
  }).join("") || '<p class="empty-state">V tejto kategórii zatiaľ nie sú recepty.</p>';
  document.querySelector("#craft-category-title").textContent = CRAFT_CATEGORY_LABELS[activeCraftCategory];
  document.querySelector("#craft-available-count").textContent = availableCount + " / " + entries.length + " dostupných";
  document.querySelectorAll("[data-craft-filter]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.craftFilter === activeCraftCategory));
  });
}

function updateTutorialUI() {
  const status = getTutorialStatus(state.tutorial);
  const message = document.querySelector("#message");
  message.hidden = status.complete;
  message.classList.remove("tutorial-complete");
  if (status.complete) return;
  message.textContent = status.title + " (" + status.step + "/" + status.total + ") · " + status.detail;
}

function formatElapsed(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "—";
  const total = Math.floor(seconds);
  return String(Math.floor(total / 60)).padStart(2, "0") + ":" + String(total % 60).padStart(2, "0");
}

function updateTutorialMetricsUI() {
  const element = document.querySelector("#tutorial-metrics");
  if (!element) return;
  const metrics = getTutorialMetrics(state.tutorial);
  const names = [["Sekera", "stone_axe"], ["Oštep", "spear"], ["Ohnisko", "campfire"], ["Plť", "raft"]];
  const milestones = names.map(([label, id]) => label + ": " +
    (Object.hasOwn(metrics.milestoneTimes, id) ? formatElapsed(metrics.milestoneTimes[id]) : "—"));
  milestones.push("Spustenie plte: " + (metrics.raftLaunchedAt === null ? "—" : formatElapsed(metrics.raftLaunchedAt)));
  element.textContent = "Aktívny čas: " + formatElapsed(metrics.elapsedSeconds) + " · " + milestones.join(" · ");
}

function handleCraftResult(result) {
  if (!result.ok) {
    toast(result.reason);
    return;
  }
  const advanced = recordTutorialCraft(state.tutorial, result.item, state.tutorial.elapsedSeconds);
  updateTutorialMetricsUI();
  selectedInventoryItem = result.item;
  toast("Vyrobené: " + ITEM_DATA[result.item].name + " · predmet je vybraný, môžeš ho umiestniť alebo použiť.");
  if (advanced && getTutorialStatus(state.tutorial).complete) {
    toast("Plť je pripravená. Úvodná ochrana sa skončila.");
  }
  updateTutorialUI();
  saveSafely();
}

function updateNeedsUI() {
  for (const key of ["health", "hunger", "thirst", "temperature"]) {
    const meter = document.getElementById(key);
    const value = Math.max(0, Math.min(100, Number(state.player[key]) || 0));
    meter.value = value;
    meter.style.setProperty("--fill", String(value));
    const output = document.getElementById(key + "-value");
    if (output) output.textContent = key === "temperature"
      ? temperatureIndexToCelsius(value) + " °C"
      : Math.round(value) + "%";
  }
  const moodles = document.querySelector("#moodles");
  const active = getActiveMoodles(state.player);
  const signature = active.map(({ key, severity }) => key + ":" + severity).join("|");
  if (moodles.dataset.signature !== signature) {
    moodles.replaceChildren(...active.map((moodle) => {
      const indicator = document.createElement("span");
      indicator.className = "moodle " + moodle.severity;
      indicator.textContent = moodle.icon + " " + moodle.label;
      indicator.setAttribute("role", "img");
      indicator.setAttribute("aria-label", moodle.label);
      return indicator;
    }));
    moodles.dataset.signature = signature;
  }
  moodles.hidden = active.length === 0;
}

function updateClockUI() {
  const cycleSeconds = state.worldTime % 1200;
  const gameMinutes = (360 + Math.floor(cycleSeconds * 1.2)) % 1440;
  const hours = Math.floor(gameMinutes / 60);
  const minutes = gameMinutes % 60;
  const day = Math.floor(state.worldTime / 1200) + 1;
  document.querySelector("#daytime").textContent =
    "DEŇ " + day + " · " + String(hours).padStart(2, "0") + ":" + String(minutes).padStart(2, "0");
  document.querySelector("#pill-temperature").textContent =
    temperatureIndexToCelsius(state.player.temperature) + " °C";
}

const mapPanel = document.querySelector("#island-map-panel");
const mapToggle = document.querySelector("#dynamic-pill-toggle");
const mapCanvas = document.querySelector("#island-map");
const mapView = { zoom: 1, panX: 0, panY: 0 };
let mapDrag = null;
let mapRefreshElapsed = 0;
const MAP_REFRESH_INTERVAL = 0.15;

function clampMapView() {
  const zoom = Math.max(1, Math.min(2.4, mapView.zoom));
  mapView.zoom = zoom;
  const scaledSize = Math.min(mapCanvas.width, mapCanvas.height) / state.island.size * zoom * state.island.size;
  const maxPanX = Math.max(mapCanvas.width * .25, (scaledSize - mapCanvas.width) / 2);
  const maxPanY = Math.max(mapCanvas.height * .25, (scaledSize - mapCanvas.height) / 2);
  mapView.panX = Math.max(-maxPanX, Math.min(maxPanX, mapView.panX));
  mapView.panY = Math.max(-maxPanY, Math.min(maxPanY, mapView.panY));
}

function updateIslandMap() {
  const mapContext = mapCanvas.getContext("2d");
  clampMapView();
  drawIslandMap(mapContext, state.island, state.player, state.discoveredLandmarks, state.mapClue, { ...mapView, exploredTiles: state.exploredTiles });
  const cache = state.island.landmarks.find((landmark) => landmark.type === "cache");
  const clueActive = state.mapClue && cache && !state.discoveredLandmarks.has(cache.id);
  document.querySelector("#map-clue-legend").hidden = !clueActive;
  document.querySelector("#map-clue-status").textContent = clueActive
    ? "Prerušovaná značka ukazuje približnú polohu skrytej zásobnej skrýše."
    : state.mapClue
      ? "Skrýša už bola objavená. Preskúmaj ju a vyzdvihni zásoby."
      : "Preskúmaj ostrov a objav jeho zákutia.";
}

function setMapOpen(open) {
  mapPanel.hidden = !open;
  mapToggle.setAttribute("aria-expanded", String(open));
  if (open) updateIslandMap();
}
mapToggle.addEventListener("click", () => setMapOpen(mapPanel.hidden));
document.querySelector("#map-close").addEventListener("click", () => setMapOpen(false));

mapCanvas.addEventListener("pointerdown", (event) => {
  if (mapPanel.hidden || mapDrag || (event.pointerType === "mouse" && event.button !== 0)) return;
  mapDrag = { pointerId: event.pointerId, clientX: event.clientX, clientY: event.clientY };
  if (typeof mapCanvas.setPointerCapture === "function") mapCanvas.setPointerCapture(event.pointerId);
  event.preventDefault();
});
mapCanvas.addEventListener("pointermove", (event) => {
  if (!mapDrag || mapDrag.pointerId !== event.pointerId) return;
  const rect = mapCanvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  mapView.panX += (event.clientX - mapDrag.clientX) * mapCanvas.width / rect.width;
  mapView.panY += (event.clientY - mapDrag.clientY) * mapCanvas.height / rect.height;
  mapDrag.clientX = event.clientX;
  mapDrag.clientY = event.clientY;
  updateIslandMap();
  event.preventDefault();
});
const stopMapDrag = (event) => {
  if (!mapDrag || mapDrag.pointerId !== event.pointerId) return;
  mapDrag = null;
  if (typeof mapCanvas.hasPointerCapture === "function" &&
      mapCanvas.hasPointerCapture(event.pointerId) &&
      typeof mapCanvas.releasePointerCapture === "function") {
    mapCanvas.releasePointerCapture(event.pointerId);
  }
};
mapCanvas.addEventListener("pointerup", stopMapDrag);
mapCanvas.addEventListener("pointercancel", stopMapDrag);

document.querySelector("#map-zoom-in").addEventListener("click", () => {
  mapView.zoom = Math.min(2.4, mapView.zoom + .2);
  updateIslandMap();
});
document.querySelector("#map-zoom-out").addEventListener("click", () => {
  mapView.zoom = Math.max(1, mapView.zoom - .2);
  updateIslandMap();
});
document.querySelector("#map-zoom-reset").addEventListener("click", () => {
  mapView.zoom = 1;
  mapView.panX = 0;
  mapView.panY = 0;
  updateIslandMap();
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!campfireScreen.hidden) { closeCampfire(); return; }
  if (!craftScreen.hidden) {
    craftScreen.hidden = true;
    document.querySelector("#craft-toggle").focus();
    return;
  }
  if (!mapPanel.hidden) {
    setMapOpen(false);
    mapToggle.focus();
  }
});

const craftScreen = document.querySelector("#craft-screen");
const craftRecipes = document.querySelector("#craft-recipes");
craftRecipes.addEventListener("click", (event) => {
  const button = event.target.closest("[data-recipe]");
  if (!button || button.disabled) return;
  const result = craft(state.inventory, button.dataset.recipe, { ignoreCapacity: debugEnabled });
  handleCraftResult(result);
  updateInventoryUI();
});
document.querySelector(".craft-filters").addEventListener("click", (event) => {
  const button = event.target.closest("[data-craft-filter]");
  if (!button) return;
  activeCraftCategory = button.dataset.craftFilter;
  updateCraftUI();
});
document.querySelector("#craft-close").addEventListener("click", () => {
  craftScreen.hidden = true;
});

document.querySelector("#storage-close").addEventListener("click", closeStorage);
document.querySelector("#storage-screen").addEventListener("click", (event) => {
  if (!activeStorage) return;
  const depositAll = event.target.closest("#storage-deposit-all");
  const withdrawAll = event.target.closest("#storage-withdraw-all");
  const deposit = event.target.closest("[data-storage-deposit]")?.dataset.storageDeposit;
  const withdraw = event.target.closest("[data-storage-withdraw]")?.dataset.storageWithdraw;
  if (!depositAll && !withdrawAll && !deposit && !withdraw) return;

  let result;
  let message = "";
  if (depositAll) {
    result = transferAllToStorage(state, activeStorage);
    message = result.ok
      ? "Uložené spolu: " + result.total + " ks."
      : result.reason === "storage_full" ? "Truhlica je plná."
      : "V batohu nie sú predmety na uloženie.";
  } else if (withdrawAll) {
    result = transferAllFromStorage(state, activeStorage);
    message = result.ok
      ? "Vybraté spolu: " + result.total + " ks."
      : result.reason === "inventory_full" ? "V batohu nie je dostatok miesta."
      : "Truhlica je prázdna.";
  } else {
    const itemId = deposit || withdraw;
    result = deposit
      ? transferToStorage(state, activeStorage, deposit)
      : transferFromStorage(state, activeStorage, withdraw);
    const messages = {
      storage_full: "Truhlica je plná.",
      inventory_full: "Batoh nemá dostatok voľného miesta.",
      missing_item: "Tento predmet už nie je dostupný."
    };
    message = result.ok
      ? (deposit ? "Uložené: " : "Vybraté: ") + ITEM_DATA[itemId].name
      : messages[result.reason] || "Presun predmetu sa nepodaril.";
  }

  toast(message);
  updateStorageUI();
  updateInventoryUI();
  if (result.ok) saveSafely();
});

document.querySelector("#raft-anchor").addEventListener("click", () => {
  const raft = findNearbyRaft(state);
  const result = setRaftAnchored(state, raft);
  const messages = {
    too_far: "Priblíž sa k plti.",
    invalid_raft: "Plť sa nenašla."
  };
  if (result.ok) {
    toast(result.anchored ? "Plť je zakotvená. Pádlovanie je zablokované." : "Kotva uvoľnená. Môžeš pádlovať.");
    saveSafely();
  } else {
    toast(messages[result.reason] || "Kotvu sa nepodarilo ovládať.");
  }
  updateRaftAnchorUI();
});

document.querySelector("#raft-upgrade").addEventListener("click", () => {
  const raft = findNearbyRaft(state);
  const result = expandRaft(state, raft);
  const messages = {
    too_far: "Priblíž sa k plti.",
    blocked: "Na rozšírenie nie je okolo plte voľná vodná plocha 3×3.",
    occupied: "Rozšírenie blokuje iná plť.",
    missing_materials: "Potrebuješ 4 naplavené drevá, 3 liany a 2 vlákna.",
    max_size: "Plť už má maximálnu veľkosť 3×3."
  };
  toast(result.ok ? "Plť rozšírená na 3×3!" : messages[result.reason] || "Plť sa nepodarilo rozšíriť.");
  if (result.ok) saveSafely();
  updateInventoryUI();
  updateContextActionUI();
});

document.querySelector("#inventory-open").addEventListener("click", () => {
  craftScreen.hidden = true;
  updateInventoryUI();
  document.querySelector("#inventory-screen").hidden = false;
});
document.querySelector("#craft-toggle").addEventListener("click", () => {
  document.querySelector("#inventory-screen").hidden = true;
  updateCraftUI();
  craftScreen.hidden = false;
});
document.querySelector("#inventory-close").addEventListener("click", () => {
  document.querySelector("#inventory-screen").hidden = true;
});
document.querySelector("#take-useful").addEventListener("click", () => {
  const taken = takeUsefulNearbyItems(state);
  toast(taken.length ? "Zobral si " + taken.length + " predmetov." : "Nič sa nezmestilo do batohu alebo nie je nablízku.");
  updateInventoryUI();
});
document.querySelector("#inventory-screen").addEventListener("click", (event) => {
  const pickup = event.target.closest("[data-pickup]");
  const select = event.target.closest("[data-select]");
  if (pickup) {
    const result = collectNearbyItem(state, pickup.dataset.pickup);
    toast(result.ok
      ? (result.item.requiresTool === "stone_axe"
        ? "Vyrúbal si strom: získal si " + result.item.amount + "× drevo."
        : "Pridané: " + ITEM_DATA[result.item.type].name)
      : result.reason === "tool_required"
        ? "Na vyrúbanie stromu potrebuješ kamennú sekeru."
        : "Predmet sa nedá zobrať. Skontroluj dosah a miesto v batohu.");
    if (result.ok) saveSafely();
    updateInventoryUI();
  } else if (select) {
    selectedInventoryItem = select.dataset.select;
    updateInventoryUI();
  }
});

document.querySelectorAll("[data-hotbar-slot]").forEach((button) => {
  button.addEventListener("click", () => {
    const slot = Number(button.dataset.hotbarSlot);
    const itemId = selectedInventoryItem;
    if (!itemId) {
      toast("Najprv vyber predmet v batohu.");
      return;
    }
    const assigned = assignHotbarItem(state.hotbar, slot, itemId, state.inventory);
    if (!assigned) {
      toast("Predmet sa nepodarilo priradiť do slotu.");
      return;
    }
    activeHotbarSlot = slot;
    updateInventoryUI();
    saveSafely();
    toast("Priradené do slotu " + (slot + 1) + ": " + ITEM_DATA[itemId].name);
  });
});

document.querySelector("#item-actions").addEventListener("click", (event) => {
  const action = event.target.closest("[data-item-action]")?.dataset.itemAction;
  if (!action || !selectedInventoryItem) return;
  if (action === "use") {
    const result = selectedInventoryItem === "coconut" ? consumeCoconut(state)
      : selectedInventoryItem === "cooked_crab_meat" ? consumeCookedCrabMeat(state)
      : consumeCrabMeat(state);
    toast(result.ok ? "Zjedol si: " + ITEM_DATA[result.item].name + "." : "Tento predmet už nemáš.");
    if (result.ok) {
      selectedInventoryItem = state.inventory[selectedInventoryItem] > 0 ? selectedInventoryItem : null;
      updateNeedsUI();
      saveSafely();
    }
  } else if (action === "place") {
    const result = placeInventoryObject(state, selectedInventoryItem);
    toast(result.ok ? (selectedInventoryItem === "raft" ? "Plť spustená pri brehu." : selectedInventoryItem === "crab_trap" ? "Krabia pasca umiestnená pri pobreží." : "Ohnisko rozložené.") : result.reason);
    if (result.ok) {
      if (selectedInventoryItem === "raft") recordTutorialRaftLaunch(state.tutorial, state.tutorial.elapsedSeconds);
      selectedInventoryItem = state.inventory[selectedInventoryItem] > 0 ? selectedInventoryItem : null;
      updateTutorialMetricsUI();
      saveSafely();
    }
  } else if (action === "drop") {
    const result = dropInventoryItem(state, selectedInventoryItem);
    toast(result.ok ? "Položené: " + ITEM_DATA[result.item.type].name : "Predmet sa nepodarilo položiť.");
    if (result.ok && state.inventory[selectedInventoryItem] < 1) selectedInventoryItem = null;
    if (result.ok) saveSafely();
  }
  updateInventoryUI();
});

document.querySelector("#hotbar-use").addEventListener("click", () => {
  const result = useHotbarItem(state, state.hotbar, activeHotbarSlot);
  if (!result.ok) {
    toast(result.reason === "not_usable" ? "Tento predmet zatiaľ nemá použiteľnú funkciu." : "V tomto slote nie je použiteľný predmet.");
    return;
  }
  toast("Použité: " + ITEM_DATA[result.item].name + ".");
  updateNeedsUI();
  updateInventoryUI();
  saveSafely();
});
document.querySelector("#save-button").addEventListener("click", () => {
  toast(saveGame(state) ? "Hra uložená v tomto zariadení." : "Uloženie zlyhalo. Skontroluj úložisko prehliadača.");
});

const saveSafely = () => startingNewGame ? false : saveGame(state);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    gamePaused = true;
    if (!startingNewGame) saveSafely();
  } else {
    last = performance.now();
    gamePaused = false;
  }
});
window.addEventListener("pagehide", () => {
  gamePaused = true;
  if (!startingNewGame) saveSafely();
});
window.addEventListener("pageshow", () => {
  if (document.visibilityState === "visible") {
    last = performance.now();
    gamePaused = false;
  }
});

const hudToggle = document.querySelector("#hud-toggle");
const radialToggle = document.querySelector("#radial-toggle");
const radialMenu = document.querySelector("#radial-menu");
hudToggle.addEventListener("click", () => {
  const hidden = toggleHudVisibility(document.body, hudToggle);
  if (hidden) setRadialMenuOpen(radialMenu, radialToggle, false);
});
radialToggle.addEventListener("click", () => {
  setRadialMenuOpen(radialMenu, radialToggle, radialMenu.hidden);
});
radialMenu.addEventListener("click", (event) => {
  const action = event.target.closest("[data-radial-action]")?.dataset.radialAction;
  if (!action) return;
  setRadialMenuOpen(radialMenu, radialToggle, false);
  const actions = {
    inventory: () => document.querySelector("#inventory-open").click(),
    build: () => document.querySelector("#build-toggle").click(),
    craft: () => document.querySelector("#craft-toggle").click(),
    map: () => setMapOpen(mapPanel.hidden),
    save: () => document.querySelector("#save-button").click(),
    "new-game": () => {
      const confirmed = window.confirm("Začať novú hru? Aktuálne uloženie v tomto zariadení sa vymaže a nedá sa obnoviť.");
      if (!confirmed) return;
      if (!clearGameSave()) {
        toast("Novú hru sa nepodarilo spustiť: úložisko nie je dostupné.");
        return;
      }
      startingNewGame = true;
      window.location.reload();
    }
  };
  actions[action]?.();
});
document.addEventListener("pointerdown", (event) => {
  if (!radialMenu.hidden && !radialMenu.contains(event.target) && !radialToggle.contains(event.target)) {
    setRadialMenuOpen(radialMenu, radialToggle, false);
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !radialMenu.hidden) {
    setRadialMenuOpen(radialMenu, radialToggle, false);
    radialToggle.focus();
  }
});

const debugToggle = document.querySelector("#debug-toggle");
const debugPanel = document.querySelector("#debug-panel");
const debugClose = document.querySelector("#debug-close");
debugToggle.hidden = !debugEnabled;
debugToggle.addEventListener("click", () => {
  if (debugEnabled) {
    debugPanel.hidden = !debugPanel.hidden;
    if (!debugPanel.hidden) updateTutorialMetricsUI();
  }
});
debugClose.addEventListener("click", () => { debugPanel.hidden = true; });
debugPanel.addEventListener("click", (event) => {
  const action = event.target.closest("[data-debug-action]")?.dataset.debugAction;
  if (!action || !debugEnabled) return;
  let message = "Debug akcia sa nepodarila.";
  if (action === "resources" && grantDebugResources(state.inventory)) {
    message = "Debug: pridané všetky suroviny.";
    updateInventoryUI();
  } else if (action === "infinite-inventory") {
    const nextEnabled = !debugInfiniteInventory;
    if (setDebugInfiniteInventory(state.inventory, nextEnabled)) {
      debugInfiniteInventory = nextEnabled;
      const button = debugPanel.querySelector('[data-debug-action="infinite-inventory"]');
      button.textContent = "Nekonečný inventár: " + (debugInfiniteInventory ? "ZAP" : "VYP");
      button.setAttribute("aria-pressed", String(debugInfiniteInventory));
      message = debugInfiniteInventory
        ? "Debug: kapacitný limit batohu vypnutý."
        : "Debug: obnovený limit batohu " + state.inventory.capacity + " kg.";
      updateInventoryUI();
    } else {
      message = "Nekonečný inventár sa nepodarilo prepnúť.";
    }
  } else if (action === "time" && toggleDebugTime(state)) {
    message = "Debug: čas prepnutý na " + (state.worldTime % 1200 < 600 ? "deň." : "noc.");
  } else if (action === "heal" && healDebugPlayer(state.player)) {
    message = "Debug: postava obnovená.";
    updateNeedsUI();
  } else if (action === "teleport" && teleportDebugPlayerToSpawn(state)) {
    message = "Debug: presun na stred ostrova.";
  }
  saveSafely();
  toast(message);
});

document.addEventListener("toggle-stealth", () => {
  state.player.stealth = !state.player.stealth;
  document.querySelector("#stealth").classList.toggle("selected", state.player.stealth);
  toast(state.player.stealth ? "Plíženie zapnuté" : "Plíženie vypnuté");
});

document.querySelectorAll(".slot").forEach((element) => {
  let touchStartY = null;
  element.addEventListener("pointerdown", (event) => {
    touchStartY = event.clientY;
  });
  element.addEventListener("pointerup", (event) => {
    if (touchStartY === null) return;
    const swipeDistance = touchStartY - event.clientY;
    touchStartY = null;
    if (swipeDistance < 34) return;
    activeHotbarSlot = Number(element.dataset.slot);
    const result = useHotbarItem(state, state.hotbar, activeHotbarSlot);
    if (!result.ok) {
      toast(result.reason === "not_usable"
        ? "Tento predmet zatiaľ nemá použiteľnú funkciu."
        : "V tomto slote nie je použiteľný predmet.");
      updateHotbarUI();
      return;
    }
    toast("Zjedol si: " + ITEM_DATA[result.item].name + ".");
    updateHotbarUI();
    updateInventoryUI();
    saveSafely();
  });
  element.addEventListener("pointercancel", () => { touchStartY = null; });
  element.addEventListener("click", () => {
    activeHotbarSlot = Number(element.dataset.slot);
    updateHotbarUI();
    const itemId = state.hotbar[activeHotbarSlot];
    toast(itemId ? "Vybraný slot: " + ITEM_DATA[itemId].name : "Vybraný prázdny slot.");
  });
});

const BUILDING_ERRORS = {
  out_of_reach: "Miesto je mimo 12-dlaždicového dosahu kamery.",
  not_land: "Tento diel potrebuje pevnú zem.",
  not_water: "Plť musí byť na vode.",
  raft_requires_shore: "Plť musí nadväzovať na pobrežie.",
  not_shoreline: "Krabia pasca patrí na okraj pobrežia.",
  occupied: "Na tomto mieste už niečo stojí.",
  needs_foundation: "Najprv postav podlahu.",
  edge_occupied: "Na tejto hrane už je stena alebo dvere.",
  roof_exists: "Na tejto podlahe už je strecha.",
  chest_exists: "Na tejto podlahe už je truhlica.",
  missing_materials: "Chýbajú suroviny v batohu alebo truhliciach."
};

function getSelectedBuildEntry() {
  return Object.values(BUILD_CATALOG).flat().find((entry) => entry.id === selectedBuildId) || BUILD_CATALOG.base[0];
}

function updateBuildCatalogUI() {
  const keys = {};
  for (const entries of Object.values(BUILD_CATALOG)) {
    for (const entry of entries) for (const id of Object.keys(entry.cost || {})) keys[id] = 1;
  }
  const materials = getBuildMaterials(state, keys);
  const categories = document.querySelector("#build-categories");
  const cards = document.querySelector("#build-cards");
  setBuildCategoryTabs(categories, buildCategory, BUILD_CATEGORY_LABELS, (next) => {
    buildCategory = next;
    selectedBuildId = BUILD_CATALOG[next][0]?.id || "";
    updateBuildCatalogUI();
    refreshBuildPreview();
  });
  renderBuildCatalog(cards, buildCategory, BUILD_CATALOG, materials, (id) => {
    selectedBuildId = id;
    selectedBuildPiece = null;
    updateBuildCatalogUI();
    refreshBuildPreview();
  });
  cards.querySelectorAll("[data-build-select]").forEach((button) => {
    button.classList.toggle("selected", button.dataset.buildSelect === selectedBuildId);
  });
}

function clampBuildCamera() {
  if (!state.cameraTarget) return;
  const dx = state.cameraTarget.x - state.player.x;
  const dy = state.cameraTarget.y - state.player.y;
  const distance = Math.hypot(dx, dy);
  if (distance > 12) {
    state.cameraTarget.x = state.player.x + dx / distance * 12;
    state.cameraTarget.y = state.player.y + dy / distance * 12;
  }
  state.cameraTarget.x = Math.max(0, Math.min(state.island.size - 1, state.cameraTarget.x));
  state.cameraTarget.y = Math.max(0, Math.min(state.island.size - 1, state.cameraTarget.y));
}

function panBuildCamera(screenDX, screenDY) {
  if (!state.cameraTarget) return;
  const zoom = clampCameraZoom(state.cameraZoom);
  const worldDX = (screenDY / (TILE_H / 2) + screenDX / (TILE_W / 2)) / (2 * zoom);
  const worldDY = (screenDY / (TILE_H / 2) - screenDX / (TILE_W / 2)) / (2 * zoom);
  state.cameraTarget.x -= worldDX;
  state.cameraTarget.y -= worldDY;
  clampBuildCamera();
}

function tileFromPointer(event) {
  const rect = canvas.getBoundingClientRect();
  const camera = state.cameraTarget || state.player;
  return fromScreen(
    event.clientX - rect.left - rect.width / 2,
    event.clientY - rect.top - rect.height / 2,
    camera.x, camera.y, clampCameraZoom(state.cameraZoom)
  );
}

function refreshBuildPreview(x = null, y = null) {
  const entry = getSelectedBuildEntry();
  let targetX = Number.isFinite(x) ? Math.round(x) : Math.round(state.cameraTarget?.x ?? state.player.x);
  let targetY = Number.isFinite(y) ? Math.round(y) : Math.round(state.cameraTarget?.y ?? state.player.y);
  if (entry.type === "raft") {
    const raft = state.placedObjects.find((object) => object.type === "raft");
    if (raft) {
      const width = raft.width || raft.size || 2;
      const height = raft.height || raft.size || 2;
      const dx = targetX - (raft.x + width / 2);
      const dy = targetY - (raft.y + height / 2);
      if (Math.hypot(dx, dy) <= Math.max(width, height) + 4 && Math.abs(dx) >= Math.abs(dy)) {
        targetX = dx >= 0 ? raft.x + width : raft.x - 2;
        targetY = raft.y;
      } else if (Math.hypot(dx, dy) <= Math.max(width, height) + 4) {
        targetX = raft.x;
        targetY = dy >= 0 ? raft.y + height : raft.y - 2;
      }
    }
  }
  const plan = getBuildSelectionPlan(entry, targetX, targetY, buildingRotation);
  const result = getBuildPlanPreview(state, plan);
  buildPreview = { ...result, x: targetX, y: targetY, type: entry.type || entry.template || entry.id, rotation: buildingRotation, plan };
  state.buildPreview = buildPreview;
  state.buildLinePreview = null;
  selectedBuildPiece = null;
  state.buildUpgradePreview = null;
  const info = document.querySelector("#build-info");
  if (info) info.textContent = result.valid
    ? "PÔDORYS PRIPRAVENÝ · " + (entry.label || entry.id)
    : BUILDING_ERRORS[result.reason] || "Toto miesto nie je vhodné.";
  document.querySelector("#build-place").disabled = !result.valid;
  document.querySelector("#build-demolish").disabled = true;
  document.querySelector("#build-demolish").textContent = "🗑 ZBÚRAŤ / VYLEPŠIŤ";
}

function selectBuildTarget(tile) {
  if (!tile) return;
  const existing = state.buildings.filter((piece) => piece.x === tile.x && piece.y === tile.y)
    .sort((a, b) => ({ roof: 0, chest: 1, door: 2, wall: 3, foundation: 4 }[a.type] ?? 9) -
      ({ roof: 0, chest: 1, door: 2, wall: 3, foundation: 4 }[b.type] ?? 9))[0];
  if (existing) {
    selectedBuildPiece = existing;
    buildPreview = null;
    state.buildPreview = null;
    state.buildUpgradePreview = { x: existing.x, y: existing.y, valid: true };
    const upgrade = getBuildingUpgradePreview(state, existing.id);
    const hasAttachedParts = existing.type === "foundation" && state.buildings.some((piece) =>
      piece.id !== existing.id && piece.x === existing.x && piece.y === existing.y &&
      ["wall", "door", "roof", "chest"].includes(piece.type));
    const button = document.querySelector("#build-demolish");
    button.disabled = !upgrade.valid && hasAttachedParts;
    button.textContent = upgrade.valid ? "⬆ VYLEPŠIŤ" : "🗑 ZBÚRAŤ · VRÁTIŤ 50 %";
    document.querySelector("#build-place").disabled = true;
    document.querySelector("#build-info").textContent = upgrade.valid
      ? "Vybraný diel možno spevniť."
      : hasAttachedParts
        ? "Najprv rozober steny, dvere, strechu a truhlicu na tejto podlahe."
        : "Vybraný diel · rozobratie vráti 50 % základných surovín.";
    return;
  }
  const placed = state.placedObjects.find((object) => {
    if (object.type !== "raft") return object.x === tile.x && object.y === tile.y;
    const width = object.width || object.size || 2;
    const height = object.height || object.size || 2;
    return tile.x >= object.x && tile.x < object.x + width && tile.y >= object.y && tile.y < object.y + height;
  });
  if (placed) {
    selectedBuildPiece = placed;
    buildPreview = null;
    state.buildPreview = null;
    state.buildUpgradePreview = null;
    const occupiedRaft = placed.type === "raft" && state.activeRaftId === placed.id;
    document.querySelector("#build-demolish").disabled = occupiedRaft;
    document.querySelector("#build-demolish").textContent = "🗑 ZBÚRAŤ · VRÁTIŤ 50 %";
    document.querySelector("#build-place").disabled = true;
    document.querySelector("#build-info").textContent = occupiedRaft
      ? "Najprv vystúp z plte, potom ju môžeš rozobrať."
      : "Vybraný objekt · vráti sa 50 % použitých surovín.";
    return;
  }
  refreshBuildPreview(tile.x, tile.y);
}

function setBuildMode(enabled) {
  buildMode = Boolean(enabled);
  document.body.classList.toggle("build-mode", buildMode);
  document.querySelector("#build-panel").hidden = !buildMode;
  document.querySelector("#build-done").hidden = !buildMode;
  document.querySelector("#build-camera-tools").hidden = !buildMode;
  setBuildButtonState(document.querySelector("#build-toggle"), buildMode);
  if (buildMode) {
    let facing = state.player.facing;
    if (!facing || !Number.isFinite(facing.x) || !Number.isFinite(facing.y) || Math.hypot(facing.x, facing.y) < 0.01) {
      facing = { x: 0, y: 1 };
    }
    const facingLength = Math.hypot(facing.x, facing.y);
    facing = { x: facing.x / facingLength, y: facing.y / facingLength };
    state.cameraTarget = { x: state.player.x + facing.x * 3, y: state.player.y + facing.y * 3 };
    clampBuildCamera();
    buildingRotation = 0;
    buildCategory = "base";
    selectedBuildId = "foundation";
    updateBuildCatalogUI();
    refreshBuildPreview(
      Math.round(state.player.x + facing.x * 2),
      Math.round(state.player.y + facing.y * 2)
    );
  } else {
    state.cameraTarget = null;
    state.buildPreview = null;
    state.buildUpgradePreview = null;
    state.buildLinePreview = null;
    buildPreview = null;
    selectedBuildPiece = null;
    buildGesture = null;
    buildPointers.clear();
  }
}

document.querySelector("#build-toggle").addEventListener("click", () => setBuildMode(!buildMode));
document.querySelector("#build-done").addEventListener("click", () => setBuildMode(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && buildMode) {
    setBuildMode(false);
    document.querySelector("#build-toggle").focus();
  }
});
document.querySelector("#build-zoom-in").addEventListener("click", () => {
  state.cameraZoom = clampCameraZoom(state.cameraZoom + 0.12);
});
document.querySelector("#build-zoom-out").addEventListener("click", () => {
  state.cameraZoom = clampCameraZoom(state.cameraZoom - 0.12);
});
document.querySelector("#build-rotate").addEventListener("click", () => {
  buildingRotation = (buildingRotation + 1) % 4;
  if (buildPreview) refreshBuildPreview(buildPreview.x, buildPreview.y);
});
document.querySelector("#build-place").addEventListener("click", () => {
  if (!buildMode || !buildPreview?.valid || !buildPreview.plan) return;
  const result = placeBuildPlan(state, buildPreview.plan);
  if (!result.ok) {
    document.querySelector("#build-info").textContent = BUILDING_ERRORS[result.reason] || "Stavba sa nepodarila.";
    document.querySelector("#build-place").disabled = true;
    return;
  }
  saveSafely();
  audioSynth.play("build");
  updateInventoryUI();
  toast("Stavba úspešne umiestnená.");
  const nextTile = buildPreview.plan.tiles[0];
  refreshBuildPreview(nextTile.x + 1, nextTile.y);
});

document.querySelector("#build-demolish").addEventListener("click", () => {
  if (!buildMode || !selectedBuildPiece) return;
  if (selectedBuildPiece.id.startsWith("placed-")) {
    const result = demolishPlacedObject(state, selectedBuildPiece.id);
    if (!result.ok) toast(result.reason === "raft_occupied" ? "Najprv vystúp z plte." : "Objekt sa nepodarilo rozobrať.");
    else toast("Objekt rozobratý · vrátené suroviny: " +
      (Object.entries(result.refund).map(([id, amount]) => amount + "× " + ITEM_DATA[id].name).join(", ") || "žiadne"));
  } else {
    const upgrade = getBuildingUpgradePreview(state, selectedBuildPiece.id);
    if (upgrade.valid) {
      const result = upgradeBuildingPiece(state, selectedBuildPiece.id);
      if (!result.ok) toast("Vylepšenie sa nepodarilo.");
      else toast("Diel bol spevnený.");
    } else {
      const result = demolishBuildingPiece(state, selectedBuildPiece.id);
      if (!result.ok) toast("Diel sa nepodarilo rozobrať.");
      else toast("Diel rozobratý · vrátené suroviny: " +
        (Object.entries(result.refund).map(([id, amount]) => amount + "× " + ITEM_DATA[id].name).join(", ") || "žiadne"));
    }
  }
  saveSafely();
  audioSynth.play("demolish");
  updateInventoryUI();
  refreshBuildPreview(selectedBuildPiece.x, selectedBuildPiece.y);
});

const pinchPointers = new Map();
let pinchStartDistance = 0;
let pinchStartZoom = 1;
canvas.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  if (!buildMode) {
    if (event.pointerType !== "touch" || pinchPointers.size >= 2) return;
    pinchPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pinchPointers.size === 2) {
      const points = [...pinchPointers.values()];
      pinchStartDistance = Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y);
      pinchStartZoom = clampCameraZoom(state.cameraZoom);
      event.preventDefault();
    }
    return;
  }
  buildPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  buildGesture = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, lastX: event.clientX, lastY: event.clientY, moved: false };
  if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
  if (buildPointers.size === 2) {
    const points = [...buildPointers.values()];
    buildPinchDistance = Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y);
    buildPinchZoom = clampCameraZoom(state.cameraZoom);
    buildGesture.moved = true;
    event.preventDefault();
  }
});

canvas.addEventListener("pointermove", (event) => {
  if (!buildMode) {
    if (!pinchPointers.has(event.pointerId)) return;
    pinchPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pinchPointers.size !== 2) return;
    const points = [...pinchPointers.values()];
    const distance = Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y);
    if (pinchStartDistance > 0 && distance > 0) {
      state.cameraZoom = getPinchZoom(pinchStartZoom, pinchStartDistance, distance);
      event.preventDefault();
    }
    return;
  }
  if (!buildPointers.has(event.pointerId)) return;
  buildPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (buildPointers.size === 2) {
    const points = [...buildPointers.values()];
    const distance = Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y);
    if (buildPinchDistance > 0 && distance > 0) state.cameraZoom = getPinchZoom(buildPinchZoom, buildPinchDistance, distance);
    if (buildGesture) buildGesture.moved = true;
    event.preventDefault();
    return;
  }
  if (!buildGesture || buildGesture.pointerId !== event.pointerId) return;
  const total = Math.hypot(event.clientX - buildGesture.startX, event.clientY - buildGesture.startY);
  if (total > 7) {
    buildGesture.moved = true;
    panBuildCamera(event.clientX - buildGesture.lastX, event.clientY - buildGesture.lastY);
  }
  buildGesture.lastX = event.clientX;
  buildGesture.lastY = event.clientY;
  if (buildGesture.moved) event.preventDefault();
});

const endBuildPointer = (event) => {
  if (!buildMode) {
    pinchPointers.delete(event.pointerId);
    if (pinchPointers.size < 2) pinchStartDistance = 0;
    return;
  }
  const gesture = buildGesture;
  buildPointers.delete(event.pointerId);
  if (event.type === "pointerup" && gesture && gesture.pointerId === event.pointerId && !gesture.moved) {
    const tile = tileFromPointer(event);
    selectBuildTarget(tile);
  }
  if (gesture?.pointerId === event.pointerId) buildGesture = null;
  if (buildPointers.size < 2) buildPinchDistance = 0;
};
canvas.addEventListener("pointerup", endBuildPointer);
canvas.addEventListener("pointercancel", endBuildPointer);
canvas.addEventListener("lostpointercapture", endBuildPointer);

function frame(now) {
  if (gamePaused) {
    requestAnimationFrame(frame);
    return;
  }
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  state.worldTime += dt;
  advanceTutorialTime(state.tutorial, dt);
  autosaveElapsed += dt;
  if (debugEnabled && !debugPanel.hidden) updateTutorialMetricsUI();

  const { input, keys } = controls;
  const inventoryOpen = !document.querySelector("#inventory-screen").hidden;
  const debugOpen = debugEnabled && !debugPanel.hidden;
  const storageOpen = !document.querySelector("#storage-screen").hidden;
  const craftingOpen = !craftScreen.hidden;
  const mapOpen = !mapPanel.hidden;
  const radialOpen = !radialMenu.hidden;
  const uiOpen = isGameplayInputBlocked({
    inventoryOpen, craftingOpen, mapOpen, storageOpen, debugOpen, radialOpen, buildMode,
    campfireOpen: !campfireScreen.hidden
  });
  const intent = getMovementIntent(input, keys, uiOpen);
  const cameraIntent = buildMode ? getMovementIntent(input, keys, false) : null;
  const { x, y, movementAmount, sprinting } = intent;
  const speed = getMovementSpeed(state.player.speed, {
    stealth: state.player.stealth,
    sprinting
  }) * movementAmount;

  dodgeCooldown = Math.max(0, dodgeCooldown - dt);
  if (uiOpen) {
    dodgeRemaining = 0;
    dodgeLatch = input.dodge;
  } else {
    if (intent.dodge && !dodgeLatch && dodgeCooldown === 0) {
      dodgeRemaining = 0.18;
      dodgeCooldown = 1.1;
      dodgeDirection = movementAmount > 0.05 ? { x, y } : state.player.facing;
    }
    dodgeLatch = intent.dodge;
  }

  let movement;
  const activeRaft = getActiveRaft(state);
  if (buildMode) {
    if (cameraIntent && cameraIntent.movementAmount > 0.05 && state.cameraTarget) {
      const panSpeed = 7 * dt * cameraIntent.movementAmount;
      state.cameraTarget.x += cameraIntent.x * panSpeed;
      state.cameraTarget.y += cameraIntent.y * panSpeed;
      clampBuildCamera();
    }
    movement = { x: state.player.x, y: state.player.y };
  } else if (activeRaft) {
    dodgeRemaining = 0;
    if (movementAmount > 0.05) {
      moveRaft(state, activeRaft, x * RAFT_SPEED * dt, y * RAFT_SPEED * dt);
      state.player.facing = { x, y };
    }
    const raftDimensions = getRaftDimensions(activeRaft);
    const raftCenterX = activeRaft.x + raftDimensions.width / 2;
    const raftCenterY = activeRaft.y + raftDimensions.height / 2;
    state.player.x = raftCenterX;
    state.player.y = raftCenterY;
    movement = { x: raftCenterX, y: raftCenterY };
  } else if (dodgeRemaining > 0) {
    const dashDt = Math.min(dt, dodgeRemaining);
    const dash = getDodgeStep(dodgeDirection, state.player.speed, dashDt);
    movement = resolveBuildingMovement(state.island, state.buildings, state.player.x, state.player.y, dash.x, dash.y);
    dodgeRemaining = Math.max(0, dodgeRemaining - dt);
  } else {
    movement = resolveBuildingMovement(
      state.island, state.buildings,
      state.player.x, state.player.y,
      x * speed * dt, y * speed * dt
    );
  }

  state.player.x = movement.x;
  state.player.y = movement.y;
  if (!buildMode && movementAmount > 0.05 && !activeRaft) state.player.facing = { x, y };
  if (!buildMode && movementAmount > 0.12 && !activeRaft) {
    state.visualEffects.footprintElapsed += dt;
    if (state.visualEffects.footprintElapsed >= 0.32) {
      const px = Math.round(state.player.x);
      const py = Math.round(state.player.y);
      const tile = state.island.tiles.find((entry) => entry.x === px && entry.y === py);
      const wetSand = tile?.type === "sand" && [[1,0],[-1,0],[0,1],[0,-1]]
        .some(([dx,dy]) => !state.island.landKeys.has((px + dx) + "," + (py + dy)));
      if (wetSand) {
        state.visualEffects.footprints.push({
          x: state.player.x, y: state.player.y, facing: { ...state.player.facing }, time: state.worldTime
        });
      }
      state.visualEffects.footprintElapsed = 0;
    }
  }
  if (activeRaft && movementAmount > 0.12) {
    state.visualEffects.wakeElapsed += dt;
    if (state.visualEffects.wakeElapsed >= 0.16) {
      const dimensions = getRaftDimensions(activeRaft);
      state.visualEffects.wakes.push({
        x: activeRaft.x + dimensions.width / 2 - x * 0.55,
        y: activeRaft.y + dimensions.height / 2 - y * 0.55,
        dx: x, dy: y, time: state.worldTime
      });
      state.visualEffects.wakeElapsed = 0;
    }
  }
  const newlyExplored = revealNearbyTiles(state);
  const discoveries = discoverNearbyLandmarks(state);
  if (discoveries.length) {
    for (const landmark of discoveries) toast("Objavil si orientačný bod: " + landmark.name + ".");
  }
  if (discoveries.length || newlyExplored > 0) saveSafely();

  if (!mapPanel.hidden) {
    mapRefreshElapsed += dt;
    if (mapRefreshElapsed >= MAP_REFRESH_INTERVAL || discoveries.length > 0) {
      updateIslandMap();
      mapRefreshElapsed = 0;
    }
  }

  const campfireUpdate = updateCampfires(state, dt);
  if (campfireUpdate.extinguished > 0) {
    saveSafely();
    if (activeCampfire) updateCampfireUI();
  }
  if (!campfireScreen.hidden) {
    campfireUiElapsed += dt;
    if (campfireUiElapsed >= 0.5) { updateCampfireUI(); campfireUiElapsed = 0; }
  }
  const healthBeforeNeeds = state.player.health;
  updateNeeds(state.player, dt, getCampfireWarmth(state.player, state.placedObjects));
  if (state.player.health < healthBeforeNeeds) {
    state.visualEffects.damageUntil = state.worldTime + 0.22;
    state.visualEffects.cameraShakeUntil = state.worldTime + 0.18;
  }
  audioAmbientElapsed += dt;
  if (audioAmbientElapsed >= 0.18) {
    const px = Math.round(state.player.x);
    const py = Math.round(state.player.y);
    let waterProximity = 0;
    for (let radius = 0; radius <= 3; radius += 1) {
      let found = false;
      for (let dx = -radius; dx <= radius; dx += 1) {
        for (let dy = -radius; dy <= radius; dy += 1) {
          if (Math.abs(dx) !== radius && Math.abs(dy) !== radius) continue;
          if (state.island.landKeys.has((px + dx) + "," + (py + dy))) continue;
          found = true;
          break;
        }
        if (found) break;
      }
      if (found) { waterProximity = 1 - radius / 4; break; }
    }
    audioSynth.updateAmbient({ water: waterProximity });
    audioAmbientElapsed = 0;
  }
  if (!uiOpen && input.action && !actionLatch) {
    interact();
    actionLatch = true;
  }
  if (!input.action) actionLatch = false;

  if (autosaveElapsed >= 15) {
    saveSafely();
    autosaveElapsed = 0;
  }

  render(ctx, canvas, state);
  updateContextActionUI();
  updateClockUI();
  updateNeedsUI();
  requestAnimationFrame(frame);
}

if (saved) toast("Pokračuješ v uloženej hre.");
else toast("Vitaj na ostrove. Zbieraj suroviny.");
updateInventoryUI();
updateHotbarUI();
updateContextActionUI();
updateTutorialUI();
updateNeedsUI();
updateClockUI();
requestAnimationFrame(frame);
