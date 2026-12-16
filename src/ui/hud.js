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

export function setContextActionLabel(button, label) {
  const labelNode = button.querySelector("[data-action-label]");
  if (!labelNode) return false;
  labelNode.textContent = String(label);
  return true;
}
