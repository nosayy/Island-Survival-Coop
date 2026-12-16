export function setupControls() {
  const input = { x: 0, y: 0, action: false };
  const joy = document.querySelector("#joystick");
  const stick = document.querySelector("#stick");
  const actionButton = document.querySelector("#action");
  let pointer = null;

  const move = (event) => {
    if (pointer !== event.pointerId) return;
    const rect = joy.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = event.clientX - centerX;
    const dy = event.clientY - centerY;
    const length = Math.hypot(dx, dy);
    const max = rect.width * 0.34;
    const scale = length > max ? max / length : 1;
    input.x = dx * scale / max;
    input.y = dy * scale / max;
    stick.style.transform = `translate(${input.x * max}px,${input.y * max}px)`;
  };

  joy.addEventListener("pointerdown", (event) => {
    if (pointer !== null) return;
    pointer = event.pointerId;
    joy.setPointerCapture(pointer);
    move(event);
  });
  joy.addEventListener("pointermove", move);

  const releaseJoystick = (event) => {
    if (event && pointer !== event.pointerId) return;
    pointer = null;
    input.x = 0;
    input.y = 0;
    stick.style.transform = "translate(0,0)";
  };
  joy.addEventListener("pointerup", releaseJoystick);
  joy.addEventListener("pointercancel", releaseJoystick);
  joy.addEventListener("lostpointercapture", releaseJoystick);

  const keys = new Set();
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
    keys.add(key);
  });
  window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
  window.addEventListener("blur", () => keys.clear());

  const pressAction = (event) => {
    event.preventDefault();
    input.action = true;
    if (actionButton.setPointerCapture && event.pointerId !== undefined) {
      actionButton.setPointerCapture(event.pointerId);
    }
  };
  const releaseAction = () => { input.action = false; };
  actionButton.addEventListener("pointerdown", pressAction);
  actionButton.addEventListener("pointerup", releaseAction);
  actionButton.addEventListener("pointercancel", releaseAction);
  actionButton.addEventListener("lostpointercapture", releaseAction);

  document.querySelector("#stealth").addEventListener("click", () => {
    document.dispatchEvent(new Event("toggle-stealth"));
  });

  return { input, keys };
}
