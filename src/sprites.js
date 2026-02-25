// Pixel art sprite data as 2D arrays of [r,g,b] or null (transparent)
// Each sprite is an array of rows, each row an array of pixels

const T = null; // transparent

// ── Colors ──
const SKIN  = [255, 220, 177];
const SKIN2 = [240, 200, 160];
const HAIR_BLK = [50, 40, 35];
const HAIR_BRN = [120, 70, 40];
const SHIRT_W = [240, 240, 245];
const SHIRT_B = [70, 130, 200];
const PANTS = [60, 70, 90];
const SHOE = [40, 35, 30];
const EYE = [30, 30, 40];
const MOUTH = [200, 100, 100];

// Sub-agent hat colors
export const HAT_COLORS = [
  [220, 60, 60],   // red
  [60, 180, 60],   // green
  [220, 180, 40],  // yellow
  [180, 60, 220],  // purple
  [60, 200, 200],  // cyan
  [220, 130, 40],  // orange
];

// Sub-agent shirt colors
export const SHIRT_COLORS = [
  [200, 80, 80],
  [80, 180, 80],
  [200, 180, 60],
  [160, 80, 200],
  [80, 180, 200],
  [200, 140, 60],
];

// ── Main character facing down (12px tall) ──
// Frames: [idle0, idle1, typing0, typing1, thinking, reading]
function makeChar(shirt, hair) {
  const S = shirt, H = hair;
  // idle frame 0
  const idle0 = [
    [T,T,T,H,H,H,T,T,T],
    [T,T,H,H,H,H,H,T,T],
    [T,T,H,SKIN,SKIN,SKIN,H,T,T],
    [T,T,SKIN,EYE,SKIN,EYE,SKIN,T,T],
    [T,T,T,SKIN,MOUTH,SKIN,T,T,T],
    [T,T,S,S,S,S,S,T,T],
    [T,S,S,S,S,S,S,S,T],
    [T,T,SKIN2,S,S,S,SKIN2,T,T],
    [T,T,T,PANTS,PANTS,PANTS,T,T,T],
    [T,T,PANTS,PANTS,T,PANTS,PANTS,T,T],
    [T,T,SHOE,SHOE,T,SHOE,SHOE,T,T],
  ];
  // idle frame 1 (blink)
  const idle1 = idle0.map((row, y) => y === 3
    ? [T,T,SKIN,SKIN2,SKIN,SKIN2,SKIN,T,T]
    : [...row]
  );
  // typing frame 0
  const typing0 = [
    [T,T,T,H,H,H,T,T,T],
    [T,T,H,H,H,H,H,T,T],
    [T,T,H,SKIN,SKIN,SKIN,H,T,T],
    [T,T,SKIN,EYE,SKIN,EYE,SKIN,T,T],
    [T,T,T,SKIN,SKIN,SKIN,T,T,T],
    [T,T,S,S,S,S,S,T,T],
    [T,S,S,S,S,S,S,S,T],
    [T,SKIN2,T,S,S,S,T,SKIN2,T],
    [T,T,T,PANTS,PANTS,PANTS,T,T,T],
    [T,T,PANTS,PANTS,T,PANTS,PANTS,T,T],
    [T,T,SHOE,SHOE,T,SHOE,SHOE,T,T],
  ];
  // typing frame 1
  const typing1 = [
    [T,T,T,H,H,H,T,T,T],
    [T,T,H,H,H,H,H,T,T],
    [T,T,H,SKIN,SKIN,SKIN,H,T,T],
    [T,T,SKIN,EYE,SKIN,EYE,SKIN,T,T],
    [T,T,T,SKIN,SKIN,SKIN,T,T,T],
    [T,T,S,S,S,S,S,T,T],
    [T,S,S,S,S,S,S,S,T],
    [SKIN2,T,T,S,S,S,T,T,SKIN2],
    [T,T,T,PANTS,PANTS,PANTS,T,T,T],
    [T,T,PANTS,PANTS,T,PANTS,PANTS,T,T],
    [T,T,SHOE,SHOE,T,SHOE,SHOE,T,T],
  ];
  // thinking (hand on chin)
  const thinking = [
    [T,T,T,H,H,H,T,T,T],
    [T,T,H,H,H,H,H,T,T],
    [T,T,H,SKIN,SKIN,SKIN,H,T,T],
    [T,T,SKIN,EYE,SKIN,EYE,SKIN,T,T],
    [T,T,SKIN2,SKIN,MOUTH,SKIN,T,T,T],
    [T,T,S,S,S,S,S,T,T],
    [T,S,S,S,S,S,S,S,T],
    [T,T,SKIN2,S,S,S,SKIN2,T,T],
    [T,T,T,PANTS,PANTS,PANTS,T,T,T],
    [T,T,PANTS,PANTS,T,PANTS,PANTS,T,T],
    [T,T,SHOE,SHOE,T,SHOE,SHOE,T,T],
  ];

  return { idle0, idle1, typing0, typing1, thinking };
}

export const MAIN_CHAR = makeChar(SHIRT_B, HAIR_BLK);

export function makeSubChar(index) {
  const ci = index % HAT_COLORS.length;
  return makeChar(SHIRT_COLORS[ci], HAT_COLORS[ci]);
}

// ── Thought bubble (small) ──
const BUB = [200, 200, 210];
export const THOUGHT_BUBBLE = [
  [T,T,T,BUB,BUB,BUB,BUB,BUB,T],
  [T,T,BUB,BUB,BUB,BUB,BUB,BUB,BUB],
  [T,T,BUB,BUB,[80,80,90],BUB,[80,80,90],BUB,BUB],
  [T,T,BUB,BUB,BUB,BUB,BUB,BUB,BUB],
  [T,T,T,BUB,BUB,BUB,BUB,BUB,T],
  [T,T,T,T,BUB,BUB,T,T,T],
  [T,T,T,T,T,BUB,T,T,T],
];

// ── Furniture sprites ──
const DESK_TOP = [160, 120, 80];
const DESK_SIDE = [130, 95, 60];
const DESK_LEG = [100, 75, 50];
const MON_FRAME = [50, 50, 55];
const MON_SCREEN = [40, 60, 100];
const MON_GLOW = [60, 90, 140];
const KEY_BASE = [60, 60, 65];
const KEY_KEY = [80, 80, 88];

// Monitor (8w x 8h)
export const MONITOR = [
  [T,MON_FRAME,MON_FRAME,MON_FRAME,MON_FRAME,MON_FRAME,MON_FRAME,T],
  [MON_FRAME,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_FRAME],
  [MON_FRAME,MON_SCREEN,MON_GLOW,MON_SCREEN,MON_SCREEN,MON_GLOW,MON_SCREEN,MON_FRAME],
  [MON_FRAME,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_FRAME],
  [MON_FRAME,MON_SCREEN,MON_GLOW,MON_GLOW,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_FRAME],
  [MON_FRAME,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_GLOW,MON_SCREEN,MON_FRAME],
  [T,MON_FRAME,MON_FRAME,MON_FRAME,MON_FRAME,MON_FRAME,MON_FRAME,T],
  [T,T,T,MON_FRAME,MON_FRAME,T,T,T],
];

// Monitor glow frame 2
export const MONITOR_GLOW = [
  [T,MON_FRAME,MON_FRAME,MON_FRAME,MON_FRAME,MON_FRAME,MON_FRAME,T],
  [MON_FRAME,MON_SCREEN,MON_SCREEN,MON_GLOW,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_FRAME],
  [MON_FRAME,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_GLOW,MON_SCREEN,MON_SCREEN,MON_FRAME],
  [MON_FRAME,MON_SCREEN,MON_GLOW,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_GLOW,MON_FRAME],
  [MON_FRAME,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_GLOW,MON_SCREEN,MON_SCREEN,MON_FRAME],
  [MON_FRAME,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_SCREEN,MON_FRAME],
  [T,MON_FRAME,MON_FRAME,MON_FRAME,MON_FRAME,MON_FRAME,MON_FRAME,T],
  [T,T,T,MON_FRAME,MON_FRAME,T,T,T],
];

// Keyboard (8w x 3h)
export const KEYBOARD = [
  [KEY_BASE,KEY_KEY,KEY_KEY,KEY_KEY,KEY_KEY,KEY_KEY,KEY_KEY,KEY_BASE],
  [KEY_BASE,KEY_KEY,KEY_KEY,KEY_KEY,KEY_KEY,KEY_KEY,KEY_KEY,KEY_BASE],
  [KEY_BASE,KEY_BASE,KEY_KEY,KEY_KEY,KEY_KEY,KEY_KEY,KEY_BASE,KEY_BASE],
];

// Desk surface (18w x 6h)
export const DESK = (() => {
  const rows = [];
  for (let y = 0; y < 6; y++) {
    const row = [];
    for (let x = 0; x < 18; x++) {
      if (y === 0) row.push(DESK_TOP);
      else if (y === 5) row.push(x > 1 && x < 4 || x > 13 && x < 16 ? DESK_LEG : T);
      else row.push(x === 0 || x === 17 ? DESK_SIDE : DESK_TOP);
    }
    rows.push(row);
  }
  return rows;
})();

// ── Plant (6w x 10h) ──
const LEAF1 = [60, 160, 80];
const LEAF2 = [40, 140, 60];
const LEAF3 = [80, 180, 100];
const POT = [180, 100, 60];
const POT2 = [150, 80, 45];
const DIRT = [100, 70, 40];

export const PLANT = [
  [T,T,LEAF2,LEAF1,T,T],
  [T,LEAF1,LEAF3,LEAF2,LEAF1,T],
  [LEAF2,LEAF3,LEAF1,LEAF3,LEAF2,LEAF1],
  [T,LEAF1,LEAF2,LEAF1,LEAF3,T],
  [T,T,LEAF3,LEAF1,T,T],
  [T,T,T,LEAF2,T,T],
  [T,T,POT,POT,T,T],
  [T,POT,DIRT,DIRT,POT,T],
  [T,POT,POT2,POT2,POT,T],
  [T,T,POT,POT,T,T],
];

// ── Bookshelf (10w x 14h) ──
const SHELF = [140, 100, 60];
const SHELF2 = [120, 85, 50];
const BOOK1 = [180, 50, 50];
const BOOK2 = [50, 100, 180];
const BOOK3 = [50, 160, 80];
const BOOK4 = [200, 180, 50];
const BOOK5 = [160, 60, 160];
const BOOK6 = [80, 80, 80];

export const BOOKSHELF = [
  [SHELF,SHELF,SHELF,SHELF,SHELF,SHELF,SHELF,SHELF,SHELF,SHELF],
  [SHELF2,BOOK1,BOOK2,BOOK3,BOOK1,BOOK4,BOOK5,BOOK2,BOOK6,SHELF2],
  [SHELF2,BOOK1,BOOK2,BOOK3,BOOK1,BOOK4,BOOK5,BOOK2,BOOK6,SHELF2],
  [SHELF2,BOOK1,BOOK2,BOOK3,T,BOOK4,BOOK5,BOOK2,BOOK6,SHELF2],
  [SHELF,SHELF,SHELF,SHELF,SHELF,SHELF,SHELF,SHELF,SHELF,SHELF],
  [SHELF2,BOOK4,BOOK5,BOOK1,BOOK6,BOOK3,BOOK2,BOOK4,BOOK1,SHELF2],
  [SHELF2,BOOK4,BOOK5,BOOK1,BOOK6,BOOK3,BOOK2,BOOK4,BOOK1,SHELF2],
  [SHELF2,BOOK4,BOOK5,BOOK1,BOOK6,BOOK3,BOOK2,BOOK4,BOOK1,SHELF2],
  [SHELF,SHELF,SHELF,SHELF,SHELF,SHELF,SHELF,SHELF,SHELF,SHELF],
  [SHELF2,BOOK2,BOOK6,BOOK4,BOOK1,BOOK5,T,T,BOOK3,SHELF2],
  [SHELF2,BOOK2,BOOK6,BOOK4,BOOK1,BOOK5,T,T,BOOK3,SHELF2],
  [SHELF2,BOOK2,BOOK6,BOOK4,BOOK1,BOOK5,T,T,BOOK3,SHELF2],
  [SHELF,SHELF,SHELF,SHELF,SHELF,SHELF,SHELF,SHELF,SHELF,SHELF],
];

// ── Chair (6w x 4h) ──
const CHAIR = [70, 70, 80];
const CHAIR2 = [55, 55, 65];

export const CHAIR_SPRITE = [
  [T,CHAIR,CHAIR,CHAIR,CHAIR,T],
  [CHAIR2,CHAIR,CHAIR,CHAIR,CHAIR,CHAIR2],
  [T,T,CHAIR2,CHAIR2,T,T],
  [T,CHAIR2,T,T,CHAIR2,T],
];

// ── Floor tile colors ──
export const FLOOR1 = [45, 50, 58];
export const FLOOR2 = [40, 45, 52];
export const FLOOR3 = [50, 55, 62];

// ── Rug colors ──
export const RUG1 = [120, 50, 50];
export const RUG2 = [140, 60, 55];
export const RUG_BORDER = [100, 40, 40];

// ── Coffee mug (3w x 4h) ──
const MUG = [220, 220, 225];
const COFFEE = [80, 50, 30];
const STEAM = [200, 200, 210];

export const COFFEE_MUG = [
  [T,STEAM,T],
  [MUG,COFFEE,MUG],
  [MUG,COFFEE,MUG],
  [T,MUG,T],
];
