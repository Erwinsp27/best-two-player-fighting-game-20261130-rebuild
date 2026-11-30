// Sound for Lantern Clash.
// One job only: every sound is synthesized at runtime with WebAudio tones
// and shaped noise. No audio files, no copied music, nothing over the network.

let ctx = null;
let muted = false;
let washStarted = false;

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }
export function setMuted(v) { muted = !!v; }

export function ensureAudio() {
  if (typeof window === 'undefined') return;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  startWash();
}

function tone(freq, dur, type, gain, slideTo) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noiseBurst(dur, gain, filterFreq) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq || 900;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t);
}

function startWash() {
  if (!ctx || washStarted) return;
  washStarted = true;
  // Very quiet river-and-crowd wash: a low sine pair far below the hit sounds.
  const t = ctx.currentTime;
  const g = ctx.createGain();
  g.gain.value = 0.012;
  const o1 = ctx.createOscillator();
  o1.type = 'sine'; o1.frequency.value = 110;
  const o2 = ctx.createOscillator();
  o2.type = 'sine'; o2.frequency.value = 164;
  o1.connect(g); o2.connect(g); g.connect(ctx.destination);
  o1.start(t); o2.start(t);
}

export function playEvent(ev) {
  if (!ctx || muted) return;
  switch (ev.type) {
    case 'hit':
      tone(140, 0.12, 'sine', 0.5, 55);
      noiseBurst(0.08, 0.25, 700);
      break;
    case 'whiff':
      noiseBurst(0.14, 0.10, 2400);
      break;
    case 'block':
      tone(880, 0.14, 'square', 0.16, 660);
      noiseBurst(0.06, 0.12, 3200);
      break;
    case 'special':
      tone(520, 0.28, 'sine', 0.3, 1240);
      break;
    case 'jump':
      tone(300, 0.10, 'sine', 0.10, 430);
      break;
    case 'dash':
      noiseBurst(0.09, 0.08, 1800);
      break;
    case 'roundStart':
      tone(660, 0.35, 'sine', 0.3);
      tone(880, 0.35, 'sine', 0.22);
      break;
    case 'roundEnd':
      tone(520, 0.5, 'sine', 0.28, 392);
      break;
    case 'matchEnd':
      tone(523, 0.16, 'sine', 0.3);
      setTimeout(() => tone(659, 0.16, 'sine', 0.3), 150);
      setTimeout(() => tone(784, 0.3, 'sine', 0.3), 300);
      break;
    default:
      break;
  }
}

export function playSpecial() {
  if (!ctx || muted) return;
  tone(520, 0.28, 'sine', 0.3, 1240);
}
