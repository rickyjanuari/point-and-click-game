// Every tuning number, colour and hotspot in one place.
// The playfield is a fixed 1280x800 logical area: a painted attic scene
// on top (640 tall) and a dialogue + inventory strip below it. The
// renderer scales the whole field to the window, so no rule below
// depends on the screen size.

export const FIELD = { width: 1280, height: 800, sceneHeight: 640, floorY: 560 };

export const STEP = 1 / 60;

export const MIRA = {
  speed: 260,
  startX: 640,
  groundY: 560,
};

export const PALETTE = {
  backdrop: '#17100a',
  wallTop: '#4a2c1c',
  wallBottom: '#33200f',
  floor: '#5a3a22',
  floorDark: '#462c18',
  rug: '#7a2e2e',
  rugTrim: '#d9a441',
  windowNight: '#1c2b4a',
  moon: '#f4e3b2',
  clockWood: '#3d2412',
  clockFace: '#f2e3c2',
  brass: '#d9a441',
  brassDark: '#a67c2e',
  bench: '#6b4423',
  text: '#f6ead2',
  muted: '#c9a886',
  panel: '#241608',
  panelEdge: '#d9a441',
  dialogue: '#f6ead2',
  accent: '#e8b34b',
  miraCoat: '#b03a2e',
  miraScarf: '#e8b34b',
  bramCoat: '#2e5a4c',
  cat: '#8a6a4a',
};

export const ITEM_OIL = 'oil';
export const ITEM_KEY = 'key';

export const ITEMS = {
  [ITEM_OIL]: { id: ITEM_OIL, name: 'Lantern Oil', short: 'Oil', colour: '#7fb069' },
  [ITEM_KEY]: { id: ITEM_KEY, name: 'Brass Key', short: 'Key', colour: '#d9a441' },
};

// The three hotspots. Each one answers back: hover shows its verb, a
// click walks Mira there first and only then does the thing.
export const HOTSPOTS = [
  {
    id: 'bram',
    label: 'Bram, the clockmaker',
    verb: 'Talk to Bram',
    x: 96, y: 300, width: 190, height: 260,
    walkTo: 300,
  },
  {
    id: 'clock',
    label: 'The great clock',
    verb: 'Use the great clock',
    x: 560, y: 130, width: 170, height: 430,
    walkTo: 790,
  },
  {
    id: 'bench',
    label: 'The workbench',
    verb: 'Search the workbench',
    x: 1010, y: 380, width: 240, height: 180,
    walkTo: 1080,
  },
];

export const DIALOGUE = {
  intro: 'Bram: "The great clock stopped at midnight, Mira. Oil it, wind it — and the lantern will wake."',
  benchFirst: 'Mira takes the lantern oil and the brass key from the bench. Two tools, one sleepy clock.',
  benchAgain: 'The bench holds only shavings and spare gears now. You already have what you need.',
  clockNoItem: 'The clock is dry and still. It needs oil first — then the brass key to wind it.',
  clockOiled: 'Bram nods: "Good hands. Now wind it with the brass key."',
  clockNoOil: 'The gears are dry. Oil them before you wind, or the key will only grind.',
  clockWound: 'The clock ticks again — and high above, the lantern wakes.',
  talkBefore: 'Bram: "Oil from the bench, key from the bench. The clock does the rest."',
  talkAfterOil: 'Bram: "You oiled it — I heard the gears sigh. Now wind it, Mira."',
  talkAfterItems: 'Bram: "Oil and key, both in your hands. The clock is waiting."',
  win: 'The lantern burns gold over the rooftops. Bram smiles: "You woke the night, Mira."',
};

export const BEST_KEY = 'clockmakers-lantern.best';
