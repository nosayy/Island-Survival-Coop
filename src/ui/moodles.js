const MOODLE_RULES = [
  { key: "health", threshold: 35, icon: "â¥", label: "Zdravie kritickÃ©", severity: "critical" },
  { key: "hunger", threshold: 30, icon: "ð", label: "Hlad", severity: "warning" },
  { key: "thirst", threshold: 30, icon: "ð§", label: "SmÃ€d", severity: "warning" }
];

export function getActiveMoodles(player) {
  const moodles = MOODLE_RULES
    .filter(({ key, threshold }) => Number.isFinite(player?.[key]) && player[key] <= threshold)
    .map(({ key, icon, label, severity }) => ({ key, icon, label, severity }));

  if (Number.isFinite(player?.temperature)) {
    if (player.temperature <= 25) {
      moodles.push({ key: "temperature-cold", icon: "â", label: "Podchladenie", severity: "critical" });
    } else if (player.temperature >= 90) {
      moodles.push({ key: "temperature-hot", icon: "âš", label: "Prehriatie", severity: "critical" });
    }
  }

  return moodles;
}
