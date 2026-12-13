// Mouse and keyboard input, translated into game actions for main.js to apply.
export function attachInput(canvas, ui, dispatch) {
  const toLogical = (ev) => {
    const r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) / r.width * 1280, y: (ev.clientY - r.top) / r.height * 720 };
  };
  canvas.addEventListener('pointermove', (ev) => {
    const p = toLogical(ev); ui.mx = p.x; ui.my = p.y;
  });
  canvas.addEventListener('pointerdown', (ev) => {
    const p = toLogical(ev); ui.mx = p.x; ui.my = p.y;
    // topmost button wins: buttons are pushed back-to-front, so scan in reverse
    for (let i = ui.buttons.length - 1; i >= 0; i--) {
      const b = ui.buttons[i];
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        dispatch(b.act, b.data);
        return;
      }
    }
    dispatch('background', null);
  });
  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    const k = ev.key.toLowerCase();
    if (k >= '1' && k <= '9') dispatch('keycard', Number(k) - 1);
    else if (k === 'e' || k === ' ') { ev.preventDefault(); dispatch('endturn', null); }
    else if (k === 'm') dispatch('mute', null);
    else if (k === 'r') dispatch('restart', null);
    else if (k === 'enter') dispatch('confirm', null);
    else if (k === 'escape') dispatch('escape', null);
    else if (k === 'arrowleft' || k === 'a') dispatch('left', null);
    else if (k === 'arrowright' || k === 'd') dispatch('right', null);
    else if (k === 'arrowup' || k === 'w') dispatch('up', null);
    else if (k === 'arrowdown' || k === 's') dispatch('down', null);
  });
}
export function hoverCardIndex(ui) {
  for (let i = ui.buttons.length - 1; i >= 0; i--) {
    const b = ui.buttons[i];
    if (b.card && ui.mx >= b.x && ui.mx <= b.x + b.w && ui.my >= b.y && ui.my <= b.y + b.h) return b.data;
  }
  return -1;
}
