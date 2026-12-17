/**
 * Unified AssetPipeline for Archipelago Engine.
 * Supports procedural surfaces (SpriteCache), standalone images,
 * sprite atlas sub-regions, anchor/dimension metadata, missing-asset
 * diagnostics, and usage-based memory release.
 */
export class AssetPipeline {
  constructor({ imageLoader = null } = {}) {
    this.assets = new Map();
    this.atlases = new Map();
    this.pendingLoads = new Map();
    this.missingAssets = new Set();
    this.failedAssets = new Map();
    this.frameCounter = 0;
    this.imageLoader = imageLoader;
  }

  nextFrame() {
    this.frameCounter += 1;
    return this.frameCounter;
  }

  mountSpriteCache(spriteCache, dimensionsByName = {}) {
    if (!spriteCache?.sprites) return 0;
    let count = 0;
    for (const [name, surface] of spriteCache.sprites.entries()) {
      const dims = dimensionsByName[name] ?? {};
      this.registerSprite(name, surface, {
        width: dims.width ?? surface?.width ?? 48,
        height: dims.height ?? surface?.height ?? 48,
        anchorX: dims.anchorX ?? 0.5,
        anchorY: dims.anchorY ?? 1,
        scale: dims.scale ?? 1,
        procedural: true
      });
      count += 1;
    }
    return count;
  }

  registerSprite(key, source, meta = {}) {
    if (typeof key !== "string" || !key) throw new TypeError("Asset key must be a non-empty string");
    if (!source) throw new TypeError("Asset source is required for key: " + key);
    const width = meta.width ?? meta.sw ?? source.width ?? 48;
    const height = meta.height ?? meta.sh ?? source.height ?? 48;
    const entry = {
      key,
      source,
      atlasId: meta.atlasId ?? null,
      sx: meta.sx ?? 0,
      sy: meta.sy ?? 0,
      sw: meta.sw ?? source.width ?? width,
      sh: meta.sh ?? source.height ?? height,
      width,
      height,
      anchorX: meta.anchorX ?? 0.5,
      anchorY: meta.anchorY ?? 1,
      scale: meta.scale ?? 1,
      refCount: meta.refCount ?? 0,
      procedural: Boolean(meta.procedural),
      lastUsedFrame: this.frameCounter
    };
    this.assets.set(key, entry);
    this.missingAssets.delete(key);
    this.failedAssets.delete(key);
    return entry;
  }

  registerAtlas(atlasId, source, regions = {}) {
    if (typeof atlasId !== "string" || !atlasId) throw new TypeError("Atlas id must be a non-empty string");
    if (!source) throw new TypeError("Atlas source is required");
    const keys = [];
    this.atlases.set(atlasId, { id: atlasId, source, keys });
    const entries = Array.isArray(regions)
      ? regions.map(r => [r.key, r])
      : Object.entries(regions);
    for (const [key, region] of entries) {
      if (!region) continue;
      this.registerSprite(key, source, {
        atlasId,
        sx: region.sx ?? region.x ?? 0,
        sy: region.sy ?? region.y ?? 0,
        sw: region.sw ?? region.w ?? region.width,
        sh: region.sh ?? region.h ?? region.height,
        width: region.width ?? region.sw ?? region.w,
        height: region.height ?? region.sh ?? region.h,
        anchorX: region.anchorX ?? 0.5,
        anchorY: region.anchorY ?? 1,
        scale: region.scale ?? 1
      });
      keys.push(key);
    }
    return keys.length;
  }

  async loadImage(key, src, meta = {}) {
    if (this.assets.has(key)) return this.assets.get(key);
    if (this.pendingLoads.has(key)) return this.pendingLoads.get(key);

    const loader = this.imageLoader ?? ((url) => new Promise((resolve, reject) => {
      if (typeof Image !== "function") {
        reject(new Error("Image constructor unavailable in this environment"));
        return;
      }
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Failed to load image asset: " + url));
      img.src = url;
    }));

    const task = Promise.resolve()
      .then(() => loader(src))
      .then((image) => {
        this.pendingLoads.delete(key);
        return this.registerSprite(key, image, meta);
      })
      .catch((error) => {
        this.pendingLoads.delete(key);
        this.missingAssets.add(key);
        this.failedAssets.set(key, error?.message ?? String(error));
        return null;
      });

    this.pendingLoads.set(key, task);
    return task;
  }

  get(key) {
    const entry = this.assets.get(key);
    if (!entry) return null;
    entry.lastUsedFrame = this.frameCounter;
    return entry;
  }

  has(key) {
    return this.assets.has(key);
  }

  recordMissing(key) {
    if (typeof key === "string" && key) this.missingAssets.add(key);
  }

  getMissingAssets() {
    return [...this.missingAssets];
  }

  getFailedAssets() {
    return [...this.failedAssets.entries()].map(([key, error]) => ({ key, error }));
  }

  retain(key) {
    const entry = this.assets.get(key);
    if (!entry) return 0;
    entry.refCount += 1;
    entry.lastUsedFrame = this.frameCounter;
    return entry.refCount;
  }

  release(key, { disposeUnreferenced = false } = {}) {
    const entry = this.assets.get(key);
    if (!entry) return false;
    entry.refCount = Math.max(0, entry.refCount - 1);
    if (disposeUnreferenced && entry.refCount === 0) {
      return this.unload(key);
    }
    return true;
  }

  unload(key) {
    const entry = this.assets.get(key);
    if (!entry) return false;
    if (!entry.atlasId && entry.source && typeof entry.source.close === "function") {
      entry.source.close();
    }
    this.assets.delete(key);
    return true;
  }

  pruneUnused({ maxIdleFrames = 600, keepProcedural = true } = {}) {
    let removed = 0;
    for (const [key, entry] of this.assets.entries()) {
      if (keepProcedural && entry.procedural) continue;
      if (entry.refCount > 0) continue;
      if (this.frameCounter - entry.lastUsedFrame > maxIdleFrames) {
        if (this.unload(key)) removed += 1;
      }
    }
    return removed;
  }

  dispose() {
    for (const key of [...this.assets.keys()]) {
      this.unload(key);
    }
    this.atlases.clear();
    this.pendingLoads.clear();
    this.missingAssets.clear();
    this.failedAssets.clear();
  }

  get size() {
    return this.assets.size;
  }
}
