export type WorldSeed = string | number;

export type RandomStream = Readonly<{
  next: () => number;
}>;

function normalizeSeed(seed: WorldSeed): string {
  if (typeof seed === "number") {
    if (!Number.isFinite(seed)) {
      throw new RangeError("World seed numbers must be finite.");
    }

    return `number:${seed}`;
  }

  if (seed.trim().length === 0) {
    throw new RangeError("World seed strings must not be empty.");
  }

  return `string:${seed}`;
}

function hashSeed(value: string): number {
  let hash = 0x811c9dc5;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }

  return hash >>> 0;
}

/**
 * Creates a deterministic random stream isolated by its name.
 * The same world seed and stream name always produce the same sequence.
 * Consuming one named stream never changes another stream's sequence.
 */
export function createRandomStream(worldSeed: WorldSeed, streamName: string): RandomStream {
  if (streamName.trim().length === 0) {
    throw new RangeError("Random stream names must not be empty.");
  }

  const seed = normalizeSeed(worldSeed);
  const combined = `${seed.length}:${seed}${streamName}`;
  let state = hashSeed(combined);

  return {
    next(): number {
      state = (state + 0x6d2b79f5) | 0;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);

      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    },
  };
}
