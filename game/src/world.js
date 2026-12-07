// The game's rules and state, with no drawing and no browser in it:
// Mira's walk, the three hotspots, the two inventory objects, the
// oil-then-wind puzzle, and Bram, who remembers what you already did.
// step() advances one fixed step; walkToHotspot() sends Mira walking
// and queues the action for when she arrives, so a click answers at
// once and the deed happens where she stands.

import { DIALOGUE, FIELD, HOTSPOTS, ITEM_KEY, ITEM_OIL, MIRA, STEP } from './config.js';

export const EVENT_PICKUP = 1;
export const EVENT_OILED = 2;
export const EVENT_WIN = 4;
export const EVENT_TALK = 8;

export function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.width && y >= spot.y && y <= spot.y + spot.height) return spot;
  }
  return null;
}

export function createWorld(random) {
  const state = {
    miraX: MIRA.startX,
    walkTarget: null,
    pending: null,
    facing: -1,
    walking: false,
    inventory: [],
    selected: null,
    oiled: false,
    wound: false,
    won: false,
    benchTaken: false,
    talked: 0,
    dialogue: DIALOGUE.intro,
    ticks: 0,
    elapsed: 0,
    motes: [],
  };
  for (let i = 0; i < 26; i += 1) {
    state.motes.push({ x: random() * FIELD.width, y: random() * 560, speed: 6 + random() * 14, size: 1 + random() * 2 });
  }

  function has(item) {
    return state.inventory.includes(item);
  }

  function addItem(item) {
    if (!has(item)) state.inventory.push(item);
    state.selected = item;
  }

  function talkLine() {
    if (state.won) return DIALOGUE.win;
    if (state.oiled) return DIALOGUE.talkAfterOil;
    if (state.benchTaken) return DIALOGUE.talkAfterItems;
    return DIALOGUE.talkBefore;
  }

  function doHotspot(id) {
    let events = 0;
    if (id === 'bram') {
      state.talked += 1;
      state.dialogue = talkLine();
      events |= EVENT_TALK;
    } else if (id === 'bench') {
      if (!state.benchTaken) {
        state.benchTaken = true;
        addItem(ITEM_OIL);
        addItem(ITEM_KEY);
        state.selected = ITEM_KEY;
        state.dialogue = DIALOGUE.benchFirst;
        events |= EVENT_PICKUP;
      } else {
        state.dialogue = DIALOGUE.benchAgain;
      }
    } else if (id === 'clock') {
      if (state.won) {
        state.dialogue = DIALOGUE.win;
      } else if (state.selected === ITEM_OIL && !state.oiled) {
        state.oiled = true;
        state.dialogue = DIALOGUE.clockOiled;
        events |= EVENT_OILED;
      } else if (state.selected === ITEM_KEY && state.oiled) {
        state.wound = true;
        state.won = true;
        state.dialogue = DIALOGUE.clockWound;
        events |= EVENT_WIN;
      } else if (state.selected === ITEM_KEY && !state.oiled) {
        state.dialogue = DIALOGUE.clockNoOil;
      } else {
        state.dialogue = DIALOGUE.clockNoItem;
      }
    }
    return events;
  }

  function walkToHotspot(id) {
    const spot = HOTSPOTS.find((s) => s.id === id);
    if (!spot) return 0;
    state.walkTarget = spot.walkTo;
    state.pending = id;
    // If Mira is already standing at the spot, do it at once.
    if (Math.abs(state.miraX - spot.walkTo) < 6) {
      state.walkTarget = null;
      state.pending = null;
      return doHotspot(id);
    }
    return 0;
  }

  // Walk to a plain x position without using anything on arrival
  // (used by the staged cover shot, so Mira poses by the clock
  // without winding it before it is oiled).
  function walkTo(x) {
    state.walkTarget = x;
    state.pending = null;
  }

  function selectItem(item) {
    if (has(item)) state.selected = state.selected === item ? null : item;
  }

  function step(dt, direction) {
    let events = 0;
    state.elapsed += dt;
    state.ticks += 1;
    for (const mote of state.motes) {
      mote.y += mote.speed * dt;
      if (mote.y > 560) { mote.y = 0; mote.x = random() * FIELD.width; }
    }
    let move = direction;
    if (state.walkTarget !== null) {
      const diff = state.walkTarget - state.miraX;
      move = diff > 4 ? 1 : diff < -4 ? -1 : 0;
      if (move === 0) {
        state.walkTarget = null;
        const pending = state.pending;
        state.pending = null;
        if (pending) events |= doHotspot(pending);
      }
    }
    if (move !== 0) {
      state.facing = move;
      state.walking = true;
      state.miraX = Math.min(FIELD.width - 60, Math.max(60, state.miraX + move * MIRA.speed * dt));
    } else {
      state.walking = false;
    }
    return events;
  }

  return { state, step, walkToHotspot, walkTo, selectItem, has, doHotspot, talkLine };
}

export { STEP };
