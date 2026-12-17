export function createPointerLatch(input, property) {
  let activePointerId = null;

  return {
    press(pointerId) {
      if (activePointerId !== null) return false;
      activePointerId = pointerId;
      input[property] = true;
      return true;
    },
    release(pointerId) {
      if (activePointerId === null || activePointerId !== pointerId) return false;
      activePointerId = null;
      input[property] = false;
      return true;
    },
    reset() {
      activePointerId = null;
      input[property] = false;
    }
  };
}

export function setupControls() {
  const input = { x: 0, y: 0, action: false, sprint: false, dodge: false };
  const joy = document.querySelector("#joystick");
  const stick = document.querySelector("#stick");
  const actionButton = document.querySelector("#action");
  const dodgeButton = document.querySelector("#dodge");
  let pointer = null;
  let lastJoystickTap = -Infinity;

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
    event.preventDefault();
    pointer = event.pointerId;
    joy.setPointerCapture(pointer);
    const now = performance.now();
    if (now - lastJoystickTap <= 320) {
      input.sprint = true;
      lastJoystickTap = -Infinity;
    } else {
      lastJoystickTap = now;
      input.sprint = false;
    }
    move(event);
  });
  joy.addEventListener("pointermove", move);

  const releaseJoystick = (event) => {
    if (event && pointer !== event.pointerId) return;
    pointer = null;
    input.x = 0;
    input.y = 0;
    input.sprint = false;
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

  const actionLatch = createPointerLatch(input, "action");
  const dodgeLatch = createPointerLatch(input, "dodge");
  const bindPressButton = (element, latch) => {
    element.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      if (!latch.press(event.pointerId)) return;
      element.classList.add("pressed");
      element.setAttribute("aria-pressed", "true");
      if (element.setPointerCapture) element.setPointerCapture(event.pointerId);
    });
    const release = (event) => {
      if (!latch.release(event.pointerId)) return;
      element.classList.remove("pressed");
      element.setAttribute("aria-pressed", "false");
    };
    element.addEventListener("pointerup", release);
    element.addEventListener("pointercancel", release);
    element.addEventListener("lostpointercapture", release);
  };
  bindPressButton(actionButton, actionLatch);
  bindPressButton(dodgeButton, dodgeLatch);

  window.addEventListener("blur", () => {
    keys.clear();
    input.sprint = false;
    actionLatch.reset();
    dodgeLatch.reset();
    actionButton.classList.remove("pressed");
    dodgeButton.classList.remove("pressed");
    actionButton.setAttribute("aria-pressed", "false");
    dodgeButton.setAttribute("aria-pressed", "false");
    if (pointer !== null) releaseJoystick({ pointerId: pointer });
  });

  document.querySelector("#stealth").addEventListener("click", () => {
    document.dispatchEvent(new Event("toggle-stealth"));
  });

  return { input, keys };
}
