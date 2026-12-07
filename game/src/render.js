// Drawing only: the world's state in, pixels out. The attic is painted
// in canvas gradients and layered shapes — warm wall, night window,
// plank floor, rug, the great clock with its swinging pendulum, the
// workbench, Bram and his cat, and Mira with her yellow scarf — plus
// the dialogue and inventory strip along the bottom. Hovering a
// hotspot lights it and names its verb; the clock's lantern glows
// gold once the puzzle is solved.

import { FIELD, HOTSPOTS, ITEMS, ITEM_KEY, ITEM_OIL, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

function roundRect(context, x, y, w, h, r) {
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + w, y, x + w, y + h, r);
  context.arcTo(x + w, y + h, x, y + h, r);
  context.arcTo(x, y + h, x, y, r);
  context.arcTo(x, y, x + w, y, r);
  context.closePath();
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, weight) {
    context.font = `${weight || 400} ${size}px Georgia, 'Times New Roman', serif`;
    context.fillStyle = color;
    context.textAlign = align || 'left';
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function drawWall(time) {
    const wall = context.createLinearGradient(0, 0, 0, FIELD.sceneHeight);
    wall.addColorStop(0, PALETTE.wallTop);
    wall.addColorStop(1, PALETTE.wallBottom);
    context.fillStyle = wall;
    context.fillRect(0, 0, FIELD.width, FIELD.sceneHeight);
    // Timber beams.
    context.fillStyle = '#241608';
    context.fillRect(0, 96, FIELD.width, 14);
    context.fillRect(0, 300, FIELD.width, 10);
    // Night window, left of the clock.
    const win = context.createLinearGradient(360, 130, 360, 330);
    win.addColorStop(0, '#24365e');
    win.addColorStop(1, PALETTE.windowNight);
    context.fillStyle = win;
    roundRect(context, 330, 130, 180, 200, 8);
    context.fill();
    context.strokeStyle = '#241608';
    context.lineWidth = 10;
    context.stroke();
    context.beginPath();
    context.moveTo(420, 130); context.lineTo(420, 330);
    context.moveTo(330, 230); context.lineTo(510, 230);
    context.stroke();
    // Moon and twinkling stars.
    context.fillStyle = PALETTE.moon;
    context.beginPath(); context.arc(470, 168, 26, 0, Math.PI * 2); context.fill();
    context.fillStyle = 'rgba(244,227,178,0.55)';
    context.beginPath(); context.arc(452, 158, 20, 0, Math.PI * 2); context.fill();
    for (let i = 0; i < 9; i += 1) {
      const sx = 348 + ((i * 53) % 150);
      const sy = 148 + ((i * 37) % 62);
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.9 + i * 1.7));
      context.fillStyle = `rgba(255,255,255,${tw.toFixed(2)})`;
      context.beginPath(); context.arc(sx, sy, 1.6, 0, Math.PI * 2); context.fill();
    }
    // Framed picture of a lighthouse, right wall.
    context.fillStyle = '#2a1a0c';
    context.fillRect(1120, 140, 110, 130);
    context.fillStyle = '#d9c9a8';
    context.fillRect(1128, 148, 94, 114);
    context.fillStyle = '#1c2b4a';
    context.fillRect(1128, 148, 94, 70);
    context.fillStyle = '#f4e3b2';
    context.beginPath(); context.arc(1175, 178, 10, 0, Math.PI * 2); context.fill();
    context.fillStyle = '#7a2e2e';
    context.fillRect(1170, 196, 10, 40);
    context.fillStyle = '#3d2412';
    context.fillRect(1136, 236, 78, 26);
  }

  function drawFloor() {
    context.fillStyle = PALETTE.floor;
    context.fillRect(0, FIELD.floorY, FIELD.width, FIELD.sceneHeight - FIELD.floorY);
    context.fillStyle = PALETTE.floorDark;
    for (let x = 0; x < FIELD.width; x += 160) context.fillRect(x, FIELD.floorY, 3, FIELD.sceneHeight - FIELD.floorY);
    context.fillRect(0, FIELD.floorY, FIELD.width, 4);
    // Rug under the cat.
    context.fillStyle = PALETTE.rug;
    roundRect(context, 380, 596, 520, 40, 18);
    context.fill();
    context.strokeStyle = PALETTE.rugTrim;
    context.lineWidth = 3;
    context.stroke();
    context.fillStyle = PALETTE.rugTrim;
    for (let x = 410; x < 880; x += 60) { context.beginPath(); context.arc(x, 616, 5, 0, Math.PI * 2); context.fill(); }
  }

  function drawClock(state, time) {
    const x = 560, y = 130, w = 170, h = 430;
    const glow = state.won ? 0.9 : 0.25;
    const halo = context.createRadialGradient(x + w / 2, y + 120, 10, x + w / 2, y + 120, 190);
    halo.addColorStop(0, `rgba(232,179,75,${(glow * 0.5).toFixed(2)})`);
    halo.addColorStop(1, 'rgba(232,179,75,0)');
    context.fillStyle = halo;
    context.fillRect(x - 120, y - 60, w + 240, 320);
    // Case.
    const wood = context.createLinearGradient(x, y, x + w, y);
    wood.addColorStop(0, '#5a3418');
    wood.addColorStop(0.5, PALETTE.clockWood);
    wood.addColorStop(1, '#241105');
    context.fillStyle = wood;
    roundRect(context, x, y, w, h, 14);
    context.fill();
    context.strokeStyle = PALETTE.brass;
    context.lineWidth = 3;
    context.stroke();
    // Face.
    context.fillStyle = PALETTE.clockFace;
    context.beginPath(); context.arc(x + w / 2, y + 110, 62, 0, Math.PI * 2); context.fill();
    context.strokeStyle = '#3d2412';
    context.lineWidth = 4;
    context.stroke();
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      context.fillStyle = '#3d2412';
      context.beginPath();
      context.arc(x + w / 2 + Math.sin(a) * 50, y + 110 - Math.cos(a) * 50, 3, 0, Math.PI * 2);
      context.fill();
    }
    const tick = state.won ? time * 2 : 0;
    const hourA = -Math.PI / 2 + tick * 0.02;
    const minA = -Math.PI / 2 + tick * 0.12;
    context.strokeStyle = '#3d2412';
    context.lineWidth = 5;
    context.beginPath(); context.moveTo(x + w / 2, y + 110);
    context.lineTo(x + w / 2 + Math.cos(hourA) * 28, y + 110 + Math.sin(hourA) * 28); context.stroke();
    context.lineWidth = 3;
    context.beginPath(); context.moveTo(x + w / 2, y + 110);
    context.lineTo(x + w / 2 + Math.cos(minA) * 44, y + 110 + Math.sin(minA) * 44); context.stroke();
    // Pendulum, swinging once the clock is wound.
    const swing = state.won ? Math.sin(time * 2.4) * 0.35 : 0;
    context.strokeStyle = PALETTE.brass;
    context.lineWidth = 5;
    context.beginPath(); context.moveTo(x + w / 2, y + 190);
    context.lineTo(x + w / 2 + Math.sin(swing) * 70, y + 330); context.stroke();
    context.fillStyle = PALETTE.brass;
    context.beginPath(); context.arc(x + w / 2 + Math.sin(swing) * 70, y + 340, 22, 0, Math.PI * 2); context.fill();
    context.fillStyle = PALETTE.brassDark;
    context.beginPath(); context.arc(x + w / 2 + Math.sin(swing) * 70, y + 340, 14, 0, Math.PI * 2); context.fill();
    // Glass door hint + brass feet.
    context.strokeStyle = 'rgba(246,234,210,0.25)';
    context.lineWidth = 2;
    context.strokeRect(x + 18, y + 190, w - 36, 180);
    context.fillStyle = PALETTE.brass;
    context.fillRect(x + 8, y + h - 8, 20, 10);
    context.fillRect(x + w - 28, y + h - 8, 20, 10);
    // Lantern on top, the goal of the whole game.
    const lampGlow = state.won ? 1 : 0.35;
    const lamp = context.createRadialGradient(x + w / 2, y - 26, 4, x + w / 2, y - 26, 70);
    lamp.addColorStop(0, `rgba(255,214,120,${lampGlow.toFixed(2)})`);
    lamp.addColorStop(1, 'rgba(255,214,120,0)');
    context.fillStyle = lamp;
    context.fillRect(x + w / 2 - 70, y - 96, 140, 140);
    context.fillStyle = '#241608';
    context.fillRect(x + w / 2 - 16, y - 52, 32, 34);
    context.fillStyle = state.won ? '#ffd678' : '#8a6a3a';
    context.fillRect(x + w / 2 - 11, y - 47, 22, 24);
    context.fillStyle = PALETTE.brass;
    context.fillRect(x + w / 2 - 18, y - 58, 36, 7);
  }

  function drawBench(state) {
    // Workbench, right side.
    context.fillStyle = PALETTE.bench;
    context.fillRect(1010, 470, 250, 18);
    context.fillStyle = '#4a2c16';
    context.fillRect(1022, 488, 14, 72);
    context.fillRect(1234, 488, 14, 72);
    context.fillStyle = '#7a4a26';
    context.fillRect(1010, 488, 250, 10);
    // Tools and jars on the bench.
    context.fillStyle = '#8a8f96';
    context.fillRect(1030, 448, 46, 8);
    context.fillRect(1030, 456, 8, 16);
    context.fillStyle = '#b03a2e';
    context.fillRect(1090, 440, 10, 30);
    context.fillStyle = '#d9a441';
    context.fillRect(1086, 432, 18, 10);
    if (!state.benchTaken) {
      // The oil can and the brass key, waiting to be taken.
      context.fillStyle = '#7fb069';
      roundRect(context, 1150, 428, 34, 42, 6); context.fill();
      context.fillStyle = '#5a8a4a';
      context.fillRect(1162, 416, 10, 14);
      context.fillStyle = PALETTE.brass;
      context.beginPath(); context.arc(1215, 452, 12, 0, Math.PI * 2); context.fill();
      context.fillRect(1215, 448, 22, 7);
      context.fillStyle = '#fff3c9';
      context.beginPath(); context.arc(1215, 452, 4, 0, Math.PI * 2); context.fill();
    }
    // Shelf above with jars.
    context.fillStyle = '#4a2c16';
    context.fillRect(1010, 330, 250, 10);
    const jarColours = ['#7fb069', '#c96a5a', '#7a9ac9'];
    jarColours.forEach((colour, i) => {
      context.fillStyle = colour;
      roundRect(context, 1030 + i * 62, 296, 34, 34, 6); context.fill();
      context.fillStyle = 'rgba(246,234,210,0.7)';
      context.fillRect(1030 + i * 62, 308, 34, 6);
    });
  }

  function drawBram(state, time) {
    // Bram the clockmaker, standing left, grey beard, green coat.
    const x = 190, y = 300;
    const bob = Math.sin(time * 1.2) * 2;
    context.fillStyle = 'rgba(0,0,0,0.3)';
    context.beginPath(); context.ellipse(x, 556, 52, 10, 0, 0, Math.PI * 2); context.fill();
    context.fillStyle = PALETTE.bramCoat;
    roundRect(context, x - 42, y + 96 + bob, 84, 150, 26); context.fill();
    context.fillStyle = '#24463a';
    context.fillRect(x - 42, y + 150 + bob, 84, 12);
    // Head, beard, hat.
    context.fillStyle = '#e8c39a';
    context.beginPath(); context.arc(x, y + 66 + bob, 34, 0, Math.PI * 2); context.fill();
    context.fillStyle = '#e8e8e8';
    context.beginPath(); context.arc(x, y + 88 + bob, 26, 0, Math.PI); context.fill();
    context.fillStyle = '#2e5a4c';
    context.beginPath(); context.arc(x, y + 40 + bob, 36, Math.PI, 0); context.fill();
    context.fillRect(x - 36, y + 34 + bob, 72, 10);
    context.fillStyle = '#1c1c1c';
    context.beginPath(); context.arc(x - 12, y + 62 + bob, 3, 0, Math.PI * 2); context.fill();
    context.beginPath(); context.arc(x + 12, y + 62 + bob, 3, 0, Math.PI * 2); context.fill();
    // Arm raised in greeting when Mira is near.
    context.strokeStyle = PALETTE.bramCoat;
    context.lineWidth = 14;
    context.beginPath(); context.moveTo(x + 36, y + 120 + bob);
    context.lineTo(x + 66, y + 88 + bob); context.stroke();
    // Cat Pip asleep on the rug.
    const tail = Math.sin(time * 1.6) * 6;
    context.fillStyle = PALETTE.cat;
    context.beginPath(); context.ellipse(560, 612, 46, 16, 0, 0, Math.PI * 2); context.fill();
    context.beginPath(); context.arc(516, 602, 16, 0, Math.PI * 2); context.fill();
    context.beginPath(); context.arc(508, 586, 8, 0, Math.PI * 2); context.fill();
    context.beginPath(); context.arc(524, 586, 8, 0, Math.PI * 2); context.fill();
    context.strokeStyle = 'rgba(60,40,20,0.6)';
    context.lineWidth = 2;
    context.beginPath(); context.moveTo(540, 600); context.lineTo(540, 622); context.stroke();
    context.beginPath(); context.moveTo(560, 598); context.lineTo(560, 624); context.stroke();
    context.beginPath(); context.moveTo(580, 600); context.lineTo(580, 622); context.stroke();
    context.strokeStyle = PALETTE.cat;
    context.lineWidth = 7;
    context.beginPath(); context.moveTo(602, 612); context.quadraticCurveTo(626, 606 + tail, 622, 588); context.stroke();
    void state;
  }

  function drawMira(state, time) {
    const x = state.miraX;
    const bob = state.walking ? Math.abs(Math.sin(time * 9)) * 5 : Math.sin(time * 1.4) * 1.5;
    const y = MIRA_GROUND - bob;
    context.fillStyle = 'rgba(0,0,0,0.35)';
    context.beginPath(); context.ellipse(x, MIRA_GROUND + 4, 34, 8, 0, 0, Math.PI * 2); context.fill();
    // Legs.
    context.fillStyle = '#2b2118';
    const legSwing = state.walking ? Math.sin(time * 9) * 8 : 0;
    context.fillRect(x - 12 + legSwing, y - 52, 10, 52);
    context.fillRect(x + 2 - legSwing, y - 52, 10, 52);
    // Red coat.
    context.fillStyle = PALETTE.miraCoat;
    roundRect(context, x - 26, y - 128, 52, 82, 16); context.fill();
    // Yellow scarf, fluttering.
    context.fillStyle = PALETTE.miraScarf;
    context.fillRect(x - 18, y - 132, 36, 12);
    const flutter = Math.sin(time * 3) * 4;
    context.beginPath();
    context.moveTo(x + 8, y - 126);
    context.lineTo(x + 34 + flutter, y - 112);
    context.lineTo(x + 30 + flutter, y - 100);
    context.lineTo(x + 4, y - 118);
    context.closePath(); context.fill();
    // Head and hair.
    context.fillStyle = '#e8c39a';
    context.beginPath(); context.arc(x, y - 150, 22, 0, Math.PI * 2); context.fill();
    context.fillStyle = '#3a2415';
    context.beginPath(); context.arc(x, y - 156, 23, Math.PI * 0.95, Math.PI * 2.05); context.fill();
    context.fillRect(x - 23, y - 156, 8, 34);
    context.fillRect(x + 15, y - 156, 8, 34);
    context.fillStyle = '#1c1c1c';
    const look = state.facing >= 0 ? 2 : -2;
    context.beginPath(); context.arc(x - 7 + look, y - 150, 2.5, 0, Math.PI * 2); context.fill();
    context.beginPath(); context.arc(x + 7 + look, y - 150, 2.5, 0, Math.PI * 2); context.fill();
  }

  const MIRA_GROUND = 560;

  function drawHotspotGlow(hoverId, time) {
    if (!hoverId) return;
    const spot = HOTSPOTS.find((s) => s.id === hoverId);
    if (!spot) return;
    const pulse = 0.25 + 0.12 * Math.sin(time * 4);
    context.strokeStyle = `rgba(232,179,75,${pulse + 0.45})`;
    context.lineWidth = 3;
    context.setLineDash([10, 8]);
    roundRect(context, spot.x - 6, spot.y - 6, spot.width + 12, spot.height + 12, 16);
    context.stroke();
    context.setLineDash([]);
    // Verb tag above the hotspot.
    context.font = '600 20px Georgia, serif';
    const label = spot.verb;
    const width = context.measureText(label).width + 28;
    const tagX = Math.min(Math.max(spot.x + spot.width / 2 - width / 2, 8), FIELD.width - width - 8);
    const tagY = Math.max(spot.y - 44, 8);
    context.fillStyle = 'rgba(23,16,10,0.92)';
    roundRect(context, tagX, tagY, width, 32, 16); context.fill();
    context.strokeStyle = PALETTE.brass;
    context.lineWidth = 1.5;
    context.stroke();
    context.fillStyle = PALETTE.accent;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(label, tagX + width / 2, tagY + 17);
    context.textBaseline = 'alphabetic';
  }

  function drawItemIcon(itemId, x, y, size, selected) {
    const item = ITEMS[itemId];
    context.fillStyle = 'rgba(0,0,0,0.25)';
    roundRect(context, x, y, size, size, 10); context.fill();
    if (itemId === ITEM_OIL) {
      context.fillStyle = item.colour;
      roundRect(context, x + size * 0.28, y + size * 0.34, size * 0.44, size * 0.5, 6); context.fill();
      context.fillStyle = '#5a8a4a';
      context.fillRect(x + size * 0.42, y + size * 0.16, size * 0.16, size * 0.22);
      context.fillStyle = '#f6ead2';
      context.fillRect(x + size * 0.34, y + size * 0.5, size * 0.32, size * 0.1);
    } else {
      context.strokeStyle = item.colour;
      context.lineWidth = 5;
      context.beginPath(); context.arc(x + size * 0.38, y + size * 0.38, size * 0.18, 0, Math.PI * 2); context.stroke();
      context.beginPath(); context.moveTo(x + size * 0.5, y + size * 0.5); context.lineTo(x + size * 0.82, y + size * 0.82); context.stroke();
      context.beginPath(); context.moveTo(x + size * 0.68, y + size * 0.68); context.lineTo(x + size * 0.78, y + size * 0.58); context.stroke();
      context.beginPath(); context.moveTo(x + size * 0.76, y + size * 0.76); context.lineTo(x + size * 0.86, y + size * 0.66); context.stroke();
    }
    if (selected) {
      context.strokeStyle = PALETTE.accent;
      context.lineWidth = 3;
      roundRect(context, x - 2, y - 2, size + 4, size + 4, 12); context.stroke();
    }
  }

  function drawStrip(state) {
    // Bottom strip: dialogue on the left, inventory on the right.
    context.fillStyle = PALETTE.panel;
    context.fillRect(0, FIELD.sceneHeight, FIELD.width, FIELD.height - FIELD.sceneHeight);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, FIELD.sceneHeight, FIELD.width, 3);
    text('THE CLOCKMAKER\u2019S LANTERN', 28, FIELD.sceneHeight + 34, 15, PALETTE.accent, 'left', 700);
    wrapText(state.dialogue, 28, FIELD.sceneHeight + 62, 760, 24, 21);
    // Inventory: two slots, spaced so each name clears the next icon.
    text('INVENTORY', 860, FIELD.sceneHeight + 34, 15, PALETTE.accent, 'left', 700);
    const slots = [ITEM_OIL, ITEM_KEY];
    slots.forEach((itemId, i) => {
      const x = 860 + i * 200;
      const y = FIELD.sceneHeight + 48;
      const owned = state.inventory.includes(itemId);
      context.strokeStyle = owned ? PALETTE.brass : 'rgba(217,164,65,0.35)';
      context.lineWidth = 2;
      roundRect(context, x, y, 56, 56, 10); context.stroke();
      if (owned) drawItemIcon(itemId, x, y, 56, state.selected === itemId);
      else {
        context.fillStyle = 'rgba(246,234,210,0.35)';
        context.font = '16px Georgia, serif';
        context.textAlign = 'center';
        context.fillText('?', x + 28, y + 36);
      }
      text(ITEMS[itemId].name, x + 66, y + 26, 15, owned ? PALETTE.text : 'rgba(246,234,210,0.45)', 'left', 600);
      text(owned ? (state.selected === itemId ? 'Selected — use on clock' : 'Click to select') : 'Not found yet', x + 66, y + 48, 12, PALETTE.muted, 'left');
    });
    text('Click a hotspot to walk there · Keys 1-3 use hotspots · Tab cycles · R restarts', 28, FIELD.height - 14, 14, PALETTE.muted, 'left');
  }

  function wrapText(value, x, y, maxWidth, lineHeight, size) {
    context.font = `${size}px Georgia, 'Times New Roman', serif`;
    context.fillStyle = PALETTE.dialogue;
    context.textAlign = 'left';
    const words = value.split(' ');
    let line = '';
    let cy = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (context.measureText(test).width > maxWidth && line) {
        context.fillText(line, x, cy);
        line = word;
        cy += lineHeight;
      } else line = test;
    }
    if (line) context.fillText(line, x, cy);
  }

  function drawTitle() {
    context.fillStyle = 'rgba(23,16,10,0.72)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    text('THE CLOCKMAKER\u2019S LANTERN', FIELD.width / 2, 300, 54, PALETTE.accent, 'center', 700);
    text('A point and click tale in one attic', FIELD.width / 2, 348, 24, PALETTE.text, 'center');
    text('Talk to Bram. Gather oil and key from the bench.', FIELD.width / 2, 392, 20, PALETTE.muted, 'center');
    text('Then oil the great clock — and wind it.', FIELD.width / 2, 422, 20, PALETTE.muted, 'center');
    text('Click or press Space to begin', FIELD.width / 2, 500, 22, PALETTE.accent, 'center', 600);
  }

  function drawWin(state) {
    // A dark panel so the win line reads clearly over the clock.
    context.fillStyle = 'rgba(23,16,10,0.45)';
    context.fillRect(0, 0, FIELD.width, FIELD.sceneHeight);
    context.fillStyle = 'rgba(23,16,10,0.82)';
    roundRect(context, 300, 150, 680, 190, 18);
    context.fill();
    context.strokeStyle = PALETTE.brass;
    context.lineWidth = 2;
    context.stroke();
    text('THE LANTERN WAKES', FIELD.width / 2, 228, 46, '#ffd678', 'center', 700);
    text('The clock ticks again over the rooftops.', FIELD.width / 2, 276, 22, PALETTE.text, 'center');
    text('Press R to play again', FIELD.width / 2, 316, 18, PALETTE.accent, 'center', 600);
    void state;
  }

  // Small pulsing gold markers so the three hotspots read as usable
  // even in a still screenshot: Bram, the great clock, the workbench.
  function drawHotspotMarkers(time) {
    const pulse = 0.65 + 0.35 * Math.sin(time * 3);
    for (const spot of HOTSPOTS) {
      const cx = spot.x + spot.width - 16;
      const cy = spot.y + 16;
      context.fillStyle = `rgba(232,179,75,${(0.25 * pulse).toFixed(2)})`;
      context.beginPath(); context.arc(cx, cy, 16 + pulse * 4, 0, Math.PI * 2); context.fill();
      context.fillStyle = '#ffd678';
      context.beginPath();
      context.moveTo(cx, cy - 9);
      context.lineTo(cx + 6, cy);
      context.lineTo(cx, cy + 9);
      context.lineTo(cx - 6, cy);
      context.closePath(); context.fill();
    }
  }

  function draw(state, screen, hoverId, time) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawWall(time);
    drawFloor();
    drawClock(state, time);
    drawBench(state);
    drawBram(state, time);
    // Dust motes drifting in the lantern light.
    context.fillStyle = 'rgba(246,234,210,0.5)';
    for (const mote of state.motes) {
      context.beginPath(); context.arc(mote.x, mote.y, mote.size, 0, Math.PI * 2); context.fill();
    }
    drawMira(state, time);
    drawHotspotMarkers(time);
    drawHotspotGlow(hoverId, time);
    drawStrip(state);
    if (screen === SCREEN_TITLE) drawTitle();
    else if (screen === SCREEN_WIN || state.won) drawWin(state);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, view };
}
