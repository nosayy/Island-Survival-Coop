import { describe, expect, it } from "vitest";
import { createStarterIsland } from "../../src/shared/world/island";
import {
  createStarterIslandDecorations,
  validateIslandDecorations,
} from "../../src/shared/world/island-decoration";
import {
  createRenderLayout,
  getDecorationDrawOrder,
  projectDecorationAnchor,
} from "../../src/shared/world/island-decoration-layout";
describe("starter island decorations", () => {
  it("creates valid, terrain-anchored palms, ferns, and a boulder", () => {
    const island = createStarterIsland();
    const decorations = createStarterIslandDecorations(island);
    expect(decorations).toHaveLength(6);
    expect(decorations.map((decoration) => decoration.kind)).toEqual([
      "palm",
      "palm",
      "palm",
      "fern",
      "fern",
      "boulder",
    ]);
    expect(validateIslandDecorations(island, decorations)).toEqual([]);
  });
  it("sorts decorations from the back of the isometric world to the front", () => {
    const ordered = getDecorationDrawOrder(createStarterIslandDecorations(createStarterIsland()));
    for (let index = 1; index < ordered.length; index += 1) {
      const previous = ordered[index - 1];
      const current = ordered[index];
      expect(previous.x + previous.y).toBeLessThanOrEqual(current.x + current.y);
    }
  });
  it("does not change terrain passability by default", () => {
    const island = createStarterIsland();
    const before = island.cells.map((cell) => cell.passable);
    const decorations = createStarterIslandDecorations(island);
    expect(island.cells.map((cell) => cell.passable)).toEqual(before);
    expect(decorations.every((item) => !item.blocksMovement)).toBe(true);
  });
  it("rejects duplicate ids, out-of-bounds anchors, and mismatched elevation", () => {
    const island = createStarterIsland();
    const decorations = createStarterIslandDecorations(island);
    expect(
      validateIslandDecorations(island, [
        ...decorations,
        { ...decorations[0], x: island.width },
      ]).join(" "),
    ).toContain("duplicated");
    expect(
      validateIslandDecorations(island, [{ ...decorations[0], elevation: 99 }]).join(" "),
    ).toContain("elevation does not match");
  });
  it("reprojects the same world anchor after a viewport resize", () => {
    const island = createStarterIsland();
    const decoration = createStarterIslandDecorations(island)[0];
    const mobile = projectDecorationAnchor(decoration, createRenderLayout(island, 375, 722));
    const tablet = projectDecorationAnchor(decoration, createRenderLayout(island, 844, 390));
    expect(mobile).not.toEqual(tablet);
    expect(createRenderLayout(island, 375, 722).zoom).toBe(1.55);
    expect(createRenderLayout(island, 375, 722).dimensions.tileHeight).toBeGreaterThan(10);
    expect(Number.isFinite(mobile.x) && Number.isFinite(mobile.y)).toBe(true);
    expect(Number.isFinite(tablet.x) && Number.isFinite(tablet.y)).toBe(true);
  });
});
