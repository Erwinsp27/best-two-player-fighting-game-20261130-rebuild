// Fighters and their moves for Lantern Clash.
// One job only: who the fighters are, what each attack does, and how a
// fresh fighter is built. No round rules and no drawing live here.

import { ROUND, PHYSICS, STAGE } from './tuning.js';

// Range is in fighter widths. Damage is health points out of 100.
export const MOVES = {
  sariJab: {
    id: 'sariJab', name: 'Pole Jab', keyLabel: 'F',
    damage: 6, rangeWidths: 1.1, cooldown: 0.25, recovery: 0.05,
    startup: 0.10, active: 0.09, shape: 'front', low: false, special: false,
  },
  sariSweep: {
    id: 'sariSweep', name: 'Pole Sweep', keyLabel: 'G',
    damage: 12, rangeWidths: 2.5, cooldown: 0.8, recovery: 0.35,
    startup: 0.22, active: 0.12, shape: 'front', low: true, special: false,
  },
  sariFlash: {
    id: 'sariFlash', name: 'Lantern Flash', keyLabel: 'R',
    damage: 16, rangeWidths: 1.5, cooldown: 3.0, recovery: 0.5,
    startup: 0.30, active: 0.14, shape: 'ring', low: false, special: true,
  },
  bimoSlash: {
    id: 'bimoSlash', name: 'Kite-String Slash', keyLabel: 'K',
    damage: 5, rangeWidths: 0.9, cooldown: 0.2, recovery: 0.04,
    startup: 0.08, active: 0.08, shape: 'front', low: false, special: false,
  },
  bimoWhirl: {
    id: 'bimoWhirl', name: 'Spinning Whirl', keyLabel: 'L',
    damage: 10, rangeWidths: 1.0, cooldown: 0.5, recovery: 0.18,
    startup: 0.16, active: 0.12, shape: 'ring', low: false, special: false,
  },
  bimoDive: {
    id: 'bimoDive', name: 'Kite Dive', keyLabel: ';',
    damage: 15, rangeWidths: 1.5, cooldown: 2.5, recovery: 0.45,
    startup: 0.28, active: 0.14, shape: 'dive', low: false, special: true,
    bypassesBlock: true, hitsDucking: true,
  },
};

export const FIGHTER_DEFS = {
  sari: {
    id: 'sari', name: 'Sari', title: 'the Lantern Keeper',
    blurb: 'Long pole, long reach. Keep your distance.',
    speed: PHYSICS.sariSpeed, dashSpeed: PHYSICS.sariDashSpeed,
    height: 118, width: STAGE.fighterWidth,
    moves: [MOVES.sariJab, MOVES.sariSweep, MOVES.sariFlash],
    moveKeys: ['KeyF', 'KeyG', 'KeyR'],
  },
  bimo: {
    id: 'bimo', name: 'Bimo', title: 'the Kite Runner',
    blurb: 'Fast feet, close kite. Slip inside the pole.',
    speed: PHYSICS.bimoSpeed, dashSpeed: PHYSICS.bimoDashSpeed,
    height: 96, width: STAGE.fighterWidth,
    moves: [MOVES.bimoSlash, MOVES.bimoWhirl, MOVES.bimoDive],
    moveKeys: ['KeyK', 'KeyL', 'Semicolon'],
  },
};

export function createFighter(defId, x, facing) {
  const def = FIGHTER_DEFS[defId];
  return {
    defId, def, x, facing,
    y: 0, vy: 0,
    hp: ROUND.startHp,
    state: 'idle', // idle | walk | jump | duck | attack | recovery | hit | ko | win
    stateTime: 0,
    attack: null, attackTime: 0, attackHitDone: false,
    cooldowns: {}, recoveryUntil: 0,
    dashUntil: 0, dashDir: 0, dashReadyAt: 0,
    blocking: false, ducking: false,
    hitFlashUntil: 0, lastDamage: 0, lastDamageUntil: 0,
    attackWhiffed: false,
  };
}

export function moveRangePx(move) {
  return move.rangeWidths * STAGE.fighterWidth;
}

export function fighterFrontEdge(f) {
  return f.x + f.facing * (f.def.width / 2);
}
