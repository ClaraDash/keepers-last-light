// The Keeper's Last Light — static configuration.
// Palette, hotspots, inventory items and Mira's dialogue lines live here so
// the rest of the game reads them instead of hard-coding them.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// Dusk palette: indigo sky, a band of orange at the horizon, warm brass,
// grey stone and brown wood.
export const PALETTE = {
  skyTop: '#1c2340',
  skyMid: '#3a3f66',
  horizon: '#e8833a',
  horizonSoft: '#f2a65e',
  seaDeep: '#232c4d',
  seaLight: '#4a5a8a',
  stone: '#8d8578',
  stoneDark: '#5f584d',
  stoneLight: '#b3aa9a',
  wood: '#6e4a2f',
  woodDark: '#4a2f1c',
  woodLight: '#96683f',
  brass: '#d9a441',
  brassBright: '#ffd97a',
  brassDark: '#8a5f1a',
  lampGlow: '#ffe9a8',
  ink: '#2b2419',
  paper: '#f2e3c2',
  paperDark: '#d8c49a',
  panel: '#171a2e',
  panelEdge: '#4a4a66',
  text: '#f5ecd7',
  muted: '#b9b3a3',
  accent: '#ffcf6e',
};

// Hotspots, in draw order. Each one is a circle on the canvas: the lamp
// hangs in the middle of the room, the chart is pinned on the left wall,
// the chest sits on the floor to the right.
export const HOTSPOTS = [
  {
    id: 'lamp',
    label: 'Brass Lamp',
    x: 640,
    y: 300,
    r: 105,
    hint: 'The great lamp, cold and dark.',
  },
  {
    id: 'chart',
    label: 'Sea Chart',
    x: 268,
    y: 268,
    r: 92,
    hint: 'A chart of the reef, pinned to the wall.',
  },
  {
    id: 'chest',
    label: 'Supply Chest',
    x: 1004,
    y: 592,
    r: 104,
    hint: 'The supply chest. Locked tight.',
  },
];

// Inventory items. The oil can is hidden until the chest is opened.
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', short: 'Key', color: '#d9a441' },
  matches: { id: 'matches', name: 'Box of Matches', short: 'Matches', color: '#c65a3a' },
  oil: { id: 'oil', name: 'Oil Can', short: 'Oil Can', color: '#7a8a99' },
};

// What Mira says. She remembers what the player has already done, so the
// line changes as the story moves forward. Each entry is picked by the
// current story stage.
export const DIALOGUE = {
  start:
    'Mira: The lamp is dark and the supply boat comes at dusk. I have to light it before then.',
  chartFirst:
    'Mira: The chart marks the reef — and a note in the margin: "oil in the chest, key in my pocket."',
  chartAgain:
    'Mira: The chart again. Reef, rocks, and that note about the chest. Right.',
  chestLocked:
    'Mira: Locked. The key is right here in my pocket, though.',
  chestOpen:
    'Mira: There it is — the oil can. The lamp drinks this, not hope.',
  oilBeforeChart:
    'Mira: Hold on. I should read the chart first — the lamp has its own way of being lit.',
  lampDry:
    'Mira: The lamp is bone dry. Oil first, then a match, or I will burn my fingers for nothing.',
  lampOiled:
    'Mira: Oiled and ready. One match and the whole bay will see us.',
  lampLit:
    'Mira: The light is back. Out there, the boat will see it. Soot, we did it.',
  wrongUse:
    'Mira: That will not work here. Think, Mira. Chart, chest, oil, match.',
  matchDry:
    'Mira: Not yet — a match on a dry lamp is just a wasted match.',
  keyWrong:
    'Mira: The key fits the chest, not that.',
  soot: 'Soot: *purrs, and bats at a loose thread on the chart*',
};

export const END_LINE = 'The light is back — the boat will find its way home.';
export const TITLE_LINE = "The Keeper's Last Light";
export const TITLE_SUB = 'A lighthouse tale · click, or press Tab and Enter';
