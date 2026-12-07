// Boot and the one loop: input is read every frame, the world
// advances in fixed 1/60 s steps, and the renderer paints what is
// there. The game moves between three screens: title, play and win.
// ?shot=cover|talk|win (with &seed=N) stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady for
// a screenshot.

import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_OILED, EVENT_PICKUP, EVENT_TALK, EVENT_WIN } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
// Exposed for playtests and debugging; the game itself never reads it.
window.__game = world;
const renderer = createRenderer(canvas);
const audio = createAudio();

function announce(message) {
  status.textContent = message;
}

function playEvents(events) {
  if (events & EVENT_PICKUP) audio.pickup();
  else if (events & EVENT_OILED) audio.oiled();
  else if (events & EVENT_WIN) audio.win();
  else if (events & EVENT_TALK) audio.click();
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, null, world.state.elapsed);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, renderer.view);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  function startGame() {
    screen = SCREEN_PLAY;
    announce(world.state.dialogue);
  }

  input.on('hotspot', (id) => {
    audio.unlock();
    audio.click();
    if (screen === SCREEN_TITLE) { startGame(); return; }
    if (screen !== SCREEN_PLAY) return;
    const events = world.walkToHotspot(id);
    playEvents(events);
    announce(world.state.dialogue);
  });
  input.on('inventory', (item) => {
    if (screen !== SCREEN_PLAY) return;
    world.selectItem(item);
    audio.click();
    announce(`${item === 'oil' ? 'Lantern Oil' : 'Brass Key'} selected. Click the great clock to use it.`);
  });
  input.on('confirm', (id) => {
    if (screen === SCREEN_TITLE) { startGame(); return; }
    if (screen === SCREEN_WIN) return;
    const events = world.walkToHotspot(id);
    playEvents(events);
    announce(world.state.dialogue);
  });
  input.on('select', (id) => {
    announce(`Hotspot: ${id}. Press Space to use it.`);
  });

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    if (input.takeRestart()) {
      const fresh = createWorld(createRandom(seed));
      Object.assign(world.state, fresh.state);
      world.state.dialogue = 'Bram: "The great clock stopped at midnight, Mira. Oil it, wind it — and the lantern will wake."';
      screen = SCREEN_PLAY;
      announce(world.state.dialogue);
    }
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP) {
        const events = world.step(STEP, input.direction());
        playEvents(events);
        if (events & (EVENT_PICKUP | EVENT_OILED | EVENT_WIN)) announce(world.state.dialogue);
        if (world.state.won) screen = SCREEN_WIN;
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, screen === SCREEN_PLAY ? input.hover() : null, world.state.elapsed);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) announce('Paused — the attic waits for you.');
  });

  announce('The Clockmaker\u2019s Lantern. Click or press Space to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
