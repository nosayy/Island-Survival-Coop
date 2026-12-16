const ICONS = Object.freeze({
  foundation: "▱", wall: "▥", door: "▣", window: "▣", roof: "⌂", chest: "▤", raft_log: "▱",
  campfire: "♨", crab_trap: "⌗", raft: "▰", drying_rack: "╫",
  water_collector: "♧", bed: "▰", rudder: "◢", sail: "△", anchor: "⚓",
  hut_2x2: "⌂", camp_corner: "♨", raft_2x2: "▰"
});

function materialLabel(cost, available = {}) {
  if (!cost) return "Recept sa pripravuje";
  return Object.entries(cost).map(([id, amount]) => {
    const names = { wood: "Drevo", stone: "Kameň", fiber: "Vlákno", campfire: "Ohnisko", raft: "Plť", crab_trap: "Pasca" };
    const count = available[id] ?? 0;
    return '<span class="' + (count >= amount ? "enough" : "missing") + '">' +
      amount + "× " + (names[id] || id) + "</span>";
  }).join(" · ");
}

export function renderBuildCatalog(root, category, catalog, materials, onSelect) {
  if (!root) return;
  const entries = catalog[category] || [];
  root.innerHTML = entries.map((entry) => {
    const disabled = entry.disabled === true;
    const cost = materialLabel(entry.cost, materials);
    return '<button class="build-card' + (disabled ? " unavailable" : "") +
      '" type="button" data-build-select="' + entry.id + '"' +
      (disabled ? " disabled title=\"" + entry.reason + "\"" : "") + '>' +
      '<b class="build-card-title">' + entry.label + '</b>' +
      '<span class="build-card-preview" aria-hidden="true"><svg viewBox="0 0 84 54" role="presentation">' +
      '<path d="M42 8 74 25 42 43 10 25Z" fill="#6d8d78" stroke="#c8d8c8" stroke-width="1.5"/>' +
      '<path d="M42 8 74 25 42 43 10 25Z" fill="none" stroke="#e8d8ad" stroke-width="1"/>' +
      '<text x="42" y="32" text-anchor="middle" font-size="21" fill="#f3e5c4">' + (ICONS[entry.id] || "◇") + '</text>' +
      '</svg></span>' +
      '<small class="build-card-cost">' + cost + '</small>' +
      (disabled ? '<small class="build-card-status">ČOSKORO</small>' : "") +
      '</button>';
  }).join("");
  root.querySelectorAll("[data-build-select]").forEach((button) => {
    button.addEventListener("click", () => onSelect(button.dataset.buildSelect));
  });
}

export function setBuildCategoryTabs(root, category, labels, onSelect) {
  if (!root) return;
  root.innerHTML = Object.entries(labels).map(([id, label]) =>
    '<button type="button" data-build-category="' + id + '" aria-pressed="' +
    String(id === category) + '">' + label + "</button>"
  ).join("");
  root.querySelectorAll("[data-build-category]").forEach((button) => {
    button.addEventListener("click", () => onSelect(button.dataset.buildCategory));
  });
}

export function updateBuildActionState({ info, place, demolish, preview, selectedPiece, reasonText }) {
  if (info) info.textContent = preview?.valid
    ? "UMIESTNENIE PRIPRAVENÉ"
    : reasonText?.[preview?.reason] || "Vyber miesto na mape.";
  if (place) place.disabled = !preview?.valid;
  if (demolish) demolish.disabled = !selectedPiece;
}
