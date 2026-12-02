// Keyboard and mouse input: arrows / WASD steer, the mouse steers by
// target, P pauses, M mutes, Enter starts, R restarts.
export function makeInput(canvas) {
  const state = {
    left: false,
    right: false,
    mouseX: null,
    mouseSeen: false,
    onKey: null, // (key) => {} — set by main.js for Enter / P / R / M
    onClick: null, // () => {} — set by main.js for click-to-start / restart
  };
  const keyMap = {
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
  };
  window.addEventListener('keydown', (e) => {
    const dir = keyMap[e.code];
    if (dir) {
      state[dir] = true;
      state.mouseX = null; // keys take over from the mouse
      e.preventDefault();
      return;
    }
    if (['Enter', 'KeyP', 'KeyR', 'KeyM', 'Space'].includes(e.code)) {
      e.preventDefault();
      if (state.onKey) state.onKey(e.code);
    }
  });
  window.addEventListener('keyup', (e) => {
    const dir = keyMap[e.code];
    if (dir) state[dir] = false;
  });
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    state.mouseX = ((e.clientX - rect.left) / rect.width) * canvas.width;
    state.mouseSeen = true;
  });
  canvas.addEventListener('mousedown', () => {
    if (state.onClick) state.onClick();
  });
  // Losing the window clears held keys so the moth never flies off alone.
  window.addEventListener('blur', () => {
    state.left = false;
    state.right = false;
  });
  return state;
}
