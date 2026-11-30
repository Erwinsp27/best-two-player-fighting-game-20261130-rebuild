// Keyboard and mouse input for Lantern Clash.
// One job only: turn raw keys and clicks into per-fighter intents, with
// edge-triggered jumps, attacks and dashes, and simultaneous keys for both
// players. No game rules live here.

import { FIGHTER_DEFS } from './fighters.js';

const held = new Set();
let justPressed = new Set();
let lastTap = {};

export function isHeld(code) { return held.has(code); }

export function keyDown(code) {
  if (!held.has(code)) {
    justPressed.add(code);
    // Double-tap dash: two quick taps of a move key in the same direction.
    const now = performance.now();
    const last = lastTap[code] || 0;
    if (now - last < 260) justPressed.add('DOUBLE_' + code);
    lastTap[code] = now;
  }
  held.add(code);
}

export function keyUp(code) {
  held.delete(code);
}

export function clearTransient() {
  justPressed = new Set();
}

export function clearAllKeys() {
  held.clear();
  justPressed = new Set();
}

function pressed(code) { return justPressed.has(code); }

function fighterIntent(defId, moveCodes, leftCode, rightCode, jumpCode, duckCode, dashCode) {
  const def = FIGHTER_DEFS[defId];
  let attackPressed = null;
  for (let i = 0; i < moveCodes.length; i++) {
    if (pressed(moveCodes[i])) { attackPressed = def.moves[i]; break; }
  }
  let dash = false;
  let dashDir = 0;
  if (pressed(dashCode)) { dash = true; }
  // Double-tap a move key to dash in that direction.
  if (pressed('DOUBLE_' + leftCode)) { dash = true; dashDir = -1; }
  if (pressed('DOUBLE_' + rightCode)) { dash = true; dashDir = 1; }
  return {
    left: held.has(leftCode),
    right: held.has(rightCode),
    jump: pressed(jumpCode),
    duck: held.has(duckCode),
    attackPressed,
    dash,
    dashDir,
  };
}

export function readIntents() {
  return {
    sari: fighterIntent('sari', ['KeyF', 'KeyG', 'KeyR'], 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'ShiftLeft'),
    bimo: fighterIntent('bimo', ['KeyK', 'KeyL', 'Semicolon'], 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'ShiftRight'),
  };
}

export function actionKeyPressed() {
  return pressed('Enter') || pressed('Space');
}

export function pauseKeyPressed() {
  return pressed('KeyP') || pressed('Escape');
}

export function muteKeyPressed() {
  return pressed('KeyM');
}

export const CONTROL_TEXT = {
  sari: 'P1: A/D move · W jump · S block · F jab · G sweep · R flash',
  bimo: 'P2: ◀/▶ move · ▲ jump · ▼ block · K slash · L whirl · ; dive',
};
