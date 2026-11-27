// Keyboard and mouse input: one place that owns what the pilot pressed,
// so the game loop only asks questions ("is boost held?", "was drop
// tapped?") instead of reading raw events.

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, down: false, active: false };

  function codeOf(event) {
    return event.code;
  }

  function onKeyDown(event) {
    const gameKeys = [
      'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space',
      'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyP', 'KeyM', 'KeyR', 'Enter',
    ];
    if (gameKeys.includes(event.code)) event.preventDefault();
    if (!event.repeat) pressed.add(codeOf(event));
    keys.add(codeOf(event));
  }

  function onKeyUp(event) {
    keys.delete(codeOf(event));
  }

  function onBlur() {
    keys.clear();
    mouse.down = false;
  }

  function onPointerMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    mouse.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    mouse.active = true;
  }

  function onPointerDown(event) {
    onPointerMove(event);
    mouse.down = true;
  }

  function onPointerUp() {
    mouse.down = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);

  return {
    get mouse() {
      return mouse;
    },
    climb() {
      return keys.has('ArrowUp') || keys.has('KeyW');
    },
    dive() {
      return keys.has('ArrowDown') || keys.has('KeyS');
    },
    faster() {
      return keys.has('ArrowRight');
    },
    slower() {
      return keys.has('ArrowLeft') || keys.has('KeyA');
    },
    boost() {
      return keys.has('Space');
    },
    dropPressed() {
      return pressed.has('KeyD');
    },
    pausePressed() {
      return pressed.has('KeyP');
    },
    mutePressed() {
      return pressed.has('KeyM');
    },
    restartPressed() {
      return pressed.has('KeyR') || pressed.has('Enter') || pressed.has('Space');
    },
    anyPressed() {
      return pressed.size > 0;
    },
    // Call once per frame after the game has read the edge-triggered keys.
    endFrame() {
      pressed.clear();
    },
  };
}
