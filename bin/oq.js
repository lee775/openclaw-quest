#!/usr/bin/env node
import { startViewer } from '../src/viewer.js';
const demo = process.argv.includes('--demo');
startViewer({ demo });
