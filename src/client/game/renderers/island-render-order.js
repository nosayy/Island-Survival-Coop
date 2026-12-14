export function getIslandDrawOrder(island) {
  return [...island.cells].sort((first, second) => {
    const firstDepth = first.x + first.y;
    const secondDepth = second.x + second.y;
    return firstDepth - secondDepth || first.x - second.x;
  });
}
