// Mouse and keyboard input for The Keeper's Last Light.
//
// Mouse: hovering a hotspot glows it and shows its tooltip; clicking it
// uses it, or uses the selected inventory item on it. Clicking an inventory
// slot selects that item.
// Keyboard: Tab cycles the hotspots, Enter uses the focused one, 1-3 select
// inventory items, Esc puts the selected item away, R restarts the game.

import { HOTSPOTS } from './config.js';
import { selectSlot, useHotspot, useItemOn, restart } from './world.js';

export function hotspotAt(x, y) {
  for (const hs of HOTSPOTS) {
    const dx = x - hs.x;
    const dy = y - hs.y;
    if (dx * dx + dy * dy <= hs.r * hs.r) return hs;
  }
  return null;
}

// Inventory slots live in a strip at the bottom of the canvas; this maps a
// click to a slot index, or -1 when the click is elsewhere.
export function inventorySlotAt(x, y, world) {
  if (y < 738 || y > 782) return -1;
  const rel = x - 150;
  if (rel < 0) return -1;
  const slot = Math.floor(rel / 108);
  if (slot < 0 || slot >= world.inventory.length) return -1;
  if (rel % 108 > 96) return -1;
  return slot;
}

export function attachInput(canvas, world, hooks) {
  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toCanvas(event);
    const hs = hotspotAt(x, y);
    world.hovered = hs ? hs.id : null;
    canvas.style.cursor = hs ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    world.hovered = null;
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (event) => {
    if (hooks.onFirstClick) hooks.onFirstClick();
    if (world.ended) return;
    const { x, y } = toCanvas(event);
    const slot = inventorySlotAt(x, y, world);
    if (slot >= 0) {
      selectSlot(world, slot);
      return;
    }
    const hs = hotspotAt(x, y);
    if (!hs) return;
    if (world.selected) useItemOn(world, world.selected, hs.id);
    else useHotspot(world, hs.id);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      world.focused = (world.focused + 1) % HOTSPOTS.length;
      world.hovered = null;
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      if (hooks.onFirstClick) hooks.onFirstClick();
      if (world.ended) return;
      const hs = HOTSPOTS[world.focused];
      if (!hs) return;
      if (world.selected) useItemOn(world, world.selected, hs.id);
      else useHotspot(world, hs.id);
      return;
    }
    if (event.key === 'Escape') {
      world.selected = null;
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      restart(world);
      if (hooks.onRestart) hooks.onRestart();
      return;
    }
    if (event.key >= '1' && event.key <= '3') {
      selectSlot(world, Number(event.key) - 1);
    }
  });
}
