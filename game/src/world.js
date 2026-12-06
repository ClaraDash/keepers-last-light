// World state and the puzzle rules of The Keeper's Last Light.
//
// Story order (the only order that works):
//   1. read the sea chart
//   2. use the brass key on the chest -> chest opens, oil can joins the inventory
//   3. use the oil can on the lamp -> the lamp is oiled
//   4. strike a match on the lamp -> the lamp lights, the game ends
// Any other use refuses with a fitting line instead of breaking the game.

import { DIALOGUE, ITEMS } from './config.js';

export const STAGES = {
  START: 'start',
  CHART_READ: 'chart',
  CHEST_OPEN: 'chest',
  LAMP_OILED: 'oiled',
  LAMP_LIT: 'lit',
};

export function newWorld() {
  return {
    stage: STAGES.START,
    inventory: [ITEMS.key.id, ITEMS.matches.id],
    selected: null, // id of the selected inventory item, or null
    hovered: null, // id of the hovered hotspot, or null
    focused: 0, // index into HOTSPOTS for keyboard focus
    dialogue: DIALOGUE.start,
    sootLine: '',
    moves: 0,
    ended: false,
  };
}

export function hasItem(world, id) {
  return world.inventory.includes(id);
}

function say(world, line) {
  world.dialogue = line;
  world.moves += 1;
}

// What happens when the player clicks a hotspot with no item selected.
export function useHotspot(world, hotspotId) {
  if (world.ended) return;
  if (hotspotId === 'chart') {
    if (world.stage === STAGES.START) {
      world.stage = STAGES.CHART_READ;
      say(world, DIALOGUE.chartFirst);
      world.sootLine = DIALOGUE.soot;
    } else {
      say(world, DIALOGUE.chartAgain);
    }
    return;
  }
  if (hotspotId === 'chest') {
    if (world.stage === STAGES.CHART_READ) {
      say(world, DIALOGUE.chestLocked);
    } else if (world.stage === STAGES.START) {
      say(world, DIALOGUE.oilBeforeChart);
    } else {
      say(world, DIALOGUE.chestOpen);
    }
    return;
  }
  if (hotspotId === 'lamp') {
    if (world.stage === STAGES.LAMP_OILED) {
      say(world, DIALOGUE.lampOiled);
    } else if (world.stage === STAGES.LAMP_LIT) {
      say(world, DIALOGUE.lampLit);
    } else {
      say(world, DIALOGUE.lampDry);
    }
    return;
  }
}

// What happens when the player uses a selected inventory item on a hotspot.
export function useItemOn(world, itemId, hotspotId) {
  if (world.ended) return;
  const clear = () => {
    world.selected = null;
  };
  if (itemId === 'key' && hotspotId === 'chest') {
    if (world.stage === STAGES.START) {
      say(world, DIALOGUE.oilBeforeChart);
      clear();
      return;
    }
    if (world.stage === STAGES.CHART_READ) {
      world.stage = STAGES.CHEST_OPEN;
      if (!hasItem(world, 'oil')) world.inventory.push('oil');
      say(world, DIALOGUE.chestOpen);
      clear();
      return;
    }
    say(world, DIALOGUE.chestOpen);
    clear();
    return;
  }
  if (itemId === 'key') {
    say(world, DIALOGUE.keyWrong);
    clear();
    return;
  }
  if (itemId === 'oil' && hotspotId === 'lamp') {
    if (world.stage === STAGES.CHEST_OPEN) {
      world.stage = STAGES.LAMP_OILED;
      say(world, DIALOGUE.lampOiled);
    } else if (world.stage === STAGES.LAMP_OILED) {
      say(world, DIALOGUE.lampOiled);
    } else {
      say(world, DIALOGUE.lampDry);
    }
    clear();
    return;
  }
  if (itemId === 'oil') {
    say(world, DIALOGUE.wrongUse);
    clear();
    return;
  }
  if (itemId === 'matches' && hotspotId === 'lamp') {
    if (world.stage === STAGES.LAMP_OILED) {
      world.stage = STAGES.LAMP_LIT;
      world.ended = true;
      say(world, DIALOGUE.lampLit);
    } else {
      say(world, DIALOGUE.matchDry);
    }
    clear();
    return;
  }
  if (itemId === 'matches') {
    say(world, DIALOGUE.wrongUse);
    clear();
    return;
  }
  say(world, DIALOGUE.wrongUse);
  clear();
}

// Select an inventory slot by number (1-based), or toggle it off.
export function selectSlot(world, index) {
  if (world.ended) return;
  const id = world.inventory[index];
  if (!id) return;
  world.selected = world.selected === id ? null : id;
}

// Restart from the beginning.
export function restart(world) {
  const fresh = newWorld();
  Object.assign(world, fresh);
}
