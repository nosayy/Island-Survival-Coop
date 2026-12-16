const ORDER = ["stone_axe", "spear", "campfire", "raft"];
const OBJECTIVES = {
  stone_axe: { title: "Vyrob kamennú sekeru", detail: "Potrebuješ 3 drevá a 2 kamene. Otvor batoh a vyrob sekeru." },
  spear: { title: "Vyrob oštep", detail: "Potrebuješ 2 drevá, 1 kameň a 1 vlákno. Oštep bude neskôr súčasťou obrany; zatiaľ si ho priprav do výbavy." },
  campfire: { title: "Postav ohnisko", detail: "Potrebuješ 4 drevá a 2 kamene. Oheň bude základom prežitia." },
  raft: { title: "Priprav prvú plť", detail: "Potrebuješ 7 dreva a 4 vlákna. Plť váži 8 kg, preto pred výrobou odlož ostatnú výbavu. Jej umiestnenie a plavba prídu v M2." }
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
  if (!next) return { step: ORDER.length, total: ORDER.length, complete: true, protectionActive: false, title: "Úvodná fáza skončila", detail: "Plť je pripravená. Ďalšie nebezpečenstvá už nebudú súčasťou tutoriálu." };
  return { step: ORDER.filter((recipeId) => crafted.includes(recipeId)).length, total: ORDER.length, complete: false, protectionActive: true, title: OBJECTIVES[next].title, detail: OBJECTIVES[next].detail };
}
