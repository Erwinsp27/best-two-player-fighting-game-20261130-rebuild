// Round rules for Lantern Clash.
// One job only: the match state machine, movement, hits, blocking, cooldowns,
// the timer, round pips, and who wins. No drawing and no sound live here;
// this module reports events (hit, block, whiff, bell) for the caller to sound.

import { ROUND, PHYSICS, STAGE } from './tuning.js';
import { createFighter, moveRangePx, fighterFrontEdge } from './fighters.js';

export function createMatch() {
  return {
    phase: 'title', // title | fight | roundEnd | matchEnd | paused
    phaseBeforePause: 'title',
    round: 1,
    wins: { sari: 0, bimo: 0 },
    timer: ROUND.seconds,
    fighters: {
      sari: createFighter('sari', 150, 1),
      bimo: createFighter('bimo', 1130, -1),
    },
    time: 0,
    hitFreezeUntil: 0,
    freezeLeft: 0,
    roundWinner: null,
    roundDraw: false,
    matchWinner: null,
    roundEndAt: 0,
    effects: [], // sparks, damage numbers, particles
    banner: '',
    bannerSub: '',
    lastTickSecond: ROUND.seconds,
  };
}

export function startRound(match) {
  match.fighters.sari = createFighter('sari', 430, 1);
  match.fighters.bimo = createFighter('bimo', 850, -1);
  match.timer = ROUND.seconds;
  match.lastTickSecond = ROUND.seconds;
  match.hitFreezeUntil = 0;
  match.freezeLeft = 0;
  match.roundWinner = null;
  match.roundDraw = false;
  match.matchWinner = null;
  match.effects = [];
  match.phase = 'fight';
}

export function startMatch(match) {
  match.round = 1;
  match.wins = { sari: 0, bimo: 0 };
  startRound(match);
}

function other(match, f) {
  return f.defId === 'sari' ? match.fighters.bimo : match.fighters.sari;
}

function cooldownReady(f, move) {
  return (f.cooldowns[move.id] || 0) <= matchTimeNow;
}
let matchTimeNow = 0;

function tryAttack(match, f, move, events) {
  if (f.state === 'ko' || f.state === 'win') return;
  if (f.state === 'attack' || f.state === 'recovery' || f.state === 'hit') return;
  if (match.time < (f.cooldowns[move.id] || 0)) return;
  if (match.time < f.recoveryUntil) return;
  f.state = 'attack';
  f.attack = move;
  f.attackTime = 0;
  f.attackHitDone = false;
  f.attackWhiffed = false;
  f.cooldowns[move.id] = match.time + move.cooldown;
  f.blocking = false;
  f.ducking = false;
}

function resolveHit(match, attacker, defender, move, events) {
  // Vertical rules: a low sweep passes over a jumping fighter.
  const defenderAirborne = defender.y > 34;
  if (move.low && defenderAirborne) return 'jumped';
  if (!move.hitsDucking && defenderAirborne && defender.y > 90) return 'jumped';
  const front = fighterFrontEdge(attacker);
  const dist = (defender.x - front) * attacker.facing;
  const reach = moveRangePx(move) + defender.def.width / 2;
  let inRange = false;
  if (move.shape === 'ring') {
    inRange = Math.abs(defender.x - attacker.x) <= reach;
  } else {
    inRange = dist >= -10 && dist <= reach;
  }
  if (!inRange) return 'miss';
  // Blocking: only the front, only while ducking, never against the dive.
  const attackerInFront = (attacker.x - defender.x) * defender.facing > 0;
  const blocked = defender.blocking && attackerInFront && !move.bypassesBlock;
  if (blocked) {
    const chip = move.special ? 2 : 0;
    if (chip > 0) {
      defender.hp = Math.max(0, defender.hp - chip);
      defender.lastDamage = chip;
      defender.lastDamageUntil = match.time + 1.2;
    }
    defender.x -= defender.facing * 0; // pushback applied below, away from attacker
    defender.x += (defender.x < attacker.x ? -1 : 1) * PHYSICS.blockPushback;
    defender.x = Math.max(STAGE.deckLeft, Math.min(STAGE.deckRight, defender.x));
    match.effects.push({ kind: 'blockSpark', x: defender.x, y: STAGE.groundY - defender.y - 70, life: 0.35, max: 0.35, color: '#7fd4ff' });
    events.push({ type: 'block', chip });
    return 'blocked';
  }
  defender.hp = Math.max(0, defender.hp - move.damage);
  defender.lastDamage = move.damage;
  defender.lastDamageUntil = match.time + 1.2;
  defender.hitFlashUntil = match.time + 0.25;
  defender.x += (defender.x < attacker.x ? -1 : 1) * PHYSICS.hitPushback;
  defender.x = Math.max(STAGE.deckLeft, Math.min(STAGE.deckRight, defender.x));
  if (defender.hp <= 0) {
    defender.state = 'ko';
    defender.stateTime = 0;
  } else {
    defender.state = 'hit';
    defender.stateTime = 0;
    defender.attack = null;
  }
  match.effects.push({ kind: 'hitSpark', x: defender.x, y: STAGE.groundY - defender.y - 72, life: 0.4, max: 0.4, color: '#ffe45e' });
  match.effects.push({ kind: 'damageNumber', x: defender.x, y: STAGE.groundY - defender.y - 118, life: 0.9, max: 0.9, text: String(move.damage) });
  for (let i = 0; i < 7; i++) {
    match.effects.push({
      kind: 'particle', x: defender.x, y: STAGE.groundY - defender.y - 72,
      vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 220 - 40,
      life: 0.45, max: 0.45,
    });
  }
  match.hitFreezeUntil = match.time + ROUND.hitFreezeMs / 1000;
  match.freezeLeft = ROUND.hitFreezeMs / 1000;
  events.push({ type: 'hit', damage: move.damage, special: move.special });
  return 'hit';
}

function endRound(match, winnerId, isDraw, events) {
  match.phase = 'roundEnd';
  match.roundDraw = isDraw;
  match.roundWinner = winnerId;
  match.roundEndAt = match.time + ROUND.roundEndPauseMs / 1000;
  if (!isDraw && winnerId) {
    match.wins[winnerId] += 1;
    const winner = match.fighters[winnerId];
    if (winner.state !== 'ko') { winner.state = 'win'; winner.stateTime = 0; winner.attack = null; }
    match.banner = winner.def.name.toUpperCase() + ' WINS THE ROUND';
    match.bannerSub = 'Round ' + match.round + '  •  ' + match.fighters.sari.hp + ' – ' + match.fighters.bimo.hp;
  } else {
    match.banner = 'DRAW';
    match.bannerSub = 'Round ' + match.round + '  •  neither fighter takes a pip';
  }
  events.push({ type: 'roundEnd', winner: winnerId, draw: isDraw });
}

function checkRoundEnd(match, events) {
  const s = match.fighters.sari, b = match.fighters.bimo;
  if (s.hp <= 0 && b.hp <= 0) { endRound(match, null, true, events); return; }
  if (s.hp <= 0) { endRound(match, 'bimo', false, events); return; }
  if (b.hp <= 0) { endRound(match, 'sari', false, events); return; }
  if (match.timer <= 0) {
    if (s.hp === b.hp) endRound(match, null, true, events);
    else endRound(match, s.hp > b.hp ? 'sari' : 'bimo', false, events);
  }
}

// inputs: { sari: {left,right,jump,duck,attacks:[moveIds pressed this frame],dash}, bimo: {...} }
export function updateMatch(match, inputs, dt, events) {
  matchTimeNow = match.time;
  if (match.phase === 'roundEnd') {
    match.time += dt;
    if (match.time >= match.roundEndAt) advanceAfterRound(match, events);
    updateEffects(match, dt);
    return;
  }
  if (match.phase !== 'fight') return;
  if (match.freezeLeft > 0) {
    // Hit freeze: one beat of stillness, counted down in real frame time
    // so the freeze itself can never stall the match clock.
    match.freezeLeft -= dt;
    updateEffects(match, 0);
    return;
  }
  match.time += dt;
  // Timer counts down once per second of fight time.
  const prev = Math.ceil(match.timer);
  match.timer = Math.max(0, match.timer - dt);
  if (Math.ceil(match.timer) !== prev) events.push({ type: 'tick' });

  const order = ['sari', 'bimo'];
  for (const id of order) {
    const f = match.fighters[id];
    const foe = other(match, f);
    const inp = inputs[id];
    f.stateTime += dt;
    if (f.state === 'ko' || f.state === 'win') continue;
    if (f.state === 'hit' && f.stateTime >= 0.22) { f.state = 'idle'; f.stateTime = 0; }
    if (f.state === 'hit') continue;

    if (f.state === 'attack') {
      f.attackTime += dt;
      const mv = f.attack;
      const total = mv.startup + mv.active + 0.10;
      if (!f.attackHitDone && f.attackTime >= mv.startup && f.attackTime <= mv.startup + mv.active) {
        const res = resolveHit(match, f, foe, mv, events);
        if (res === 'hit' || res === 'blocked') f.attackHitDone = true;
        else if (f.attackTime > mv.startup + mv.active * 0.6 && res === 'miss') { /* keep trying through active window */ }
      }
      if (f.attackTime >= total) {
        const whiffed = !f.attackHitDone;
        f.attack = null;
        f.attackWhiffed = whiffed;
        if (whiffed) events.push({ type: 'whiff' });
        if (mv.recovery > 0) {
          f.state = 'recovery'; f.stateTime = 0;
          f.recoveryUntil = match.time + mv.recovery;
        } else { f.state = 'idle'; f.stateTime = 0; }
      }
      // Gravity still applies during attacks in the air.
      applyGravity(match, f, dt);
      continue;
    }
    if (f.state === 'recovery') {
      if (match.time >= f.recoveryUntil) { f.state = 'idle'; f.stateTime = 0; }
      applyGravity(match, f, dt);
      continue;
    }

    // Face the opponent when free to act and not holding a duck/block:
    // a ducking fighter keeps facing the way they were facing, so an
    // opponent who slips behind a blocking fighter attacks their back.
    if (!inp.duck && foe.x !== f.x) f.facing = foe.x > f.x ? 1 : -1;

    // Duck / block.
    f.ducking = !!inp.duck && f.y === 0;
    f.blocking = f.ducking && !inp.attackPressed;

    // Dash (dedicated key, or double-tap handled by the input layer setting dash).
    if (inp.dash && match.time >= f.dashReadyAt && f.y === 0) {
      f.dashUntil = match.time + PHYSICS.dashTime;
      f.dashDir = inp.dashDir || f.facing;
      f.dashReadyAt = match.time + PHYSICS.dashCooldown;
      events.push({ type: 'dash' });
    }
    const dashing = match.time < f.dashUntil;

    // Attacks take priority over walking.
    if (inp.attackPressed) {
      const mv = inp.attackPressed;
      tryAttack(match, f, mv, events);
      continue;
    }
    if (f.blocking) { f.state = 'duck'; applyGravity(match, f, dt); continue; }

    // Movement.
    let dir = 0;
    if (inp.left) dir -= 1;
    if (inp.right) dir += 1;
    if (dashing) {
      f.x += f.dashDir * f.def.dashSpeed * dt;
      f.state = 'walk';
    } else if (dir !== 0) {
      f.x += dir * f.def.speed * dt;
      f.state = 'walk';
    } else {
      f.state = f.y > 0 ? 'jump' : 'idle';
    }
    f.x = Math.max(STAGE.deckLeft, Math.min(STAGE.deckRight, f.x));

    // Jump.
    if (inp.jump && f.y === 0) {
      f.vy = PHYSICS.jumpSpeed;
      f.y = 1;
      f.state = 'jump';
      events.push({ type: 'jump' });
    }
    applyGravity(match, f, dt);
  }

  // Fighters cannot pass through each other.
  const s = match.fighters.sari, b = match.fighters.bimo;
  const gap = b.x - s.x;
  if (Math.abs(gap) < STAGE.minSeparation) {
    const push = (STAGE.minSeparation - Math.abs(gap)) / 2;
    const sign = gap >= 0 ? 1 : -1;
    s.x = Math.max(STAGE.deckLeft, s.x - sign * push);
    b.x = Math.min(STAGE.deckRight, b.x + sign * push);
  }
  updateEffects(match, dt);
  checkRoundEnd(match, events);
}

function applyGravity(match, f, dt) {
  if (f.y > 0 || f.vy !== 0) {
    f.vy -= PHYSICS.gravity * dt;
    f.y += f.vy * dt;
    if (f.y <= 0) { f.y = 0; f.vy = 0; if (f.state === 'jump') { f.state = 'idle'; f.stateTime = 0; } }
    else f.state = 'jump';
  }
}

function updateEffects(match, dt) {
  for (const e of match.effects) {
    e.life -= dt;
    if (e.kind === 'particle') { e.x += (e.vx || 0) * dt; e.y += (e.vy || 0) * dt; e.vy = (e.vy || 0) + 500 * dt; }
    if (e.kind === 'damageNumber') e.y -= 34 * dt;
  }
  match.effects = match.effects.filter((e) => e.life > 0);
}

function advanceAfterRound(match, events) {
  const winsNeeded = ROUND.winsToWinMatch;
  if (match.wins.sari >= winsNeeded || match.wins.bimo >= winsNeeded) {
    match.matchWinner = match.wins.sari >= winsNeeded ? 'sari' : 'bimo';
    match.phase = 'matchEnd';
    match.banner = match.fighters[match.matchWinner].def.name.toUpperCase() + ' WINS THE MATCH';
    match.bannerSub = 'Rounds ' + match.wins.sari + ' – ' + match.wins.bimo + '  •  press Enter or click Rematch';
    events.push({ type: 'matchEnd', winner: match.matchWinner });
    return;
  }
  match.round += 1;
  startRound(match);
  events.push({ type: 'roundStart' });
}

export function pauseMatch(match) {
  if (match.phase === 'fight' || match.phase === 'roundEnd') {
    match.phaseBeforePause = match.phase;
    match.phase = 'paused';
  }
}

export function resumeMatch(match) {
  if (match.phase === 'paused') match.phase = match.phaseBeforePause;
}
