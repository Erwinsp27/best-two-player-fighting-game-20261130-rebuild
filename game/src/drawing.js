// Drawing for Lantern Clash.
// One job only: paint the night-market barge, the two fighters in every pose,
// the health bars, pips, timer, banners and control strips, from the match
// state. No rules and no sound live here.

import { STAGE, COLOURS, ROUND } from './tuning.js';
import { CONTROL_TEXT } from './input.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = COLOURS.panel;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = COLOURS.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function lantern(ctx, x, y, r, sway) {
  ctx.save();
  ctx.translate(x + Math.sin(sway) * 3, y);
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, -r); ctx.stroke();
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 3);
  glow.addColorStop(0, COLOURS.lanternGlow);
  glow.addColorStop(1, 'rgba(255,180,58,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, r * 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = COLOURS.lantern;
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 1.15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a83c2a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 1.15, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
  ctx.restore();
}

function drawBackground(ctx, time) {
  const W = STAGE.width, H = STAGE.height;
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, COLOURS.skyTop);
  sky.addColorStop(0.55, COLOURS.skyMid);
  sky.addColorStop(1, COLOURS.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 420);
  // Moon, low in the sky at the right so it never sits behind the HUD.
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath(); ctx.arc(1190, 235, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff7e6';
  for (let i = 0; i < 26; i++) {
    const sx = (i * 173 + 41) % W, sy = (i * 67 + 23) % 170;
    ctx.fillRect(sx, sy, 3, 3);
  }
  // Lantern strings across the sky.
  ctx.strokeStyle = '#1c1226';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 96); ctx.quadraticCurveTo(320, 150, 640, 100); ctx.quadraticCurveTo(960, 52, W, 104); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 170); ctx.quadraticCurveTo(420, 224, 840, 172); ctx.quadraticCurveTo(1060, 150, W, 182); ctx.stroke();
  const spots = [[90, 128], [250, 142], [420, 132], [600, 108], [790, 88], [970, 92], [1150, 122], [180, 202], [470, 218], [760, 196], [1040, 182]];
  spots.forEach(([x, y], i) => lantern(ctx, x, y, 13, time * 0.8 + i));
  // Stall awnings and fronts.
  drawStall(ctx, 30, 300, 300, COLOURS.stallAwning, 'FRUIT');
  drawStall(ctx, 950, 300, 300, COLOURS.stallAwning2, 'LANTERNS');
  // Fruit baskets and jars between the stalls.
  drawBasket(ctx, 350, 470, '#e8643c');
  drawBasket(ctx, 395, 478, '#ffd94a');
  drawBasket(ctx, 890, 470, '#57c84d');
  drawBasket(ctx, 935, 478, '#e8643c');
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(340, 500, 26, 40); ctx.fillRect(920, 500, 26, 40);
  // Crowd silhouettes watching from behind the deck.
  ctx.fillStyle = COLOURS.crowd;
  for (let i = 0; i < 24; i++) {
    const cx = 60 + i * 52;
    const ch = 44 + ((i * 37) % 22);
    ctx.beginPath(); ctx.arc(cx, 520 - ch + 12, 13, 0, Math.PI * 2); ctx.fill();
    rr(ctx, cx - 17, 520 - ch + 22, 34, ch, 8); ctx.fill();
  }
  // River band.
  ctx.fillStyle = COLOURS.river;
  ctx.fillRect(0, 636, W, 84);
  ctx.strokeStyle = COLOURS.riverLight;
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    const ry = 652 + i * 7;
    ctx.beginPath();
    ctx.moveTo((i * 211 + time * 12) % 140 - 40, ry);
    ctx.lineTo((i * 211 + time * 12) % 140 + 60, ry);
    ctx.stroke();
  }
  // Barge deck: wooden planks with a painted centre line.
  ctx.fillStyle = COLOURS.deck;
  ctx.fillRect(40, STAGE.groundY, W - 80, 76);
  ctx.fillStyle = COLOURS.deckDark;
  for (let x = 40; x < W - 40; x += 64) ctx.fillRect(x, STAGE.groundY, 3, 76);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(40, STAGE.groundY + 58, W - 80, 18);
  ctx.strokeStyle = COLOURS.deckLine;
  ctx.lineWidth = 4;
  ctx.setLineDash([18, 14]);
  ctx.beginPath(); ctx.moveTo(640, STAGE.groundY + 8); ctx.lineTo(640, STAGE.groundY + 52); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#3a2413';
  ctx.lineWidth = 3;
  ctx.strokeRect(40, STAGE.groundY, W - 80, 76);
}

function drawStall(ctx, x, y, w, color, label) {
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(x, y + 40, w, 160);
  ctx.fillStyle = color;
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? color : '#f2e3c2';
    ctx.beginPath();
    ctx.moveTo(x + i * (w / 6), y);
    ctx.lineTo(x + (i + 1) * (w / 6), y);
    ctx.lineTo(x + (i + 1) * (w / 6) - 10, y + 44);
    ctx.lineTo(x + i * (w / 6) + 10, y + 44);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#2a1a2e';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 130);
  ctx.fillStyle = 'rgba(255,220,140,0.85)';
  for (let i = 0; i < 4; i++) ctx.fillRect(x + 24 + i * 64, y + 148, 40, 26);
}

function drawBasket(ctx, x, y, color) {
  ctx.fillStyle = '#8a5a2a';
  ctx.beginPath(); ctx.moveTo(x - 22, y); ctx.lineTo(x + 22, y); ctx.lineTo(x + 16, y + 26); ctx.lineTo(x - 16, y + 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = color;
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(x + i * 13, y - 6, 9, 0, Math.PI * 2); ctx.fill(); }
}

function drawPortrait(ctx, x, y, defId) {
  ctx.save();
  ctx.fillStyle = defId === 'sari' ? COLOURS.sari : COLOURS.bimo;
  rr(ctx, x, y, 52, 52, 8); ctx.fill();
  ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = defId === 'sari' ? COLOURS.sariSkin : COLOURS.bimoSkin;
  ctx.beginPath(); ctx.arc(x + 26, y + 30, 13, 0, Math.PI * 2); ctx.fill();
  if (defId === 'sari') {
    ctx.fillStyle = COLOURS.sariAccent;
    ctx.beginPath(); ctx.ellipse(x + 26, y + 15, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = COLOURS.bimoAccent;
    ctx.beginPath(); ctx.arc(x + 26, y + 16, 11, Math.PI, 0); ctx.fill();
  }
  ctx.fillStyle = '#241a33';
  ctx.fillRect(x + 19, y + 28, 4, 4); ctx.fillRect(x + 29, y + 28, 4, 4);
  ctx.restore();
}

function drawHealthBars(ctx, match) {
  const s = match.fighters.sari, b = match.fighters.bimo;
  const barW = 470, barH = 26, y = 22;
  // P1 bar (left), drains toward the centre.
  panel(ctx, 24, 12, 560, 78);
  drawPortrait(ctx, 36, 22, 'sari');
  drawBar(ctx, 100, y, barW, barH, s.hp, false);
  ctx.fillStyle = COLOURS.text; ctx.font = 'bold 19px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('SARI — Lantern Keeper', 100, y + 46);
  drawPips(ctx, 100, y + 56, match.wins.sari);
  if (s.lastDamageUntil > match.time && s.lastDamage > 0) {
    ctx.fillStyle = '#ffe45e'; ctx.font = 'bold 20px sans-serif';
    ctx.fillText('-' + s.lastDamage, 100 + barW - 44, y + 46);
  }
  // P2 bar (right), drains toward the centre.
  panel(ctx, 696, 12, 560, 78);
  drawPortrait(ctx, 1192, 22, 'bimo');
  drawBar(ctx, 710, y, barW, barH, b.hp, true);
  ctx.fillStyle = COLOURS.text; ctx.font = 'bold 19px sans-serif'; ctx.textAlign = 'right';
  ctx.fillText('BIMO — Kite Runner', 1180, y + 46);
  drawPips(ctx, 1136, y + 56, match.wins.bimo, true);
  if (b.lastDamageUntil > match.time && b.lastDamage > 0) {
    ctx.fillStyle = '#ffe45e'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('-' + b.lastDamage, 710, y + 46);
  }
  // Timer in the centre.
  panel(ctx, 584, 12, 112, 78);
  ctx.fillStyle = COLOURS.text; ctx.font = 'bold 44px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(String(Math.ceil(match.timer)), 640, 62);
  ctx.font = 'bold 13px sans-serif'; ctx.fillStyle = COLOURS.mutedText;
  ctx.fillText('ROUND ' + match.round, 640, 82);
}

function drawBar(ctx, x, y, w, h, hp, mirrored) {
  ctx.fillStyle = COLOURS.barBack;
  rr(ctx, x, y, w, h, 6); ctx.fill();
  const frac = Math.max(0, hp / ROUND.startHp);
  const fw = Math.round(w * frac);
  ctx.fillStyle = hp <= 25 ? COLOURS.barLow : COLOURS.barGood;
  if (fw > 0) {
    if (mirrored) { rr(ctx, x + w - fw, y, fw, h, 6); }
    else { rr(ctx, x, y, fw, h, 6); }
    ctx.fill();
  }
  ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 6); ctx.stroke();
}

function drawPips(ctx, x, y, wins, rightAligned) {
  for (let i = 0; i < ROUND.winsToWinMatch; i++) {
    const px = rightAligned ? x + (1 - i) * 26 : x + i * 26;
    ctx.beginPath(); ctx.arc(px + 8, y + 8, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < wins ? COLOURS.lantern : '#4a3a55';
    ctx.fill();
    ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 2; ctx.stroke();
  }
}

function drawFighter(ctx, f, time) {
  const ground = STAGE.groundY;
  const x = f.x, top = ground - f.y;
  ctx.save();
  ctx.translate(x, top);
  ctx.scale(f.facing, 1);
  const h = f.def.height;
  const bob = f.state === 'idle' ? Math.sin(time * 3 + x) * 2 : 0;
  const ducking = f.state === 'duck' || f.blocking;
  const squash = ducking ? 0.72 : 1;
  ctx.translate(0, bob);
  ctx.scale(1, squash);
  if (f.state === 'ko') {
    drawKnockedDown(ctx, f, h);
    ctx.restore();
    return;
  }
  if (f.state === 'hit') ctx.translate(-6, 0);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#1c1226';
  if (f.defId === 'sari') drawSari(ctx, f, h, time);
  else drawBimo(ctx, f, h, time);
  // Hit flash overlay.
  if (f.hitFlashUntil > time && f.state !== 'ko') {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(0, -h / 2, 30, h / 2, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Attack reach visuals drawn in world space (not squashed).
  drawAttackVisual(ctx, f, time);
}

function drawKnockedDown(ctx, f, h) {
  ctx.rotate(0.06);
  ctx.fillStyle = f.defId === 'sari' ? COLOURS.sari : COLOURS.bimo;
  rr(ctx, -52, -26, 104, 26, 10); ctx.fill();
  ctx.strokeStyle = '#1c1226'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = f.defId === 'sari' ? COLOURS.sariSkin : COLOURS.bimoSkin;
  ctx.beginPath(); ctx.arc(58, -14, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#241a33';
  ctx.fillRect(54, -18, 8, 3); ctx.fillRect(62, -18, 3, 3);
}

function drawSari(ctx, f, h, time) {
  const attacking = f.state === 'attack' && f.attack;
  const win = f.state === 'win';
  // Legs.
  ctx.strokeStyle = '#1c1226'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  const step = f.state === 'walk' ? Math.sin(time * 10) * 10 : 0;
  ctx.beginPath(); ctx.moveTo(-6, -34); ctx.lineTo(-12 + step, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -34); ctx.lineTo(12 - step, 0); ctx.stroke();
  // Robe: tall, narrow, deep teal.
  ctx.fillStyle = COLOURS.sari;
  ctx.beginPath();
  ctx.moveTo(-20, -36); ctx.lineTo(-14, -96); ctx.lineTo(14, -96); ctx.lineTo(20, -36);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = COLOURS.sariDark;
  ctx.fillRect(-20, -52, 40, 8);
  // Head + wide-brimmed hat.
  ctx.fillStyle = COLOURS.sariSkin;
  ctx.beginPath(); ctx.arc(2, -104, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = COLOURS.sariAccent;
  ctx.beginPath(); ctx.ellipse(2, -112, 30, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-12, -112); ctx.lineTo(0, -128); ctx.lineTo(12, -112); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#241a33';
  ctx.fillRect(6, -106, 4, 4);
  // Arms + pole.
  const armY = win ? -96 : -76;
  ctx.strokeStyle = COLOURS.sariSkin; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-8, -84); ctx.lineTo(win ? 22 : 16, armY); ctx.stroke();
  if (attacking && f.attack.id === 'sariFlash') {
    // Lantern raised high, ring of light.
    ctx.fillStyle = COLOURS.lantern;
    ctx.beginPath(); ctx.arc(24, -128, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = COLOURS.lantern; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -64, 62, 0, Math.PI * 2); ctx.stroke();
  } else if (attacking && (f.attack.id === 'sariJab' || f.attack.id === 'sariSweep')) {
    const reach = f.attack.id === 'sariJab' ? 96 : 150;
    const angle = f.attack.id === 'sariSweep' ? -0.35 : -0.05;
    ctx.save();
    ctx.translate(10, -78);
    ctx.rotate(angle);
    ctx.strokeStyle = '#c9a25e'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(reach, 0); ctx.stroke();
    ctx.fillStyle = COLOURS.lantern;
    ctx.beginPath(); ctx.ellipse(reach + 8, 0, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#a83c2a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    if (f.attack.id === 'sariSweep') {
      ctx.strokeStyle = 'rgba(255,228,94,0.7)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(10, -78, 130, -0.9, 0.25); ctx.stroke();
    }
  } else {
    // Pole held diagonally at rest, lantern glowing at its tip.
    ctx.save();
    ctx.translate(8, -80);
    ctx.rotate(win ? -1.1 : -0.55);
    ctx.strokeStyle = '#c9a25e'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(66, 0); ctx.stroke();
    ctx.fillStyle = COLOURS.lantern;
    ctx.beginPath(); ctx.ellipse(74, 0, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Block shield arc.
  if (f.blocking) {
    ctx.strokeStyle = COLOURS.blockSpark; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(30, -62, 34, -1.1, 1.1); ctx.stroke();
  }
}

function drawBimo(ctx, f, h, time) {
  const attacking = f.state === 'attack' && f.attack;
  const win = f.state === 'win';
  const spin = attacking && f.attack.id === 'bimoWhirl';
  // Legs, short and stocky.
  ctx.strokeStyle = '#1c1226'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  const step = f.state === 'walk' ? Math.sin(time * 13) * 11 : 0;
  ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(-14 + step, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -30); ctx.lineTo(14 - step, 0); ctx.stroke();
  // Body: low and wide, coral red with a yellow sash.
  ctx.fillStyle = COLOURS.bimo;
  rr(ctx, -26, -78, 52, 50, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = COLOURS.bimoAccent;
  ctx.save();
  ctx.translate(0, -50); ctx.rotate(-0.5);
  ctx.fillRect(-28, -5, 56, 10);
  ctx.restore();
  // Head + round cap.
  ctx.fillStyle = COLOURS.bimoSkin;
  ctx.beginPath(); ctx.arc(2, -86, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = COLOURS.bimoAccent;
  ctx.beginPath(); ctx.arc(2, -92, 14, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#241a33';
  ctx.fillRect(7, -88, 4, 4);
  // Kite spinning above him.
  const kiteAngle = spin ? time * 14 : time * 1.6;
  const kx = Math.cos(kiteAngle) * 14;
  const ky = -128 + Math.sin(kiteAngle) * 6;
  ctx.strokeStyle = '#f2e3c2'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(6, -78); ctx.lineTo(kx, ky); ctx.stroke();
  drawKite(ctx, kx, ky, spin ? 1.4 : 1);
  // Arms / attacks.
  if (attacking && f.attack.id === 'bimoSlash') {
    ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(20, -60); ctx.lineTo(74, -66); ctx.stroke();
    ctx.strokeStyle = COLOURS.bimoSkin; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(10, -62); ctx.lineTo(30, -64); ctx.stroke();
  } else if (spin) {
    ctx.strokeStyle = 'rgba(255,217,74,0.8)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, -52, 62, 26, 0, 0, Math.PI * 2); ctx.stroke();
  } else if (attacking && f.attack.id === 'bimoDive') {
    // Dive: kite is drawn in world space; here show the lunge.
    ctx.strokeStyle = COLOURS.bimoSkin; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(8, -62); ctx.lineTo(34, -78); ctx.stroke();
  } else {
    ctx.strokeStyle = COLOURS.bimoSkin; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(8, -62); ctx.lineTo(win ? 30 : 22, win ? -96 : -58); ctx.stroke();
  }
  if (f.blocking) {
    ctx.strokeStyle = COLOURS.blockSpark; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(30, -50, 32, -1.1, 1.1); ctx.stroke();
  }
}

function drawKite(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#ffd94a';
  ctx.beginPath();
  ctx.moveTo(0, -16); ctx.lineTo(13, 0); ctx.lineTo(0, 16); ctx.lineTo(-13, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#a82e24'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 16); ctx.moveTo(-13, 0); ctx.lineTo(13, 0); ctx.stroke();
  ctx.restore();
}

function drawAttackVisual(ctx, f, time) {
  if (f.state !== 'attack' || !f.attack) return;
  if (f.attack.id === 'bimoDive') {
    // Kite dives onto the spot in front of Bimo, from above.
    const progress = Math.min(1, f.attackTime / (f.attack.startup + f.attack.active));
    const tx = f.x + f.facing * 90;
    const ty = STAGE.groundY - 150 + progress * 78;
    ctx.strokeStyle = '#f2e3c2'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(f.x, STAGE.groundY - f.y - 80); ctx.lineTo(tx, ty); ctx.stroke();
    drawKite(ctx, tx, ty, 1.5);
  }
}

function drawEffects(ctx, match) {
  for (const e of match.effects) {
    const a = Math.max(0, e.life / e.max);
    if (e.kind === 'hitSpark') {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = e.color;
      ctx.translate(e.x, e.y);
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * 30, Math.sin(ang) * 30);
        ctx.lineTo(Math.cos(ang + 0.35) * 12, Math.sin(ang + 0.35) * 12);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    } else if (e.kind === 'blockSpark') {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = e.color; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(e.x, e.y, 30, -1.2, 1.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(e.x - 18, e.y); ctx.lineTo(e.x + 18, e.y); ctx.stroke();
      ctx.restore();
    } else if (e.kind === 'damageNumber') {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = COLOURS.damageText;
      ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = '#1c1226'; ctx.lineWidth = 5;
      ctx.strokeText(e.text, e.x, e.y);
      ctx.fillText(e.text, e.x, e.y);
      ctx.restore();
    } else if (e.kind === 'particle') {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffe45e';
      ctx.fillRect(e.x - 3, e.y - 3, 6, 6);
      ctx.restore();
    }
  }
}

function drawBottomStrip(ctx, match) {
  panel(ctx, 24, 656, 1232, 52);
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = COLOURS.sariAccent;
  ctx.fillText(CONTROL_TEXT.sari, 40, 678);
  ctx.fillStyle = COLOURS.bimoAccent;
  ctx.textAlign = 'right';
  ctx.fillText(CONTROL_TEXT.bimo, 1240, 678);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('LANTERN CLASH  •  Round ' + match.round + ' of best-of-3', 640, 700);
}

function drawTitle(ctx, match, muted) {
  ctx.fillStyle = 'rgba(16,10,28,0.45)';
  ctx.fillRect(0, 100, STAGE.width, 556);
  panel(ctx, 270, 128, 740, 440);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOURS.lantern;
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText('LANTERN CLASH', 640, 182);
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Duel at the Night Market  •  two players, one keyboard', 640, 212);
  // Fighter cards.
  drawTitleCard(ctx, 288, 236, 'sari');
  drawTitleCard(ctx, 652, 236, 'bimo');
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText('Press ENTER or click START  •  P pause  •  M mute (' + (muted ? 'muted' : 'sound on') + ')', 640, 540);
  ctx.fillStyle = COLOURS.mutedText;
  ctx.font = '16px sans-serif';
  ctx.fillText('First to win 2 rounds takes the night market pitch. 60-second rounds.', 640, 562);
}

function drawTitleCard(ctx, x, y, defId) {
  const isSari = defId === 'sari';
  ctx.fillStyle = isSari ? 'rgba(15,125,122,0.25)' : 'rgba(232,74,60,0.25)';
  rr(ctx, x, y, 340, 220, 10); ctx.fill();
  ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(isSari ? 'SARI — Lantern Keeper' : 'BIMO — Kite Runner', x + 16, y + 32);
  ctx.font = '15px sans-serif'; ctx.fillStyle = COLOURS.mutedText;
  ctx.fillText(isSari ? 'Long pole, long reach. Keep distance.' : 'Fast feet, close kite. Slip inside.', x + 16, y + 56);
  ctx.font = 'bold 15px sans-serif'; ctx.fillStyle = COLOURS.text;
  const lines = isSari
    ? ['A/D move · W jump · S duck/block', 'F  Pole Jab — 6 dmg, close', 'G  Pole Sweep — 12 dmg, long', 'R  Lantern Flash — 16 dmg, ring', 'Shift  dash step']
    : ['◀/▶ move · ▲ jump · ▼ duck/block', 'K  Kite Slash — 5 dmg, very close', 'L  Spinning Whirl — 10 dmg, ring', ';  Kite Dive — 15 dmg, beats block', 'Right Shift  quick dash'];
  lines.forEach((line, i) => ctx.fillText(line, x + 16, y + 86 + i * 26));
}

function drawBanner(ctx, match) {
  panel(ctx, 340, 210, 600, 120);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOURS.lantern;
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(match.banner, 640, 262);
  ctx.fillStyle = COLOURS.text;
  ctx.font = '20px sans-serif';
  ctx.fillText(match.bannerSub, 640, 296);
}

export function drawScene(ctx, match, opts) {
  const time = match.time;
  ctx.clearRect(0, 0, STAGE.width, STAGE.height);
  drawBackground(ctx, time);
  if (match.phase === 'title') {
    // Posed fighters on the deck behind the title panel.
    const s = match.fighters.sari, b = match.fighters.bimo;
    drawFighter(ctx, s, time);
    drawFighter(ctx, b, time);
    drawHealthBars(ctx, match);
    drawTitle(ctx, match, opts.muted);
    drawBottomStrip(ctx, match);
    return;
  }
  drawFighter(ctx, match.fighters.sari, time);
  drawFighter(ctx, match.fighters.bimo, time);
  drawEffects(ctx, match);
  drawHealthBars(ctx, match);
  drawBottomStrip(ctx, match);
  if (match.phase === 'roundEnd' || match.phase === 'matchEnd') {
    drawBanner(ctx, match);
    if (match.phase === 'matchEnd') {
      ctx.textAlign = 'center';
      ctx.fillStyle = COLOURS.text;
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('Press ENTER or click REMATCH for a fresh match', 640, 360);
    }
  }
  if (match.phase === 'paused') {
    panel(ctx, 440, 260, 400, 150);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLOURS.text;
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('PAUSED', 640, 312);
    ctx.font = '18px sans-serif';
    ctx.fillText('Press P or click Resume to continue', 640, 348);
    ctx.fillText('M mute  •  sound ' + (opts.muted ? 'muted' : 'on'), 640, 376);
  }
}
