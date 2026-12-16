const ORDER = ["stone_axe", "spear", "campfire", "raft"];
const OBJECTIVES = {
  stone_axe: { title: "Vyrob kamennú sekeru", detail: "Potrebuješ 3 drevá a 2 kamene. Otvor batoh a vyrob sekeru." },
  spear: { title: "Vyrob oštep", detail: "Potrebuješ 2 drevá, 1 kameň a 1 vlákno. Oštep ti umožní brániť sa." },
  campfire: { title: "Postav ohnisko", detail: "Potrebuješ 4 drevá a 2 kamene. Oheň bude základom prežitia." },
  raft: { title: "Priprav prvú plť", detail: "Potrebuješ 7 drev a 4 vlákna. Vyrob plť 2×2 a ukonči úvodnú ochranu." }
};
export function createTutorial() { return { crafted: [] }; }
export function recordTutorialCraft(tutorial, recipeId) {
  if (!tutorial || !Array.isArray(tutorial.crafted) || !ORDER.includes(recipeId) || tutorial.crafted.includes(recipeId)) return false;
  tutorial.crafted.push(recipeId);
  return true;
}
export function getTutorialStatus(tutorial) {
  const crafted = Array.isArray(tutorial?.crafted) ? tutorial.crafted : [];
  const next = ORDER.find((recipeId) => !crafted.includes(recipeId));
  if (!next) return { step: ORDER.length, total: ORDER.length, complete: true, protectionActive: false, title: "Úvodná ochrana skončila", detail: "Plť je pripravená. Od tejto chvíle sa spoliehaj na vlastné schopnosti." };
  return { step: ORDER.filter((recipeId) => crafted.includes(recipeId)).length, total: ORDER.length, complete: false, protectionActive: true, title: OBJECTIVES[next].title, detail: OBJECTIVES[next].detail };
}
