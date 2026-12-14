import { describe, expect, it } from "vitest";
import { createStarterIsland } from "../../src/shared/world/island";
import { createPlayerEntity, validatePlayerEntity } from "../../src/shared/player/player-entity";
import {
  combineMovementVectors,
  getScreenDirection,
  updatePlayerMovement,
} from "../../src/shared/player/player-movement";
import { worldToIsometric } from "../../src/shared/math";

function createPlayer() {
  return createPlayerEntity("local-player", createStarterIsland());
}

describe("player movement", () => {
  it("decelerates a moving player before returning to idle", () => {
    const player = {
      ...createPlayer(),
      velocity: { x: 2, y: 1 },
      motionState: "walking",
    };
    const released = updatePlayerMovement(player, { x: 0, y: 0 }, 50);
    const stopped = updatePlayerMovement(released, { x: 0, y: 0 }, 500);

    expect(Math.hypot(released.velocity.x, released.velocity.y)).toBeLessThan(
      Math.hypot(player.velocity.x, player.velocity.y),
    );
    expect(Math.hypot(released.velocity.x, released.velocity.y)).toBeGreaterThan(0);
    expect(released.motionState).toBe("walking");
    expect(stopped.position).not.toEqual(player.position);
    expect(stopped.velocity).toEqual({ x: 0, y: 0 });
    expect(stopped.motionState).toBe("idle");
    expect(stopped.direction).toBe(player.direction);
  });

  it("moves along the eight isometric ground directions", () => {
    const directions = [
      { input: { x: 0, y: -1 }, direction: "north" },
      { input: { x: 1, y: -1 }, direction: "north-east" },
      { input: { x: 1, y: 0 }, direction: "east" },
      { input: { x: 1, y: 1 }, direction: "south-east" },
      { input: { x: 0, y: 1 }, direction: "south" },
      { input: { x: -1, y: 1 }, direction: "south-west" },
      { input: { x: -1, y: 0 }, direction: "west" },
      { input: { x: -1, y: -1 }, direction: "north-west" },
    ];

    for (const { input, direction } of directions) {
      const player = createPlayer();
      const moved = updatePlayerMovement(player, input, 1000);
      const projectedStart = worldToIsometric(player.position, {
        tileWidth: 2,
        tileHeight: 1,
      });
      const projectedEnd = worldToIsometric(moved.position, {
        tileWidth: 2,
        tileHeight: 1,
      });

      expect(moved.direction).toBe(direction);
      const projectedVelocity = worldToIsometric(moved.velocity, {
        tileWidth: 2,
        tileHeight: 1,
      });
      expect(Math.hypot(projectedVelocity.x, projectedVelocity.y)).toBeCloseTo(2.4);
      expect(
        Math.hypot(projectedEnd.x - projectedStart.x, projectedEnd.y - projectedStart.y),
      ).toBeGreaterThan(0);
      expect(moved.motionState).toBe("walking");
    }
  });

  it("normalizes diagonals so they do not move faster in world space", () => {
    const player = createPlayer();
    const horizontal = updatePlayerMovement(player, { x: 1, y: 0 }, 1000);
    const diagonal = updatePlayerMovement(player, { x: 1, y: 1 }, 1000);

    const projectedStart = worldToIsometric(player.position, { tileWidth: 2, tileHeight: 1 });
    const projectedHorizontal = worldToIsometric(horizontal.position, {
      tileWidth: 2,
      tileHeight: 1,
    });
    const projectedDiagonal = worldToIsometric(diagonal.position, { tileWidth: 2, tileHeight: 1 });
    const horizontalDistance = Math.hypot(
      projectedHorizontal.x - projectedStart.x,
      projectedHorizontal.y - projectedStart.y,
    );
    const diagonalDistance = Math.hypot(
      projectedDiagonal.x - projectedStart.x,
      projectedDiagonal.y - projectedStart.y,
    );
    const horizontalVelocity = worldToIsometric(horizontal.velocity, { tileWidth: 2, tileHeight: 1 });
    const diagonalVelocity = worldToIsometric(diagonal.velocity, { tileWidth: 2, tileHeight: 1 });

    expect(horizontalDistance).toBeCloseTo(diagonalDistance);
    expect(Math.hypot(horizontalVelocity.x, horizontalVelocity.y)).toBeCloseTo(2.4);
    expect(Math.hypot(diagonalVelocity.x, diagonalVelocity.y)).toBeCloseTo(2.4);
  });

  it("accelerates smoothly from rest and respects the maximum speed", () => {
    const player = createPlayer();
    const early = updatePlayerMovement(player, { x: 1, y: 0 }, 50);
    const fullyAccelerated = updatePlayerMovement(early, { x: 1, y: 0 }, 500);

    expect(Math.hypot(early.velocity.x, early.velocity.y)).toBeGreaterThan(0);
    expect(Math.hypot(early.velocity.x, early.velocity.y)).toBeLessThan(2.4);
    expect(Math.hypot(fullyAccelerated.velocity.x, fullyAccelerated.velocity.y)).toBeCloseTo(2.4);
  });

  it("preserves analog input strength after the isometric transform", () => {
    const player = createPlayer();
    const halfInput = updatePlayerMovement(player, { x: 0.5, y: 0 }, 1000);

    const projectedVelocity = worldToIsometric(halfInput.velocity, { tileWidth: 2, tileHeight: 1 });
    expect(Math.hypot(projectedVelocity.x, projectedVelocity.y)).toBeCloseTo(1.2);
  });

  it("produces the same position for equivalent frame-delta totals", () => {
    const player = createPlayer();
    const oneStep = updatePlayerMovement(player, { x: 0.6, y: -0.8 }, 1000);
    let manySteps = player;

    for (let index = 0; index < 10; index += 1) {
      manySteps = updatePlayerMovement(manySteps, { x: 0.6, y: -0.8 }, 100);
    }

    expect(manySteps.position.x).toBeCloseTo(oneStep.position.x);
    expect(manySteps.position.y).toBeCloseTo(oneStep.position.y);
  });

  it("changes direction gradually instead of snapping velocity", () => {
    const player = createPlayer();
    const movingEast = updatePlayerMovement(player, { x: 1, y: 0 }, 500);
    const turningNorth = updatePlayerMovement(movingEast, { x: 0, y: -1 }, 50);

    expect(turningNorth.velocity.x).toBeGreaterThan(0);
    expect(turningNorth.velocity.y).toBeLessThan(0);
    expect(Math.hypot(turningNorth.velocity.x, turningNorth.velocity.y)).toBeLessThan(2.4);
  });

  it("rotates movement with the camera orientation", () => {
    const player = createPlayer();
    const moved = updatePlayerMovement(player, { x: 0, y: -1 }, 1000, {
      cameraRotation: Math.PI / 2,
    });

    expect(moved.direction).toBe("east");
    const projectedVelocity = worldToIsometric(moved.velocity, { tileWidth: 2, tileHeight: 1 });
    expect(Math.hypot(projectedVelocity.x, projectedVelocity.y)).toBeCloseTo(2.4);
  });

  it("clamps oversized input and combines independent input sources", () => {
    const combined = combineMovementVectors({ x: 1, y: 0 }, { x: 1, y: 0 });
    const moved = updatePlayerMovement(createPlayer(), { x: 4, y: 0 }, 1000);

    expect(combined).toEqual({ x: 1, y: 0 });
    expect(Math.hypot(moved.velocity.x, moved.velocity.y)).toBeCloseTo(2.4);
  });

  it("keeps a moving player entity valid for persistence", () => {
    const island = createStarterIsland();
    const player = createPlayerEntity("local-player", island);
    const moved = updatePlayerMovement(player, { x: 1, y: 0 }, 250);

    expect(moved.motionState).toBe("walking");
    expect(validatePlayerEntity(moved, island)).toEqual([]);
  });

  it("maps screen vectors to the eight facing directions", () => {
    expect(getScreenDirection({ x: 0, y: -1 })).toBe("north");
    expect(getScreenDirection({ x: 1, y: 0 })).toBe("east");
    expect(getScreenDirection({ x: 0, y: 0 })).toBeNull();
  });

  it("rejects invalid time, speed, acceleration, deceleration, camera rotation, and input", () => {
    const player = createPlayer();

    expect(() => updatePlayerMovement(player, { x: 1, y: 0 }, -1)).toThrow("delta");
    expect(() => updatePlayerMovement(player, { x: 1, y: 0 }, 10, { speed: 0 })).toThrow("speed");
    expect(() => updatePlayerMovement(player, { x: 1, y: 0 }, 10, { acceleration: 0 })).toThrow(
      "acceleration",
    );
    expect(() => updatePlayerMovement(player, { x: 1, y: 0 }, 10, { deceleration: 0 })).toThrow(
      "deceleration",
    );
    expect(() =>
      updatePlayerMovement(player, { x: 1, y: 0 }, 10, {
        cameraRotation: Number.NaN,
      }),
    ).toThrow("rotation");
    expect(() => updatePlayerMovement(player, { x: Number.NaN, y: 0 }, 10)).toThrow("finite");
  });
});
