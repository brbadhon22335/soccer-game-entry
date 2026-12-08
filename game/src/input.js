export function createInput(canvas, view) {
  const input = {
    keys: new Set(),
    pressed: new Set(),
    mouse: { x: 900, y: 380, down: false, rightDown: false, moved: false },
    clicked: false,
    rightClicked: false,
    releasedShot: false,
  };

  const setMouse = (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = (event.clientX - rect.left) * view.width / rect.width;
    input.mouse.y = (event.clientY - rect.top) * view.height / rect.height;
    input.mouse.moved = true;
  };

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    if (!event.repeat) input.pressed.add(key);
    input.keys.add(key);
  });
  window.addEventListener('keyup', (event) => input.keys.delete(event.key.toLowerCase()));
  window.addEventListener('blur', () => input.keys.clear());
  canvas.addEventListener('mousemove', setMouse);
  canvas.addEventListener('mousedown', (event) => {
    setMouse(event);
    if (event.button === 0) { input.mouse.down = true; input.clicked = true; }
    if (event.button === 2) { input.mouse.rightDown = true; input.rightClicked = true; }
  });
  window.addEventListener('mouseup', (event) => {
    if (event.button === 0) {
      if (input.mouse.down) input.releasedShot = true;
      input.mouse.down = false;
    }
    if (event.button === 2) input.mouse.rightDown = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  input.axis = () => {
    let x = 0;
    let y = 0;
    if (input.keys.has('a') || input.keys.has('arrowleft')) x -= 1;
    if (input.keys.has('d') || input.keys.has('arrowright')) x += 1;
    if (input.keys.has('w') || input.keys.has('arrowup')) y -= 1;
    if (input.keys.has('s') || input.keys.has('arrowdown')) y += 1;
    const length = Math.hypot(x, y) || 1;
    return { x: x / length, y: y / length, active: x !== 0 || y !== 0 };
  };
  input.consumeFrame = () => {
    input.pressed.clear();
    input.clicked = false;
    input.rightClicked = false;
    input.releasedShot = false;
  };
  return input;
}
