// Screenshot staging for The Keeper's Last Light.
//
// The game reads ?shot=start|play|end from the page URL. Each scene puts the
// world into a fixed state and freezes the animation clock, so a screenshot
// taken twice is the same frame. This is a dev convenience: the shots are
// taken from the real game code, not from a mock.

import { DIALOGUE, HOTSPOTS } from './config.js';
import { FROZEN_TIME_MS } from './random.js';
import { STAGES, newWorld } from './world.js';

// The three staged scenes, in the order shots.json lists them.
export const SHOTS = {
  start: {
    title: true,
    frozen: true,
    apply(world) {
      // Fresh world, title screen on top.
    },
  },
  play: {
    title: false,
    frozen: true,
    apply(world) {
      // Mid-play: the chart is read, the chest is open, the oil can is in
      // hand and the lamp is under the cursor.
      world.stage = STAGES.CHEST_OPEN;
      if (!world.inventory.includes('oil')) world.inventory.push('oil');
      world.selected = 'oil';
      world.dialogue = DIALOGUE.chestOpen;
      world.sootLine = DIALOGUE.soot;
      world.hovered = 'lamp';
      world.focused = HOTSPOTS.findIndex((h) => h.id === 'lamp');
    },
  },
  end: {
    title: false,
    frozen: true,
    apply(world) {
      // The lamp is lit: the end screen over the glowing room.
      world.stage = STAGES.LAMP_LIT;
      world.ended = true;
      world.dialogue = DIALOGUE.lampLit;
      world.hovered = null;
    },
  },
};

export function shotFromUrl(url) {
  // Read ?shot= without a base URL, so the game names no network address.
  const query = String(url).split('?')[1] || '';
  const name = new URLSearchParams(query).get('shot');
  if (name && name in SHOTS) return name;
  return null;
}

// Build a world already staged for the named shot, or a fresh world when
// there is no shot.
export function worldForShot(name) {
  const world = newWorld();
  if (name) SHOTS[name].apply(world);
  return world;
}

export function shotOptions(name) {
  if (!name) return { title: false, frozen: false, frozenTime: FROZEN_TIME_MS };
  return {
    title: SHOTS[name].title,
    frozen: SHOTS[name].frozen,
    frozenTime: FROZEN_TIME_MS,
  };
}
