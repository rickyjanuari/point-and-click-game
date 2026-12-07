// Keyboard and pointer input. A click on a hotspot walks Mira there
// and uses it; a click on an inventory slot selects that object; the
// number keys do the same from the keyboard, Tab cycles the hotspots,
// Space or Enter uses the highlighted one, arrows walk Mira by hand,
// and R restarts. Hover is tracked so the renderer can light the
// hotspot and name its verb, and the cursor says what answers back.

import { FIELD, HOTSPOTS } from './config.js';
import { hotspotAt } from './world.js';

export const ACTION_RESTART = 1;

export function createInput(canvas, view) {
  let hoverId = null;
  let highlighted = 0;
  let restart = false;
  let left = false;
  let right = false;
  const listeners = { hotspot: [], inventory: [], confirm: [], select: [] };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = FIELD.width / rect.width;
    const scaleY = FIELD.height / rect.height;
    return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
  }

  function emit(name, value) {
    for (const fn of listeners[name]) fn(value);
  }

  canvas.addEventListener('pointermove', (event) => {
    const pos = toLogical(event);
    const spot = hotspotAt(pos.x, pos.y);
    hoverId = spot ? spot.id : null;
    canvas.style.cursor = spot ? 'pointer' : 'default';
    if (pos.y > FIELD.sceneHeight + 48 && pos.y < FIELD.sceneHeight + 112 && pos.x > 860 && pos.x < 1260) {
      canvas.style.cursor = 'pointer';
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    const pos = toLogical(event);
    // Inventory slots live in the bottom strip.
    if (pos.y > FIELD.sceneHeight + 48 && pos.y < FIELD.sceneHeight + 112) {
      const slot = Math.floor((pos.x - 860) / 200);
      if (slot === 0 || slot === 1) { emit('inventory', slot === 0 ? 'oil' : 'key'); return; }
    }
    const spot = hotspotAt(pos.x, pos.y);
    if (spot) emit('hotspot', spot.id);
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') { left = true; event.preventDefault(); }
    else if (event.code === 'ArrowRight' || event.code === 'KeyD') { right = true; event.preventDefault(); }
    else if (event.code === 'Digit1' || event.code === 'Digit2' || event.code === 'Digit3') {
      const index = Number(event.code.slice(-1)) - 1;
      highlighted = index;
      emit('hotspot', HOTSPOTS[index].id);
      event.preventDefault();
    } else if (event.code === 'Tab') {
      highlighted = (highlighted + 1) % HOTSPOTS.length;
      emit('select', HOTSPOTS[highlighted].id);
      event.preventDefault();
    } else if (event.code === 'Space' || event.code === 'Enter') {
      emit('confirm', HOTSPOTS[highlighted].id);
      event.preventDefault();
    } else if (event.code === 'KeyR') {
      restart = true;
    }
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') left = false;
    else if (event.code === 'ArrowRight' || event.code === 'KeyD') right = false;
  });
  window.addEventListener('blur', () => { left = false; right = false; });

  return {
    hover() { return hoverId; },
    highlightedSpot() { return HOTSPOTS[highlighted].id; },
    direction() { return (right ? 1 : 0) - (left ? 1 : 0); },
    takeRestart() { const value = restart; restart = false; return value; },
    on(name, fn) { listeners[name].push(fn); },
  };
}
