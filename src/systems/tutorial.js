const ORDER = ["stone_axe", "spear", "campfire", "raft"];
const OBJECTIVES = {
  stone_axe: { title: "Vyrob kamennú sekeru", detail: "Potrebuješ 3 drevá a 2 kamene. Otvor batoh a vyrob sekeru." },
  spear: { title: "Vyrob oštep", detail: "Potrebuješ 2 drevá, 1 kameň a 1 vlákno. Oštep bude neskôr súčasťou obrany; zatiaľ si ho priprav do výbavy." },
  campfire: { title: "Postav ohnisko", detail: "Potrebuješ 4 drevá a 2 kamene. Oheň bude základom prežitia." },
  raft: { title: "Priprav prvú plť", detail: "Potrebuješ 5 kusov naplaveného dreva, 3 liany a 4 vlákna. Plť váži 8 kg; s úvodnou nosnosťou 16 kg si ju môžeš pripraviť bez odkladania celej výbavy. Jej umiestnenie a plavba prídu v M2." }
};

const validTime = (value) => Number.isFinite(value) && value >= 0;

export function createTutorial() {
  return { crafted: [], elapsedSeconds: 0, milestoneTimes: {}, raftLaunchedAt: null };
}

export function advanceTutorialTime(tutorial, deltaSeconds) {
  if (!tutorial || !validTime(tutorial.elapsedSeconds) ||
      !Number.isFinite(deltaSeconds) || deltaSeconds < 0 || deltaSeconds > 0.25) return false;
  tutorial.elapsedSeconds = Math.min(604800, tutorial.elapsedSeconds + deltaSeconds);
  return true;
}

export function recordTutorialCraft(tutorial, recipeId, elapsedSeconds = tutorial?.elapsedSeconds) {
  if (!tutorial || !Array.isArray(tutorial.crafted) || !ORDER.includes(recipeId) ||
      tutorial.crafted.includes(recipeId) || !validTime(elapsedSeconds)) return false;
  tutorial.crafted.push(recipeId);
  if (!tutorial.milestoneTimes || typeof tutorial.milestoneTimes !== "object" || Array.isArray(tutorial.milestoneTimes)) {
    tutorial.milestoneTimes = {};
  }
  tutorial.milestoneTimes[recipeId] = elapsedSeconds;
  return true;
}

export function recordTutorialRaftLaunch(tutorial, elapsedSeconds = tutorial?.elapsedSeconds) {
  if (!tutorial || !Array.isArray(tutorial.crafted) || !tutorial.crafted.includes("raft") ||
      tutorial.raftLaunchedAt !== null && tutorial.raftLaunchedAt !== undefined ||
      !validTime(elapsedSeconds)) return false;
  tutorial.raftLaunchedAt = elapsedSeconds;
  return true;
}

export function getTutorialMetrics(tutorial) {
  const elapsedSeconds = validTime(tutorial?.elapsedSeconds) ? tutorial.elapsedSeconds : 0;
  const milestoneTimes = {};
  for (const id of ORDER) {
    const value = tutorial?.milestoneTimes?.[id];
    if (validTime(value)) milestoneTimes[id] = value;
  }
  return {
    elapsedSeconds,
    milestoneTimes,
    raftLaunchedAt: validTime(tutorial?.raftLaunchedAt) ? tutorial.raftLaunchedAt : null
  };
}

export function getTutorialStatus(tutorial) {
  const crafted = Array.isArray(tutorial?.crafted) ? tutorial.crafted : [];
  const next = ORDER.find((recipeId) => !crafted.includes(recipeId));
  if (!next) return { step: ORDER.length, total: ORDER.length, complete: true, protectionActive: false, title: "Úvodná fáza skončila", detail: "Plť je pripravená. Ďalšie nebezpečenstvá už nebudú súčasťou tutoriálu." };
  return { step: ORDER.indexOf(next), total: ORDER.length, complete: false, protectionActive: true, title: OBJECTIVES[next].title, detail: OBJECTIVES[next].detail };
}
