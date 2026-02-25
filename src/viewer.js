// Main viewer - composites scene + characters, renders with half-block technique
import { renderScene, renderSubDesk, SCENE_W, SCENE_H } from './scene.js';
import { renderMainChar, renderSubChar } from './characters.js';
import { StateWatcher } from './watcher.js';

const ESC = '\x1b';
const CSI = ESC + '[';

function fg(r, g, b) { return `${CSI}38;2;${r};${g};${b}m`; }
function bg(r, g, b) { return `${CSI}48;2;${r};${g};${b}m`; }
const RESET = `${CSI}0m`;
const HIDE_CURSOR = `${CSI}?25l`;
const SHOW_CURSOR = `${CSI}?25h`;
const CLEAR = `${CSI}2J${CSI}H`;
const BOLD = `${CSI}1m`;

// Convert pixel buffer to half-block string
function bufferToString(buf, width, height) {
  const lines = [];
  for (let y = 0; y < height; y += 2) {
    let line = '';
    for (let x = 0; x < width; x++) {
      const top = buf[y]?.[x] || [0, 0, 0];
      const bot = buf[y + 1]?.[x] || [0, 0, 0];
      // ▀ char: fg = top pixel, bg = bottom pixel
      line += fg(top[0], top[1], top[2]) + bg(bot[0], bot[1], bot[2]) + '▀';
    }
    line += RESET;
    lines.push(line);
  }
  return lines;
}

function padRight(s, len) {
  // Strip ANSI for length calc
  const vis = s.replace(/\x1b\[[^m]*m/g, '');
  const need = len - vis.length;
  return need > 0 ? s + ' '.repeat(need) : s;
}

const ACTION_ICONS = {
  idle: '😴', coding: '⌨️', writing: '✍️', editing: '✏️',
  thinking: '💭', planning: '📋', analyzing: '🔍',
  reading: '📖', reviewing: '👀', searching: '🔎',
  running: '🏃', testing: '🧪', deploying: '🚀',
};

function actionIcon(action) {
  return ACTION_ICONS[action] || '🔧';
}

function formatTime() {
  const now = new Date();
  let h = now.getHours(), m = now.getMinutes();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')} ${ampm}`;
}

function renderFrame(state, frame) {
  const mainAction = state.main?.action || 'idle';
  const subs = state.subagents || [];

  // Build pixel buffer
  const buf = renderScene(frame);

  // Render sub-agent desks (only if active)
  for (let i = 0; i < subs.length && i < 4; i++) {
    renderSubDesk(buf, i + 1, frame);
    renderSubChar(buf, i + 1, i, subs[i].action || 'idle', frame);
  }

  // Main character on top
  renderMainChar(buf, mainAction, frame);

  // Convert to terminal output
  const pixelLines = bufferToString(buf, SCENE_W, SCENE_H);
  const boxW = SCENE_W + 2;

  const out = [];

  // Title bar
  const BORDER_C = fg(100, 140, 180);
  const TITLE_C = fg(255, 120, 80);
  const TIME_C = fg(160, 170, 180);

  const title = ` 🦞 OPENCLAW OFFICE`;
  const time = `[${formatTime()}] `;
  const titlePad = boxW - title.length - time.length - 2;

  out.push(BORDER_C + '╔' + '═'.repeat(boxW) + '╗' + RESET);
  out.push(BORDER_C + '║' + RESET + BOLD + TITLE_C + title + RESET +
    ' '.repeat(Math.max(0, titlePad)) + TIME_C + time + BORDER_C + '║' + RESET);
  out.push(BORDER_C + '╠' + '═'.repeat(boxW) + '╣' + RESET);

  // Scene lines
  for (const line of pixelLines) {
    out.push(BORDER_C + '║' + RESET + line + BORDER_C + '║' + RESET);
  }

  // Status bar
  out.push(BORDER_C + '╠' + '═'.repeat(boxW) + '╣' + RESET);

  const mainDetail = state.main?.detail || '';
  const mainLine = ` 메인: ${actionIcon(mainAction)} ${mainAction}${mainDetail ? ' - "' + mainDetail + '"' : ''}`;
  out.push(BORDER_C + '║' + RESET + padRight(fg(220, 220, 230) + mainLine, boxW) + BORDER_C + '║' + RESET);

  for (let i = 0; i < subs.length && i < 4; i++) {
    const s = subs[i];
    const sLine = ` 서브${i + 1}: ${actionIcon(s.action)} ${s.action}${s.detail ? ' - "' + s.detail + '"' : ''}`;
    const colors = [[220,120,120],[120,220,120],[220,220,120],[120,120,220]];
    const c = colors[i % 4];
    out.push(BORDER_C + '║' + RESET + padRight(fg(c[0], c[1], c[2]) + sLine, boxW) + BORDER_C + '║' + RESET);
  }

  if (subs.length === 0) {
    out.push(BORDER_C + '║' + RESET + padRight(fg(100, 100, 110) + ' 서브에이전트 없음', boxW) + BORDER_C + '║' + RESET);
  }

  out.push(BORDER_C + '╚' + '═'.repeat(boxW) + '╝' + RESET);

  return out.join('\n');
}

// Demo mode state cycling
function createDemoDriver() {
  const states = [
    { main: { action: 'idle', detail: '대기 중...' }, subagents: [] },
    { main: { action: 'thinking', detail: 'architecture design' }, subagents: [] },
    { main: { action: 'coding', detail: 'writing TitleScreen.cs' }, subagents: [] },
    { main: { action: 'coding', detail: 'implementing player movement' },
      subagents: [{ id: 'a1', action: 'thinking', detail: 'server features' }] },
    { main: { action: 'coding', detail: 'refactoring GameManager' },
      subagents: [
        { id: 'a1', action: 'coding', detail: 'API endpoints' },
        { id: 'a2', action: 'reading', detail: 'documentation' }
      ] },
    { main: { action: 'reading', detail: 'reviewing PR #42' },
      subagents: [
        { id: 'a1', action: 'testing', detail: 'unit tests' },
        { id: 'a2', action: 'coding', detail: 'database schema' },
        { id: 'a3', action: 'thinking', detail: 'optimization' }
      ] },
    { main: { action: 'deploying', detail: 'pushing to production' },
      subagents: [{ id: 'a1', action: 'analyzing', detail: 'performance metrics' }] },
    { main: { action: 'coding', detail: 'hotfix for login bug' }, subagents: [] },
  ];
  let idx = 0;
  return {
    get state() { return states[idx]; },
    tick(frame) {
      if (frame % 25 === 0) idx = (idx + 1) % states.length;
    }
  };
}

export function startViewer({ demo = false } = {}) {
  const watcher = new StateWatcher();
  const demoDriver = demo ? createDemoDriver() : null;

  if (!demo) watcher.start();

  process.stdout.write(HIDE_CURSOR + CLEAR);

  let frame = 0;
  const interval = setInterval(() => {
    if (demoDriver) demoDriver.tick(frame);
    const state = demo ? demoDriver.state : watcher.state;
    const output = renderFrame(state, frame);
    process.stdout.write(CSI + 'H' + output);
    frame++;
  }, 200);

  function cleanup() {
    clearInterval(interval);
    watcher.stop();
    process.stdout.write(SHOW_CURSOR + RESET + '\n');
    process.exit(0);
  }

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);

  // Windows: handle Ctrl+C
  if (process.platform === 'win32') {
    import('readline').then(readline => {
      const rl = readline.createInterface({ input: process.stdin });
      rl.on('close', cleanup);
    });
  }
}
