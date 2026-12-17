export function toggleHudVisibility(root, button) {
  const hidden = root.classList.toggle("hud-hidden");
  button.setAttribute("aria-pressed", String(hidden));
  button.setAttribute("aria-label", hidden ? "Zobraziť HUD" : "Skryť HUD");
  button.title = hidden ? "Zobraziť herné rozhranie" : "Skryť herné rozhranie";
  return hidden;
}

export function setRadialMenuOpen(menu, button, open) {
  const isOpen = Boolean(open);
  menu.hidden = !isOpen;
  button.setAttribute("aria-expanded", String(isOpen));
  return isOpen;
}

export function setBuildButtonState(button, open) {
  if (!button) return false;
  const isOpen = Boolean(open);
  const label = button.querySelector("span");
  button.classList.toggle("selected", isOpen);
  button.setAttribute("aria-pressed", String(isOpen));
  button.setAttribute("aria-label", isOpen ? "Zavrieť režim stavby" : "Otvoriť režim stavby");
  button.title = isOpen ? "Zavrieť stavbu" : "Stavať";
  if (label) label.textContent = isOpen ? "ZAVRIEŤ" : "STAVBA";
  return true;
}

export function temperatureIndexToCelsius(value) {
  if (!Number.isFinite(value)) return 25;
  const normalized = Math.max(0, Math.min(100, value));
  return Math.round(normalized * 0.4 - 5);
}

export function isGameplayInputBlocked({ inventoryOpen = false, craftingOpen = false, mapOpen = false, storageOpen = false, debugOpen = false, radialOpen = false, buildMode = false, campfireOpen = false } = {}) {
  return Boolean(inventoryOpen || craftingOpen || mapOpen || storageOpen || debugOpen || radialOpen || buildMode || campfireOpen);
}

export function setContextActionLabel(button, label) {
  const labelNode = button.querySelector("[data-action-label]");
  if (!labelNode) return false;
  labelNode.textContent = String(label);
  return true;
}
