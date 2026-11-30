// Main loop and glue for Lantern Clash.
// One job only: wire input, round rules, drawing and sound together, run the
// frame loop, handle start/pause/rematch, and expose a small test hook so a
// scripted play-test can read the real state.

import { STAGE } from './tuning.js';
import { createMatch, startMatch, startRound, updateMatch, pauseMatch, resumeMatch } from './round-rules.js';
import { drawScene } from './drawing.js';
import { ensureAudio, playEvent, playSpecial, toggleMute, isMuted } from './sound.js';
import {
  keyDown, keyUp, clearTransient, clearAllKeys, readIntents,
  actionKeyPressed, pauseKeyPressed, muteKeyPressed,
} from './input.js';
import { applyShot, shotFromUrl } from './screenshot-scenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const match = createMatch();
let last = performance.now();
let bellPlayed = false;

function handleEvents(events) {
  for (const ev of events) {
    if (ev.type === 'roundEnd') bellPlayed = true;
    if (ev.type === 'hit' && ev.special) playSpecial();
    playEvent(ev);
  }
}

function pressStart() {
  ensureAudio();
  if (match.phase === 'title') {
    startMatch(match);
    handleEvents([{ type: 'roundStart' }]);
  } else if (match.phase === 'matchEnd') {
    startMatch(match);
    handleEvents([{ type: 'roundStart' }]);
  } else if (match.phase === 'paused') {
    resumeMatch(match);
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const events = [];
  if (muteKeyPressed()) {
    const m = toggleMute();
    document.getElementById('muteBtn').textContent = m ? 'Sound: off (M)' : 'Sound: on (M)';
  }
  if (pauseKeyPressed() && (match.phase === 'fight' || match.phase === 'roundEnd')) {
    pauseMatch(match);
  } else if (pauseKeyPressed() && match.phase === 'paused') {
    resumeMatch(match);
  }
  if (actionKeyPressed()) pressStart();
  if (!match.staged && (match.phase === 'fight' || match.phase === 'roundEnd')) {
    const intents = readIntents();
    updateMatch(match, intents, dt, events);
  }
  handleEvents(events);
  drawScene(ctx, match, { muted: isMuted() });
  clearTransient();
  requestAnimationFrame(frame);
}

function bindInput() {
  const gameKeys = ['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  window.addEventListener('keydown', (e) => {
    if (gameKeys.includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    ensureAudio();
    keyDown(e.code);
  });
  window.addEventListener('keyup', (e) => keyUp(e.code));
  window.addEventListener('blur', () => {
    clearAllKeys();
    if (match.phase === 'fight' || match.phase === 'roundEnd') pauseMatch(match);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearAllKeys();
      if (match.phase === 'fight' || match.phase === 'roundEnd') pauseMatch(match);
    }
  });
  canvas.addEventListener('click', (e) => {
    ensureAudio();
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * STAGE.width;
    const cy = ((e.clientY - rect.top) / rect.height) * STAGE.height;
    if (match.phase === 'paused') { resumeMatch(match); return; }
    if (match.phase === 'title' || match.phase === 'matchEnd') { pressStart(); return; }
    // Clicking the top-right corner pauses during a fight.
    if (cx > 1150 && cy < 60) pauseMatch(match);
  });
  const startBtn = document.getElementById('startBtn');
  if (startBtn) startBtn.addEventListener('click', () => pressStart());
  const muteBtn = document.getElementById('muteBtn');
  if (muteBtn) muteBtn.addEventListener('click', () => {
    ensureAudio();
    const m = toggleMute();
    muteBtn.textContent = m ? 'Sound: off (M)' : 'Sound: on (M)';
  });
}

// Test and staging hooks: read-only state for scripted play-tests, plus the
// shot staging the brief requires. The game itself never depends on them.
window.__game = {
  match,
  startMatch: () => startMatch(match),
  startRound: () => startRound(match),
  pause: () => pauseMatch(match),
  resume: () => resumeMatch(match),
  setTimer: (s) => { match.timer = s; },
  setHp: (id, hp) => { match.fighters[id].hp = hp; },
  applyShot: (n) => applyShot(match, n),
  phase: () => match.phase,
};

const shot = shotFromUrl();
if (shot) applyShot(match, shot);
bindInput();
requestAnimationFrame(frame);
