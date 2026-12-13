import type { IslandDefinition, TerrainKind } from "./island";

export type IslandDecorationKind = "palm" | "boulder" | "fern";

export type IslandDecoration = Readonly<{
  id: string;
  kind: IslandDecorationKind;
  x: number;
  y: number;
  elevation: number;
  blocksMovement: boolean;
}>;

const DECORATION_PLACEMENTS: readonly Readonly<{
  id: string;
  kind: IslandDecorationKind;
  x: number;
  y: number;
  terrain: TerrainKind;
}>[] = [
  { id: "palm-north", kind: "palm", x: 10, y: 4, terrain: "jungle" },
  { id: "palm-east", kind: "palm", x: 15, y: 8, terrain: "jungle" },
  { id: "palm-south", kind: "palm", x: 9, y: 11, terrain: "jungle" },
  { id: "fern-west", kind: "fern", x: 7, y: 8, terrain: "jungle" },
  { id: "fern-east", kind: "fern", x: 17, y: 9, terrain: "jungle" },
  { id: "boulder-highland", kind: "boulder", x: 10, y: 7, terrain: "rock" },
];

export function createStarterIslandDecorations(
  island: IslandDefinition,
): IslandDecoration[] {
  return DECORATION_PLACEMENTS.flatMap((placement) => {
    const cell = island.cells.find(
      (candidate) =>
        candidate.x === placement.x &&
        candidate.y === placement.y &&
        candidate.terrain === placement.terrain,
    );

    if (!cell) {
      return [];
    }

    return [
      {
        id: placement.id,
        kind: placement.kind,
        x: cell.x,
        y: cell.y,
        elevation: cell.elevation,
        blocksMovement: false,
      },
    ];
  });
}

export function validateIslandDecorations(
  island: IslandDefinition,
  decorations: readonly IslandDecoration[],
): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();

  for (const decoration of decorations) {
    if (!decoration.id.trim() || ids.has(decoration.id)) {
      errors.push(`Decoration id "${decoration.id}" is empty or duplicated.`);
    }
    ids.add(decoration.id);

    const cell = island.cells.find(
      (candidate) => candidate.x === decoration.x && candidate.y === decoration.y,
    );

    if (!cell) {
      errors.push(`Decoration "${decoration.id}" is outside the island.`);
      continue;
    }

    if (cell.elevation !== decoration.elevation) {
      errors.push(
        `Decoration "${decoration.id}" elevation does not match its terrain cell.`,
      );
    }
  }

  return errors;
}
