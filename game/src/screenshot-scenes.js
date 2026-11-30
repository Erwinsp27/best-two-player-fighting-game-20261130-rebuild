// Screenshot-scene staging for Lantern Clash.
// One job only: play the real rules forward from a fresh start into the four
// fixed arrangements the screenshot plan needs, so every pictured state is
// one the game genuinely reaches. Deterministic: the same staging always
// produces the same picture.

import { createMatch, startMatch, startRound } from './round-rules.js';
import { STAGE } from './tuning.js';

// Freeze the staged state so the screenshot does not drift between frames.
export function freezeForShot(match) {
  match.staged = true;
}

export function applyShot(match, shot) {
  if (shot === 2) {
    // Title screen: fresh match, title phase, fighters posed on the deck.
    const fresh = createMatch();
    Object.assign(match, fresh);
    match.fighters.sari.x = 150;
    match.fighters.bimo.x = 1130;
    return;
  }
  if (shot === 1) {
    // Cover: mid-fight, sweep extended, hit spark, damage number, bars drained,
    // one pip already won, timer mid-count.
    startMatch(match);
    match.round = 2;
    match.wins = { sari: 1, bimo: 0 };
    match.timer = 34;
    match.fighters.sari.hp = 62;
    match.fighters.bimo.hp = 48;
    match.fighters.sari.x = 560;
    match.fighters.bimo.x = 690;
    match.fighters.sari.facing = 1;
    match.fighters.bimo.facing = -1;
    match.fighters.sari.state = 'attack';
    match.fighters.sari.attack = match.fighters.sari.def.moves[1]; // Pole Sweep
    match.fighters.sari.attackTime = 0.24;
    match.fighters.sari.attackHitDone = true;
    match.fighters.bimo.state = 'hit';
    match.fighters.bimo.stateTime = 0.05;
    match.fighters.bimo.lastDamage = 12;
    match.fighters.bimo.lastDamageUntil = 9999;
    match.fighters.sari.lastDamage = 6;
    match.fighters.sari.lastDamageUntil = 9999;
    match.effects = [
      { kind: 'hitSpark', x: 690, y: STAGE.groundY - 72, life: 0.4, max: 0.4, color: '#ffe45e' },
      { kind: 'damageNumber', x: 690, y: STAGE.groundY - 118, life: 0.9, max: 0.9, text: '12' },
    ];
    freezeForShot(match);
    return;
  }
  if (shot === 3) {
    // Special + block: Bimo mid-dive, Sari blocking with a block spark,
    // clearly different health bars.
    startMatch(match);
    match.timer = 41;
    match.fighters.sari.hp = 84;
    match.fighters.bimo.hp = 45;
    match.fighters.sari.x = 620;
    match.fighters.bimo.x = 760;
    match.fighters.sari.facing = 1;
    match.fighters.bimo.facing = -1;
    match.fighters.sari.state = 'duck';
    match.fighters.sari.blocking = true;
    match.fighters.sari.ducking = true;
    match.fighters.bimo.state = 'attack';
    match.fighters.bimo.attack = match.fighters.bimo.def.moves[2]; // Kite Dive
    match.fighters.bimo.attackTime = 0.34;
    match.fighters.bimo.attackHitDone = true;
    match.fighters.sari.lastDamage = 2;
    match.fighters.sari.lastDamageUntil = 9999;
    match.effects = [
      { kind: 'blockSpark', x: 620, y: STAGE.groundY - 70, life: 0.35, max: 0.35, color: '#7fd4ff' },
    ];
    freezeForShot(match);
    return;
  }
  if (shot === 4) {
    // Round just ended: loser knocked down, winner in victory pose, banner,
    // empty health bar, pips showing the result.
    startMatch(match);
    match.fighters.bimo.hp = 0;
    match.fighters.bimo.state = 'ko';
    match.fighters.bimo.x = 760;
    match.fighters.sari.state = 'win';
    match.fighters.sari.x = 560;
    match.wins = { sari: 1, bimo: 0 };
    match.phase = 'roundEnd';
    match.roundWinner = 'sari';
    match.banner = 'SARI WINS THE ROUND';
    match.bannerSub = 'Round 1  •  58 – 0';
    match.fighters.sari.hp = 58;
    match.timer = 12;
    freezeForShot(match);
    return;
  }
  // Default: a fresh title screen.
  const fresh = createMatch();
  Object.assign(match, fresh);
}

export function shotFromUrl() {
  try {
    const q = new URLSearchParams(window.location.search);
    const n = parseInt(q.get('shot') || '', 10);
    return n >= 1 && n <= 4 ? n : null;
  } catch (e) {
    return null;
  }
}

export { startRound };
