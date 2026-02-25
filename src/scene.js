// Office scene - renders background, furniture into a pixel buffer
import {
  MONITOR, MONITOR_GLOW, KEYBOARD, DESK, PLANT, BOOKSHELF,
  CHAIR_SPRITE, COFFEE_MUG,
  FLOOR1, FLOOR2, FLOOR3, RUG1, RUG2, RUG_BORDER
} from './sprites.js';

// Scene dimensions in pixels
export const SCENE_W = 72;
export const SCENE_H = 40;

// Desk positions: { x, y } for each desk slot (main + up to 4 subs)
// Coordinates are top-left of desk sprite
export const DESK_SLOTS = [
  { x: 36, y: 16 },  // main desk (right-center)
  { x: 8,  y: 24 },  // sub 1 (bottom-left)
  { x: 52, y: 24 },  // sub 2 (bottom-right)
  { x: 8,  y: 8 },   // sub 3 (top-left area)
  { x: 52, y: 8 },   // sub 4 (top-right area)
];

// Where characters sit relative to their desk top-left
export const CHAR_OFFSET = { x: 5, y: -11 };
export const MONITOR_OFFSET = { x: 5, y: -8 };
export const KEYBOARD_OFFSET = { x: 5, y: 0 };
export const CHAIR_OFFSET = { x: 6, y: 5 };
export const MUG_OFFSET = { x: 15, y: -1 };

function blitSprite(buf, sprite, ox, oy) {
  for (let y = 0; y < sprite.length; y++) {
    const row = sprite[y];
    const py = oy + y;
    if (py < 0 || py >= SCENE_H) continue;
    for (let x = 0; x < row.length; x++) {
      const px = ox + x;
      if (px < 0 || px >= SCENE_W) continue;
      if (row[x]) buf[py][px] = row[x];
    }
  }
}

export function renderScene(frame) {
  // Create pixel buffer
  const buf = [];
  for (let y = 0; y < SCENE_H; y++) {
    const row = [];
    for (let x = 0; x < SCENE_W; x++) {
      // Floor pattern - checkerboard with slight variation
      const isChecker = ((x >> 2) + (y >> 2)) % 2 === 0;
      // Rug in center
      const inRug = x >= 20 && x <= 52 && y >= 12 && y <= 36;
      const rugBorder = inRug && (x <= 21 || x >= 51 || y <= 13 || y >= 35);
      if (rugBorder) {
        row.push(RUG_BORDER);
      } else if (inRug) {
        row.push(((x + y) % 2 === 0) ? RUG1 : RUG2);
      } else {
        row.push(isChecker ? FLOOR1 : (((x * 7 + y * 3) % 3 === 0) ? FLOOR3 : FLOOR2));
      }
    }
    buf.push(row);
  }

  // Wall at top
  const WALL = [75, 80, 90];
  const WALL2 = [65, 70, 80];
  const BASEBOARD = [90, 70, 50];
  for (let y = 0; y < 6; y++) {
    for (let x = 0; x < SCENE_W; x++) {
      if (y < 5) {
        buf[y][x] = ((x + y) % 8 === 0) ? WALL2 : WALL;
      } else {
        buf[y][x] = BASEBOARD;
      }
    }
  }

  // Window on wall
  const WIN_FRAME = [100, 85, 65];
  const WIN_GLASS = [140, 180, 220];
  const WIN_GLASS2 = [120, 160, 200];
  for (let y = 1; y < 5; y++) {
    for (let x = 28; x < 44; x++) {
      if (x === 28 || x === 43 || x === 35 || x === 36 || y === 1 || y === 4) {
        buf[y][x] = WIN_FRAME;
      } else {
        buf[y][x] = ((x + frame) % 3 === 0) ? WIN_GLASS2 : WIN_GLASS;
      }
    }
  }

  // Bookshelf on left wall
  blitSprite(buf, BOOKSHELF, 2, 0);

  // Plant (on floor near bookshelf)
  blitSprite(buf, PLANT, 14, 7);

  // Main desk area
  const md = DESK_SLOTS[0];
  blitSprite(buf, CHAIR_SPRITE, md.x + CHAIR_OFFSET.x, md.y + CHAIR_OFFSET.y);
  blitSprite(buf, DESK, md.x, md.y);
  const mon = (frame >> 2) % 2 === 0 ? MONITOR : MONITOR_GLOW;
  blitSprite(buf, mon, md.x + MONITOR_OFFSET.x, md.y + MONITOR_OFFSET.y);
  blitSprite(buf, KEYBOARD, md.x + KEYBOARD_OFFSET.x, md.y + KEYBOARD_OFFSET.y);
  blitSprite(buf, COFFEE_MUG, md.x + MUG_OFFSET.x, md.y + MUG_OFFSET.y);

  return buf;
}

export function renderSubDesk(buf, slotIndex, frame) {
  const d = DESK_SLOTS[slotIndex];
  if (!d) return;
  blitSprite(buf, CHAIR_SPRITE, d.x + CHAIR_OFFSET.x, d.y + CHAIR_OFFSET.y);
  blitSprite(buf, DESK, d.x, d.y);
  const mon = ((frame >> 2) + slotIndex) % 2 === 0 ? MONITOR : MONITOR_GLOW;
  blitSprite(buf, mon, d.x + MONITOR_OFFSET.x, d.y + MONITOR_OFFSET.y);
  blitSprite(buf, KEYBOARD, d.x + KEYBOARD_OFFSET.x, d.y + KEYBOARD_OFFSET.y);
}
