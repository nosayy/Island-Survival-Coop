export function getRoomRenderState(entity, activeRoomId, buildingVisible = true) {
  if (entity?.roomId === undefined) {
    return { visible: true, roofHidden: false, wallAlpha: 1 };
  }

  if (!buildingVisible) {
    return { visible: false, roofHidden: false, wallAlpha: 1 };
  }

  const isActiveRoom = activeRoomId !== null &&
    activeRoomId !== undefined &&
    entity.roomId === activeRoomId;
  const roofHidden = entity.type === "room-roof" && isActiveRoom;
  const wallAlpha = entity.type === "room-wall" && entity.isFront && isActiveRoom
    ? 0.25
    : 1;

  return {
    visible: !roofHidden,
    roofHidden,
    wallAlpha
  };
}
