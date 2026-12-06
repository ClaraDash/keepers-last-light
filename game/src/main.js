// Boot and game loop for The Keeper's Last Light.
//
// The game starts on its title screen; the first click (or Enter) dismisses
// it and play begins. Every animation frame repaints the whole scene from
// the world state, so the picture always matches the story.

import { CANVAS_W, CANVAS_H } from './config.js';
import { drawFrame } from './render.js';
import { attachInput } from './input.js';
import { shotFromUrl, worldForShot, shotOptions, SHOTS } from './shots.js';
import { newWorld, restart } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const shotName = shotFromUrl(window.location.href);
// The start shot keeps the title screen up; the other staged shots skip it.
const skipTitle = Boolean(shotName) && shotName !== 'start';
let world = shotName ? worldForShot(shotName) : newWorld();
let started = skipTitle;
let opts = shotOptions(shotName);

function frame() {
  drawFrame(ctx, world, { title: !started, frozen: opts.frozen, frozenTime: opts.frozenTime });
  requestAnimationFrame(frame);
}

attachInput(canvas, world, {
  onFirstClick() {
    if (!started) started = true;
  },
  onRestart() {
    // Restart in place: the input handlers hold this same world object.
    // A staged shot rebuilds its scene on top of the fresh state.
    restart(world);
    if (shotName) SHOTS[shotName].apply(world);
    started = skipTitle;
  },
});

frame();

// Expose the world for play-testing from the console.
window.__keeper = { world: () => world, canvas };
