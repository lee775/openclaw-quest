import fs from 'fs';
import path from 'path';
import { EventEmitter } from 'events';

const home = process.env.HOME || process.env.USERPROFILE || '';
const stateDir = path.join(home, '.openclaw');
const stateFile = path.join(stateDir, 'quest-state.json');

export class StateWatcher extends EventEmitter {
  constructor() {
    super();
    this.state = {
      main: { action: 'idle', detail: '대기 중...', timestamp: Date.now() },
      subagents: []
    };
    this._interval = null;
  }

  start() {
    this._readState();
    this._interval = setInterval(() => this._readState(), 500);
  }

  stop() {
    if (this._interval) clearInterval(this._interval);
  }

  _readState() {
    try {
      if (!fs.existsSync(stateFile)) return;
      const raw = fs.readFileSync(stateFile, 'utf-8');
      const data = JSON.parse(raw);
      // Support old format { action, detail, timestamp }
      if (data.action && !data.main) {
        this.state = {
          main: { action: data.action, detail: data.detail || '', timestamp: data.timestamp || Date.now() },
          subagents: []
        };
      } else {
        this.state = {
          main: data.main || { action: 'idle', detail: '', timestamp: Date.now() },
          subagents: data.subagents || []
        };
      }
      this.emit('change', this.state);
    } catch { /* ignore */ }
  }

  setState(mainAction, mainDetail, subagents = []) {
    if (!fs.existsSync(stateDir)) fs.mkdirSync(stateDir, { recursive: true });
    const state = {
      main: { action: mainAction, detail: mainDetail, timestamp: Date.now() },
      subagents
    };
    fs.writeFileSync(stateFile, JSON.stringify(state));
  }
}
