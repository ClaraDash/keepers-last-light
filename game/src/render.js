// All canvas painting for The Keeper's Last Light.
// Everything is drawn with canvas paths — no image files. A fresh seeded
// generator is built for every frame, so the stars, grain and speckles land
// in exactly the same place on every run.

import { CANVAS_W, CANVAS_H, PALETTE as P, HOTSPOTS, ITEMS, TITLE_LINE, TITLE_SUB, END_LINE } from './config.js';
import { makeRng, range } from './random.js';
import { STAGES } from './world.js';

const SEED = 20261207;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// ---- the room ----

function drawWall(ctx, rng) {
  ctx.fillStyle = P.stone;
  ctx.fillRect(0, 0, CANVAS_W, 648);
  // Stone blocks: staggered rows with darker mortar lines.
  ctx.strokeStyle = P.stoneDark;
  ctx.lineWidth = 2;
  for (let row = 0; row < 8; row++) {
    const y = row * 82;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();
    const off = row % 2 === 0 ? 0 : 90;
    for (let x = off; x < CANVAS_W; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 82);
      ctx.stroke();
    }
  }
  // Speckle on the stone, seeded so it never moves.
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let i = 0; i < 220; i++) {
    circle(ctx, range(rng, 0, CANVAS_W), range(rng, 0, 648), range(rng, 1, 3));
  }
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 120; i++) {
    circle(ctx, range(rng, 0, CANVAS_W), range(rng, 0, 648), range(rng, 1, 2.5));
  }
}

function drawWindow(ctx, rng, timeMs) {
  const cx = 1012;
  const cy = 178;
  const r = 128;
  // Stone ring.
  ctx.fillStyle = P.stoneLight;
  circle(ctx, cx, cy, r + 14);
  ctx.fillStyle = P.stoneDark;
  circle(ctx, cx, cy, r + 6);
  // Sky and sea, clipped to the round opening.
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r * 0.2);
  sky.addColorStop(0, P.skyTop);
  sky.addColorStop(0.55, P.skyMid);
  sky.addColorStop(0.8, P.horizon);
  sky.addColorStop(1, P.horizonSoft);
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Stars, seeded.
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 46; i++) {
    const sx = cx - r + rng() * r * 2;
    const sy = cy - r + rng() * r * 0.9;
    const tw = 0.5 + 0.5 * Math.sin(timeMs / 900 + i);
    ctx.globalAlpha = 0.35 + 0.55 * tw;
    circle(ctx, sx, sy, 0.8 + rng() * 1.1);
  }
  ctx.globalAlpha = 1;
  // Low sun, half sunk.
  ctx.fillStyle = '#ffd27a';
  circle(ctx, cx - 18, cy + 6, 26);
  ctx.fillStyle = P.horizonSoft;
  circle(ctx, cx - 18, cy + 6, 20);
  // Sea with slow waves.
  ctx.fillStyle = P.seaDeep;
  ctx.fillRect(cx - r, cy + 34, r * 2, r);
  ctx.strokeStyle = P.seaLight;
  ctx.lineWidth = 2;
  for (let w = 0; w < 4; w++) {
    const wy = cy + 52 + w * 18;
    ctx.beginPath();
    for (let x = cx - r; x <= cx + r; x += 8) {
      const yy = wy + Math.sin(x / 34 + timeMs / 1400 + w * 1.7) * 3;
      if (x === cx - r) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // The supply boat, coming in.
  ctx.fillStyle = '#141a2e';
  ctx.beginPath();
  ctx.moveTo(cx - 62, cy + 58);
  ctx.lineTo(cx + 34, cy + 58);
  ctx.lineTo(cx + 22, cy + 78);
  ctx.lineTo(cx - 50, cy + 78);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - 30, cy + 30, 5, 28);
  ctx.beginPath();
  ctx.moveTo(cx - 25, cy + 30);
  ctx.lineTo(cx + 2, cy + 44);
  ctx.lineTo(cx - 25, cy + 52);
  ctx.closePath();
  ctx.fill();
  // Window crossbars.
  ctx.strokeStyle = P.stoneDark;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  ctx.restore();
}

function drawFloor(ctx, rng) {
  ctx.fillStyle = P.wood;
  ctx.fillRect(0, 648, CANVAS_W, 152);
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = 648 + i * 17;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();
  }
  // Plank seams and grain, seeded.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 60; i++) {
    const x = range(rng, 0, CANVAS_W);
    const y = range(rng, 650, 796);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + range(rng, 20, 70), y + range(rng, -2, 2));
    ctx.stroke();
  }
}

// ---- the three hotspots ----

function drawChart(ctx, world) {
  const read = world.stage !== STAGES.START;
  ctx.save();
  ctx.translate(268, 268);
  ctx.rotate(-0.06);
  // Pinned paper.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  rr(ctx, -78, -96, 156, 192, 4);
  ctx.fill();
  ctx.fillStyle = P.paper;
  rr(ctx, -82, -100, 156, 192, 4);
  ctx.fill();
  ctx.strokeStyle = P.paperDark;
  ctx.lineWidth = 2;
  rr(ctx, -82, -100, 156, 192, 4);
  ctx.stroke();
  // Pins.
  ctx.fillStyle = P.brassDark;
  circle(ctx, -68, -86, 5);
  circle(ctx, 60, -86, 5);
  // The reef coastline.
  ctx.strokeStyle = '#4a6a8a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-60, 60);
  ctx.bezierCurveTo(-30, 10, 10, 40, 30, -10);
  ctx.bezierCurveTo(45, -45, 60, -30, 62, -60);
  ctx.stroke();
  ctx.strokeStyle = '#7a4a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-50, -40);
  ctx.lineTo(-10, -10);
  ctx.lineTo(20, -55);
  ctx.stroke();
  // Cross marks for the reef rocks.
  ctx.strokeStyle = '#a03a2a';
  ctx.lineWidth = 2.5;
  for (const [x, y] of [[-28, 22], [8, -2], [38, 30]]) {
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 6);
    ctx.lineTo(x + 6, y + 6);
    ctx.moveTo(x + 6, y - 6);
    ctx.lineTo(x - 6, y + 6);
    ctx.stroke();
  }
  // Compass rose, top-left where the sea is clear.
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-52, -78);
  ctx.lineTo(-52, -56);
  ctx.moveTo(-63, -67);
  ctx.lineTo(-41, -67);
  ctx.stroke();
  circle(ctx, -52, -67, 2);
  // Margin note, down in the clear water at the bottom of the chart.
  ctx.fillStyle = read ? '#3a2a1a' : 'rgba(58,42,26,0.55)';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('oil in the chest —', -66, 66);
  ctx.fillText('key in my pocket', -66, 84);
  ctx.restore();
}

function drawChest(ctx, world) {
  const open = world.stage !== STAGES.START && world.stage !== STAGES.CHART_READ;
  const cx = 1004;
  const cy = 592;
  ctx.save();
  ctx.translate(cx, cy);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, 0, 92, 118, 16);
  // Body.
  ctx.fillStyle = P.woodDark;
  rr(ctx, -104, -6, 208, 96, 8);
  ctx.fill();
  ctx.fillStyle = P.wood;
  rr(ctx, -98, 0, 196, 84, 6);
  ctx.fill();
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 62, 2);
    ctx.lineTo(i * 62, 82);
    ctx.stroke();
  }
  // Iron bands.
  ctx.fillStyle = '#3d3a38';
  ctx.fillRect(-98, 8, 196, 10);
  ctx.fillRect(-98, 66, 196, 10);
  // Lid: closed, or swung open on its back hinge.
  if (open) {
    // Dark interior, with the oil can inside.
    ctx.fillStyle = '#241a10';
    rr(ctx, -92, -2, 184, 14, 4);
    ctx.fill();
    // The oil can peeking out of the open chest.
    ctx.fillStyle = '#7a8a99';
    rr(ctx, -26, -34, 52, 36, 6);
    ctx.fill();
    ctx.fillStyle = '#5a6a79';
    ctx.fillRect(-26, -40, 14, 10);
    ctx.beginPath();
    ctx.moveTo(26, -30);
    ctx.lineTo(44, -44);
    ctx.lineTo(44, -26);
    ctx.closePath();
    ctx.fill();
    // Lid hinged at the back-left corner, swung up and open.
    ctx.save();
    ctx.translate(-98, -4);
    ctx.rotate(-1.15);
    ctx.fillStyle = P.woodLight;
    rr(ctx, 0, -26, 196, 26, 10);
    ctx.fill();
    ctx.fillStyle = P.wood;
    rr(ctx, 6, -20, 184, 14, 8);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = P.woodLight;
    rr(ctx, -98, -34, 196, 36, 12);
    ctx.fill();
    ctx.strokeStyle = P.woodDark;
    ctx.lineWidth = 2;
    rr(ctx, -98, -34, 196, 36, 12);
    ctx.stroke();
    // Lock.
    ctx.fillStyle = P.brass;
    rr(ctx, -14, -8, 28, 24, 4);
    ctx.fill();
    ctx.fillStyle = P.brassDark;
    circle(ctx, 0, 2, 4);
    ctx.fillRect(-2, 2, 4, 8);
  }
  ctx.restore();
}

function drawLamp(ctx, world, timeMs) {
  const lit = world.stage === STAGES.LAMP_LIT;
  const oiled = world.stage === STAGES.LAMP_OILED || lit;
  const cx = 640;
  // Glow behind the lamp when it burns.
  if (lit) {
    const flicker = 0.85 + 0.15 * Math.sin(timeMs / 240) * Math.sin(timeMs / 97);
    const glow = ctx.createRadialGradient(cx, 300, 10, cx, 300, 320 * flicker);
    glow.addColorStop(0, 'rgba(255, 220, 130, 0.55)');
    glow.addColorStop(0.5, 'rgba(255, 190, 90, 0.18)');
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 340, -20, 680, 680);
  }
  // Chain from the ceiling.
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, 168);
  ctx.stroke();
  ctx.fillStyle = P.brassDark;
  for (let i = 0; i < 6; i++) circle(ctx, cx, 20 + i * 26, 7);
  // Cap and glass housing.
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.moveTo(cx - 42, 196);
  ctx.lineTo(cx + 42, 196);
  ctx.lineTo(cx + 26, 168);
  ctx.lineTo(cx - 26, 168);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = lit ? 'rgba(255, 236, 170, 0.95)' : 'rgba(210, 220, 230, 0.28)';
  rr(ctx, cx - 58, 196, 116, 118, 22);
  ctx.fill();
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 4;
  rr(ctx, cx - 58, 196, 116, 118, 22);
  ctx.stroke();
  // The burner and wick.
  ctx.fillStyle = P.brassDark;
  ctx.fillRect(cx - 16, 296, 32, 18);
  if (oiled) {
    ctx.fillStyle = '#4a3418';
    ctx.fillRect(cx - 5, 282, 10, 16);
  }
  // Flame when lit, with a gentle flicker.
  if (lit) {
    const f = Math.sin(timeMs / 180) * 4;
    ctx.fillStyle = '#ff9a2a';
    ctx.beginPath();
    ctx.moveTo(cx, 244 + f * 0.4);
    ctx.bezierCurveTo(cx - 22, 268, cx - 12, 292, cx, 292);
    ctx.bezierCurveTo(cx + 12, 292, cx + 22, 268, cx, 244 + f * 0.4);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(cx, 262);
    ctx.bezierCurveTo(cx - 10, 276, cx - 6, 290, cx, 290);
    ctx.bezierCurveTo(cx + 6, 290, cx + 10, 276, cx, 262);
    ctx.fill();
  }
  // Base.
  ctx.fillStyle = P.brass;
  ctx.beginPath();
  ctx.moveTo(cx - 58, 314);
  ctx.lineTo(cx + 58, 314);
  ctx.lineTo(cx + 40, 340);
  ctx.lineTo(cx - 40, 340);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.brassBright;
  ctx.fillRect(cx - 58, 314, 116, 4);
}

// ---- the people ----

function drawMira(ctx, timeMs) {
  const bob = Math.sin(timeMs / 700) * 2;
  const cx = 512;
  const base = 648;
  ctx.save();
  ctx.translate(cx, base + bob);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, 0, 2, 62, 10);
  // Long skirt.
  ctx.fillStyle = '#5a4a6e';
  ctx.beginPath();
  ctx.moveTo(-34, -118);
  ctx.lineTo(34, -118);
  ctx.lineTo(52, 0);
  ctx.lineTo(-52, 0);
  ctx.closePath();
  ctx.fill();
  // Apron.
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(-24, -112);
  ctx.lineTo(24, -112);
  ctx.lineTo(30, -30);
  ctx.lineTo(-30, -30);
  ctx.closePath();
  ctx.fill();
  // Bodice and arms.
  ctx.fillStyle = '#7a5a8a';
  rr(ctx, -30, -158, 60, 44, 12);
  ctx.fill();
  ctx.strokeStyle = '#7a5a8a';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-26, -148);
  ctx.lineTo(-52, -104);
  ctx.moveTo(26, -148);
  ctx.lineTo(48, -110);
  ctx.stroke();
  // Hands.
  ctx.fillStyle = '#e8b98a';
  circle(ctx, -52, -102, 8);
  circle(ctx, 48, -108, 8);
  // Head, hair bun and face.
  ctx.fillStyle = '#e8b98a';
  circle(ctx, 0, -180, 24);
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(0, -184, 25, Math.PI, 0);
  ctx.fill();
  circle(ctx, 0, -208, 12);
  ctx.fillStyle = '#2b2419';
  circle(ctx, -8, -182, 2.5);
  circle(ctx, 8, -182, 2.5);
  ctx.strokeStyle = '#a03a2a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -172, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // A brass key hangs at her belt — the one in her pocket.
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 3;
  circle(ctx, 30, -64, 7);
  ctx.beginPath();
  ctx.moveTo(30, -57);
  ctx.lineTo(30, -44);
  ctx.moveTo(30, -48);
  ctx.lineTo(36, -48);
  ctx.stroke();
  ctx.restore();
}

function drawSoot(ctx, timeMs) {
  const tail = Math.sin(timeMs / 500) * 6;
  const cx = 748;
  const base = 648;
  ctx.save();
  ctx.translate(cx, base);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, 0, 0, 44, 8);
  // Body.
  ctx.fillStyle = '#23232e';
  ellipse(ctx, 0, -22, 34, 24);
  // Tail, swaying.
  ctx.strokeStyle = '#23232e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(30, -16);
  ctx.quadraticCurveTo(52, -30, 46 + tail, -52);
  ctx.stroke();
  // Head and ears.
  circle(ctx, -24, -44, 17);
  ctx.beginPath();
  ctx.moveTo(-38, -54);
  ctx.lineTo(-34, -68);
  ctx.lineTo(-26, -56);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, -56);
  ctx.lineTo(-10, -70);
  ctx.lineTo(-4, -56);
  ctx.closePath();
  ctx.fill();
  // Green eyes.
  ctx.fillStyle = '#9ad97a';
  circle(ctx, -30, -46, 2.5);
  circle(ctx, -19, -46, 2.5);
  ctx.restore();
}

// ---- hotspot glow, tooltip, dialogue, inventory ----

function drawHotspotGlow(ctx, world, timeMs) {
  const hs = HOTSPOTS[world.focused];
  const id = world.hovered ?? (hs ? hs.id : null);
  if (!id) return;
  const spot = HOTSPOTS.find((h) => h.id === id);
  if (!spot) return;
  const pulse = 0.22 + 0.08 * Math.sin(timeMs / 300);
  const glow = ctx.createRadialGradient(spot.x, spot.y, 4, spot.x, spot.y, spot.r + 26);
  glow.addColorStop(0, `rgba(255, 207, 110, ${pulse + 0.25})`);
  glow.addColorStop(1, 'rgba(255, 207, 110, 0)');
  ctx.fillStyle = glow;
  circle(ctx, spot.x, spot.y, spot.r + 26);
  ctx.strokeStyle = 'rgba(255, 207, 110, 0.9)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(spot.x, spot.y, spot.r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // Tooltip.
  const label = `${spot.label} — ${spot.hint}`;
  ctx.font = '15px Georgia, serif';
  const w = ctx.measureText(label).width + 24;
  const tx = Math.max(12, Math.min(CANVAS_W - w - 12, spot.x - w / 2));
  const ty = spot.y - spot.r - 44;
  ctx.fillStyle = 'rgba(23, 26, 46, 0.92)';
  rr(ctx, tx, ty, w, 30, 6);
  ctx.fill();
  ctx.strokeStyle = P.panelEdge;
  ctx.lineWidth = 1;
  rr(ctx, tx, ty, w, 30, 6);
  ctx.stroke();
  ctx.fillStyle = P.accent;
  ctx.fillText(label, tx + 12, ty + 20);
}

function drawDialogue(ctx, world) {
  ctx.fillStyle = P.panel;
  rr(ctx, 24, 656, CANVAS_W - 48, 62, 10);
  ctx.fill();
  ctx.strokeStyle = P.panelEdge;
  ctx.lineWidth = 1.5;
  rr(ctx, 24, 656, CANVAS_W - 48, 62, 10);
  ctx.stroke();
  ctx.fillStyle = P.accent;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('MIRA', 44, 678);
  ctx.fillStyle = P.text;
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, world.dialogue, 44, 700, CANVAS_W - 88, 21);
  if (world.sootLine) {
    ctx.fillStyle = P.muted;
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText(world.sootLine, 44, 714);
  }
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lh;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}

function drawInventory(ctx, world) {
  const y = 730;
  const h = 58;
  ctx.fillStyle = '#10122a';
  ctx.fillRect(0, y, CANVAS_W, 70);
  ctx.fillStyle = P.muted;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('INVENTORY', 28, y + 34);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#7a7590';
  ctx.textAlign = 'right';
  ctx.fillText('1–3 select · Esc cancel · Tab cycle · Enter use · R restart', CANVAS_W - 28, y + 34);
  ctx.textAlign = 'left';
  let x = 150;
  world.inventory.forEach((id, i) => {
    const item = ITEMS[id];
    const selected = world.selected === id;
    ctx.fillStyle = selected ? '#3a2f1a' : '#1d2038';
    rr(ctx, x, y + 8, 96, 44, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? P.accent : P.panelEdge;
    ctx.lineWidth = selected ? 2.5 : 1.5;
    rr(ctx, x, y + 8, 96, 44, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, x + 24, y + 30);
    ctx.fillStyle = selected ? P.accent : P.text;
    ctx.font = `${selected ? 'bold ' : ''}14px Georgia, serif`;
    ctx.fillText(item.short, x + 44, y + 35);
    ctx.fillStyle = P.muted;
    ctx.font = '12px Georgia, serif';
    ctx.fillText(String(i + 1), x + 6, y + 22);
    x += 108;
  });
}

function drawItemIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'key') {
    ctx.strokeStyle = P.brassBright;
    ctx.lineWidth = 3;
    circle(ctx, 0, 0, 6);
    ctx.beginPath();
    ctx.moveTo(5, 3);
    ctx.lineTo(14, 12);
    ctx.moveTo(10, 8);
    ctx.lineTo(14, 4);
    ctx.stroke();
  } else if (id === 'matches') {
    ctx.fillStyle = '#c65a3a';
    rr(ctx, -9, -7, 18, 14, 2);
    ctx.fill();
    ctx.fillStyle = '#f2e3c2';
    ctx.fillRect(-9, -7, 18, 4);
    ctx.strokeStyle = '#ffd97a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, 10);
    ctx.lineTo(10, 16);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#7a8a99';
    rr(ctx, -9, -6, 18, 13, 3);
    ctx.fill();
    ctx.fillStyle = '#5a6a79';
    ctx.fillRect(-9, -10, 5, 5);
    ctx.beginPath();
    ctx.moveTo(9, -2);
    ctx.lineTo(15, -8);
    ctx.lineTo(15, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// ---- title and end screens ----

function drawTitle(ctx, rng) {
  ctx.fillStyle = 'rgba(12, 14, 32, 0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = P.accent;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('A POINT-AND-CLICK TALE', CANVAS_W / 2, 250);
  ctx.fillStyle = P.text;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText(TITLE_LINE, CANVAS_W / 2, 330);
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(340, 360);
  ctx.lineTo(940, 360);
  ctx.stroke();
  ctx.fillStyle = P.muted;
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Mira the keeper must relight the great lamp before the supply boat', CANVAS_W / 2, 400);
  ctx.fillText('comes in at dusk. Read the chart. Open the chest. Oil the lamp.', CANVAS_W / 2, 428);
  ctx.fillStyle = P.text;
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Click a hotspot, or Tab to choose it and Enter to use it.', CANVAS_W / 2, 480);
  ctx.fillText('1–3 pick an item from your pack · Esc puts it away · R starts over', CANVAS_W / 2, 508);
  ctx.fillStyle = P.accent;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— Click anywhere to begin —', CANVAS_W / 2, 580);
  ctx.textAlign = 'left';
}

function drawEnd(ctx) {
  ctx.fillStyle = 'rgba(12, 14, 32, 0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = P.lampGlow;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The light is back.', CANVAS_W / 2, 330);
  ctx.fillStyle = P.text;
  ctx.font = '20px Georgia, serif';
  ctx.fillText(END_LINE, CANVAS_W / 2, 380);
  ctx.fillStyle = P.muted;
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Mira did it — chart, chest, oil and one brave match.', CANVAS_W / 2, 420);
  ctx.fillStyle = P.accent;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Press R to play again', CANVAS_W / 2, 480);
  ctx.textAlign = 'left';
}

// ---- the frame ----

export function drawFrame(ctx, world, opts) {
  const timeMs = opts.frozen ? opts.frozenTime : Date.now();
  const rng = makeRng(SEED);
  drawWall(ctx, rng);
  drawWindow(ctx, rng, timeMs);
  drawFloor(ctx, rng);
  drawChart(ctx, world);
  drawChest(ctx, world);
  drawLamp(ctx, world, timeMs);
  drawMira(ctx, timeMs);
  drawSoot(ctx, timeMs);
  if (!opts.title && !world.ended) {
    drawHotspotGlow(ctx, world, timeMs);
    drawDialogue(ctx, world);
    drawInventory(ctx, world);
  }
  if (opts.title) drawTitle(ctx, rng);
  if (world.ended) drawEnd(ctx);
}
