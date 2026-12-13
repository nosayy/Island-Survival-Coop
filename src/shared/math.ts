export function distance2D(
  from: Readonly<{ x: number; y: number }>,
  to: Readonly<{ x: number; y: number }>,
): number {
  return Math.hypot(to.x - from.x, to.y - from.y);
}
