// Character rendering and animation
import { MAIN_CHAR, makeSubChar, THOUGHT_BUBBLE } from './sprites.js';
import { DESK_SLOTS, CHAR_OFFSET, SCENE_W, SCENE_H } from './scene.js';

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

function getFrame(charSprites, action, frameNum) {
  switch (action) {
    case 'coding':
    case 'writing':
    case 'editing':
      return frameNum % 2 === 0 ? charSprites.typing0 : charSprites.typing1;
    case 'thinking':
    case 'planning':
    case 'analyzing':
      return charSprites.thinking;
    case 'reading':
    case 'reviewing':
      return frameNum % 4 < 2 ? charSprites.idle0 : charSprites.idle1;
    default:
      // idle with occasional blink
      return frameNum % 12 < 10 ? charSprites.idle0 : charSprites.idle1;
  }
}

export function renderMainChar(buf, action, frame) {
  const slot = DESK_SLOTS[0];
  const sprite = getFrame(MAIN_CHAR, action, frame);
  blitSprite(buf, sprite, slot.x + CHAR_OFFSET.x, slot.y + CHAR_OFFSET.y);

  // Thought bubble for thinking
  if (action === 'thinking' || action === 'planning' || action === 'analyzing') {
    blitSprite(buf, THOUGHT_BUBBLE, slot.x + CHAR_OFFSET.x + 6, slot.y + CHAR_OFFSET.y - 6);
  }
}

const subCharCache = new Map();

export function renderSubChar(buf, slotIndex, subagentIndex, action, frame) {
  if (!subCharCache.has(subagentIndex)) {
    subCharCache.set(subagentIndex, makeSubChar(subagentIndex));
  }
  const charSprites = subCharCache.get(subagentIndex);
  const slot = DESK_SLOTS[slotIndex];
  if (!slot) return;
  const sprite = getFrame(charSprites, action, frame);
  blitSprite(buf, sprite, slot.x + CHAR_OFFSET.x, slot.y + CHAR_OFFSET.y);

  if (action === 'thinking' || action === 'planning') {
    blitSprite(buf, THOUGHT_BUBBLE, slot.x + CHAR_OFFSET.x + 6, slot.y + CHAR_OFFSET.y - 6);
  }
}
