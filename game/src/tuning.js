// Tuning numbers and colours for Lantern Clash.
// One job only: every number and colour the rest of the game uses lives here,
// so balancing the fight means editing this file and no other.

export const STAGE = {
  width: 1280,
  height: 720,
  deckLeft: 90,
  deckRight: 1190,
  groundY: 560,
  fighterWidth: 64,
  minSeparation: 38,
};

export const ROUND = {
  startHp: 100,
  seconds: 60,
  winsToWinMatch: 2,
  roundEndPauseMs: 2600,
  hitFreezeMs: 70,
};

export const PHYSICS = {
  gravity: 1900,
  jumpSpeed: 640,
  sariSpeed: 225,
  bimoSpeed: 305,
  sariDashSpeed: 520,
  bimoDashSpeed: 680,
  dashTime: 0.18,
  dashCooldown: 0.9,
  blockPushback: 26,
  hitPushback: 18,
};

export const COLOURS = {
  skyTop: '#2b1a4d',
  skyMid: '#5a2d5e',
  skyLow: '#c65a3c',
  river: '#1d2f4a',
  riverLight: '#3d5a80',
  deck: '#7a5230',
  deckDark: '#5e3d22',
  deckLine: '#f2c14e',
  stallAwning: '#8e3b46',
  stallAwning2: '#2f6f6a',
  crowd: '#241a33',
  lantern: '#ffb43a',
  lanternGlow: 'rgba(255,180,58,0.35)',
  panel: 'rgba(16,10,28,0.88)',
  panelEdge: '#f2c14e',
  text: '#fff7e6',
  mutedText: '#e8d9b8',
  sari: '#0f7d7a',
  sariDark: '#0a5553',
  sariAccent: '#ffb43a',
  sariSkin: '#f2c9a0',
  bimo: '#e84a3c',
  bimoDark: '#a82e24',
  bimoAccent: '#ffd94a',
  bimoSkin: '#e8b48a',
  hitSpark: '#ffe45e',
  blockSpark: '#7fd4ff',
  damageText: '#ffffff',
  barBack: '#2a2038',
  barGood: '#57c84d',
  barLow: '#e84a3c',
};
