import { FLOOR_HEIGHT_PX } from "../math/isometric.js";

const DAYLIGHT_KEYFRAMES = [
  { hours: 0, phase: "night", rgb: [10, 18, 38], ambientAlpha: 0.56, sunlight: 0.08, shadowX: -3.2, shadowY: 1.8, shadowAlpha: 0.08 },
  { hours: 5, phase: "dawn", rgb: [14, 24, 48], ambientAlpha: 0.52, sunlight: 0.14, shadowX: -5.2, shadowY: 2.2, shadowAlpha: 0.10 },
  { hours: 6.5, phase: "dawn", rgb: [224, 132, 82], ambientAlpha: 0.22, sunlight: 0.52, shadowX: -6.2, shadowY: 2.5, shadowAlpha: 0.20 },
  { hours: 8.5, phase: "day", rgb: [255, 224, 178], ambientAlpha: 0.04, sunlight: 0.88, shadowX: -3.6, shadowY: 2.2, shadowAlpha: 0.24 },
  { hours: 13, phase: "day", rgb: [255, 250, 238], ambientAlpha: 0.0, sunlight: 1.0, shadowX: 2.4, shadowY: 2.1, shadowAlpha: 0.26 },
  { hours: 17, phase: "day", rgb: [255, 214, 160], ambientAlpha: 0.05, sunlight: 0.84, shadowX: 4.8, shadowY: 2.4, shadowAlpha: 0.24 },
  { hours: 18.75, phase: "dusk", rgb: [204, 92, 68], ambientAlpha: 0.28, sunlight: 0.42, shadowX: 6.4, shadowY: 2.7, shadowAlpha: 0.18 },
  { hours: 20.5, phase: "night", rgb: [14, 24, 48], ambientAlpha: 0.50, sunlight: 0.14, shadowX: 4.2, shadowY: 2.1, shadowAlpha: 0.09 },
  { hours: 24, phase: "night", rgb: [10, 18, 38], ambientAlpha: 0.56, sunlight: 0.08, shadowX: -3.2, shadowY: 1.8, shadowAlpha: 0.08 }
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export function normalizeTimeOfDay(hours) {
  if (!Number.isFinite(hours)) throw new TypeError("Time of day must be a finite number");
  return ((hours % 24) + 24) % 24;
}

export function getDaylightState(hours = 13.5) {
  const h = normalizeTimeOfDay(hours);
  let from = DAYLIGHT_KEYFRAMES[0];
  let to = DAYLIGHT_KEYFRAMES[DAYLIGHT_KEYFRAMES.length - 1];
  for (let i = 0; i < DAYLIGHT_KEYFRAMES.length - 1; i += 1) {
    if (h >= DAYLIGHT_KEYFRAMES[i].hours && h <= DAYLIGHT_KEYFRAMES[i + 1].hours) {
      from = DAYLIGHT_KEYFRAMES[i];
      to = DAYLIGHT_KEYFRAMES[i + 1];
      break;
    }
  }
  const span = Math.max(1e-6, to.hours - from.hours);
  const t = smoothstep((h - from.hours) / span);
  const r = Math.round(lerp(from.rgb[0], to.rgb[0], t));
  const g = Math.round(lerp(from.rgb[1], to.rgb[1], t));
  const b = Math.round(lerp(from.rgb[2], to.rgb[2], t));
  const ambientAlpha = Number(lerp(from.ambientAlpha, to.ambientAlpha, t).toFixed(4));
  const sunlight = Number(lerp(from.sunlight, to.sunlight, t).toFixed(4));
  const nightFactor = Number(Math.max(0, Math.min(1, 1 - sunlight)).toFixed(4));

  let phase = "day";
  if (h < 5.5 || h >= 20) phase = "night";
  else if (h < 8) phase = "dawn";
  else if (h >= 17.5) phase = "dusk";

  return {
    hours: h,
    phase,
    sunlight,
    nightFactor,
    ambientRgb: [r, g, b],
    ambientColor: `rgb(${r},${g},${b})`,
    ambientAlpha,
    shadowOffsetX: Number(lerp(from.shadowX, to.shadowX, t).toFixed(3)),
    shadowOffsetY: Number(lerp(from.shadowY, to.shadowY, t).toFixed(3)),
    shadowAlpha: Number(lerp(from.shadowAlpha, to.shadowAlpha, t).toFixed(3))
  };
}

/**
 * Collects omnidirectional radial light sources from the scene.
 * Intentionally excludes any player directional cone or LOS/FOV raycasting.
 */
export function collectSceneLights(
  scene,
  timeSeconds = 0,
  { visualFloorLevel = null, includePlayerAura = true, nightFactor = 0 } = {}
) {
  if (!scene) return [];
  const lights = [];

  if (Array.isArray(scene.objects)) {
    for (let i = 0; i < scene.objects.length; i += 1) {
      const obj = scene.objects[i];
      if (!obj || obj.type !== "campfire") continue;
      const flicker =
        Math.sin(timeSeconds * 7.3 + obj.x * 1.9) * 0.06 +
        Math.cos(timeSeconds * 11.1 + obj.y * 2.3) * 0.04;
      lights.push({
        id: `campfire-${i}`,
        kind: "campfire",
        x: obj.x,
        y: obj.y,
        elevation: obj.elevation ?? 0,
        wz: 11,
        floorLevel: 0,
        radiusPx: 126 * (1 + flicker * 0.45),
        intensity: Math.max(0.5, Math.min(1, 0.92 + flicker)),
        rgb: [255, 174, 88]
      });
    }
  }

  const building = scene.building;
  const buildingVisible = scene.buildingVisible !== false;
  if (building && buildingVisible && Array.isArray(building.lights)) {
    for (const light of building.lights) {
      if (!light) continue;
      const floorLevel = light.floorLevel ?? 0;
      if (scene.isInsideBuilding && visualFloorLevel !== null && floorLevel > visualFloorLevel) {
        continue;
      }
      if (Number.isFinite(light.currentAlpha) && light.currentAlpha <= 0.05) {
        continue;
      }
      const visibilityScale = Number.isFinite(light.currentAlpha) ? light.currentAlpha : 1;
      lights.push({
        id: `room-light-${light.id ?? lights.length}`,
        kind: "room-light",
        x: light.x,
        y: light.y,
        elevation: light.terrainElevation ?? building.terrainElevation ?? 0,
        wz: floorLevel * FLOOR_HEIGHT_PX + 14,
        floorLevel,
        radiusPx: (light.radius ?? 3) * 34,
        intensity: Math.max(0.2, Math.min(1, (light.intensity ?? 0.65) * visibilityScale)),
        rgb: [255, 218, 146]
      });
    }
  }

  if (includePlayerAura && scene.player && nightFactor > 0.15) {
    const strength = Math.min(0.85, (nightFactor - 0.15) / 0.77 * 0.85);
    lights.push({
      id: "player-lantern",
      kind: "player-aura",
      x: scene.player.x,
      y: scene.player.y,
      elevation: scene.player.elevation ?? 0,
      wz: (scene.player.wz ?? 0) + 12,
      floorLevel: scene.player.floorLevel ?? 0,
      radiusPx: 112,
      intensity: strength,
      rgb: [255, 224, 172]
    });
  }

  return lights;
}

export class LightingLayer {
  constructor({ scale = 0.25, canvasFactory = null } = {}) {
    if (!Number.isFinite(scale) || scale <= 0 || scale > 1) {
      throw new RangeError("LightingLayer scale must be in (0, 1]");
    }
    this.scale = scale;
    this.canvasFactory = canvasFactory;
    this.canvas = null;
    this.context = null;
    this._point = { x: 0, y: 0 };
    this.lastLightCount = 0;
  }

  ensureSurface(width, height) {
    const targetW = Math.max(1, Math.round(width * this.scale));
    const targetH = Math.max(1, Math.round(height * this.scale));
    if (!this.canvas) {
      if (typeof this.canvasFactory === "function") {
        this.canvas = this.canvasFactory(targetW, targetH);
      } else if (typeof document !== "undefined") {
        this.canvas = document.createElement("canvas");
      }
      if (!this.canvas) return null;
      this.context = this.canvas.getContext("2d");
    }
    if (this.canvas.width !== targetW) this.canvas.width = targetW;
    if (this.canvas.height !== targetH) this.canvas.height = targetH;
    return this.context;
  }

  render(targetCtx, camera, width, height, daylightState, lights = []) {
    if (!targetCtx || !camera || width <= 0 || height <= 0 || !daylightState) {
      this.lastLightCount = 0;
      return 0;
    }

    const zoom = camera.zoom ?? 1;
    const ambientAlpha = daylightState.ambientAlpha ?? 0;
    const nightFactor = daylightState.nightFactor ?? 0;
    const visibleLights = [];

    for (let i = 0; i < lights.length; i += 1) {
      const light = lights[i];
      const screen = camera.worldToScreenWZInto(
        this._point,
        light.x,
        light.y,
        light.elevation ?? 0,
        light.wz ?? 0
      );
      const radius = Math.max(1, (light.radiusPx ?? 80) * zoom);
      if (
        screen.x + radius < 0 ||
        screen.x - radius > width ||
        screen.y + radius < 0 ||
        screen.y - radius > height
      ) {
        continue;
      }
      visibleLights.push({
        x: screen.x,
        y: screen.y,
        radius,
        intensity: light.intensity ?? 0.7,
        rgb: light.rgb ?? [255, 214, 140],
        kind: light.kind ?? "point"
      });
    }

    this.lastLightCount = visibleLights.length;

    if (ambientAlpha > 0.01) {
      const lightCtx = this.ensureSurface(width, height);
      if (lightCtx) {
        const lw = this.canvas.width;
        const lh = this.canvas.height;
        const [r, g, b] = daylightState.ambientRgb ?? [10, 18, 38];

        lightCtx.save();
        lightCtx.globalCompositeOperation = "source-over";
        lightCtx.clearRect(0, 0, lw, lh);
        lightCtx.fillStyle = `rgba(${r},${g},${b},${ambientAlpha.toFixed(3)})`;
        lightCtx.fillRect(0, 0, lw, lh);

        if (visibleLights.length > 0) {
          lightCtx.globalCompositeOperation = "destination-out";
          for (let i = 0; i < visibleLights.length; i += 1) {
            const l = visibleLights[i];
            const sx = l.x * this.scale;
            const sy = l.y * this.scale;
            const sr = Math.max(0.5, l.radius * this.scale);
            const grad = lightCtx.createRadialGradient(sx, sy, sr * 0.08, sx, sy, sr);
            grad.addColorStop(0, `rgba(0,0,0,${Math.min(1, l.intensity).toFixed(3)})`);
            grad.addColorStop(0.55, `rgba(0,0,0,${Math.min(1, l.intensity * 0.52).toFixed(3)})`);
            grad.addColorStop(1, "rgba(0,0,0,0)");
            lightCtx.fillStyle = grad;
            lightCtx.beginPath();
            lightCtx.arc(sx, sy, sr, 0, Math.PI * 2);
            lightCtx.fill();
          }
        }
        lightCtx.restore();

        targetCtx.save();
        targetCtx.imageSmoothingEnabled = true;
        targetCtx.drawImage(this.canvas, 0, 0, width, height);
        targetCtx.restore();
      }
    }

    if (visibleLights.length > 0) {
      targetCtx.save();
      targetCtx.globalCompositeOperation = "lighter";
      for (let i = 0; i < visibleLights.length; i += 1) {
        const l = visibleLights[i];
        if (l.kind === "player-aura" && nightFactor < 0.22) continue;
        const baseGlow = l.kind === "campfire"
          ? 0.14 + 0.1 * nightFactor
          : l.kind === "room-light"
            ? 0.1 + 0.1 * nightFactor
            : 0.08 * nightFactor;
        const alpha = Math.min(0.24, baseGlow * l.intensity);
        if (alpha <= 0.008) continue;
        const [r, g, b] = l.rgb;
        const glowRadius = l.radius * 0.72;
        const grad = targetCtx.createRadialGradient(l.x, l.y, glowRadius * 0.05, l.x, l.y, glowRadius);
        grad.addColorStop(0, `rgba(${r},${g},${b},${alpha.toFixed(3)})`);
        grad.addColorStop(0.5, `rgba(${r},${g},${b},${(alpha * 0.42).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        targetCtx.fillStyle = grad;
        targetCtx.beginPath();
        targetCtx.arc(l.x, l.y, glowRadius, 0, Math.PI * 2);
        targetCtx.fill();
      }
      targetCtx.restore();
    }

    return visibleLights.length;
  }

  dispose() {
    if (this.canvas) {
      this.canvas.width = 0;
      this.canvas.height = 0;
    }
    this.canvas = null;
    this.context = null;
  }
}
