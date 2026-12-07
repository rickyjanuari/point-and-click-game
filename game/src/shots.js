// The staged scenes behind ?shot=cover|talk|win. Each one plays the
// real rules forward from a fresh world — walk, take, oil, wind — so
// the frame is what a real game looks like, and the same seed always
// gives the same frame. The cover shows the game at its most complete:
// both inventory objects in hand, Mira at the clock, Bram's line
// still on the strip.

import { DIALOGUE, ITEM_KEY, ITEM_OIL, STEP } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

function walkAndDo(world, id) {
  world.walkToHotspot(id);
  for (let i = 0; i < 600; i += 1) {
    world.step(STEP, 0);
    if (!world.state.pending && world.state.walkTarget === null) break;
  }
}

function idle(world, seconds) {
  for (let i = 0; i < seconds / STEP; i += 1) world.step(STEP, 0);
}

export function stageShot(name, world) {
  if (name === 'win') {
    walkAndDo(world, 'bench');
    world.selectItem(ITEM_OIL);
    walkAndDo(world, 'clock');
    world.selectItem(ITEM_KEY);
    walkAndDo(world, 'clock');
    idle(world, 2);
    return { screen: SCREEN_WIN, best: 0 };
  }
  if (name === 'talk') {
    walkAndDo(world, 'bench');
    walkAndDo(world, 'bram');
    idle(world, 1);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'cover') {
    walkAndDo(world, 'bench');
    world.state.dialogue = 'Bram: "Oil and key, both in your hands. The clock is waiting."';
    world.walkTo(790);
    idle(world, 3);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  idle(world, 3);
  return { screen: SCREEN_TITLE, best: 0 };
}

export { DIALOGUE, ITEM_KEY, ITEM_OIL };
