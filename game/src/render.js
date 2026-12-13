// Canvas rendering: the night office, procedural mail-creatures, stamp-edged cards, route ribbon and map.
import { SEALS, sealOf, cardView, relicById, NODE_LABEL } from './data.js';
export const W = 1280, H = 720;
const CREAM = '#f7ead2', PAPER = '#fdf6e3', INK = '#22303a', RED = '#c73e2e', GOLD = '#ffcf6e';
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, s, x, y, size = 16, color = CREAM, align = 'left', weight = 700, font = 'Georgia, serif') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
function wrap(ctx, s, x, y, maxW, size = 15, color = INK, lh = 19, align = 'center') {
  ctx.font = `600 ${size}px Georgia, serif`;
  const words = s.split(' '); const lines = []; let line = '';
  for (const w of words) { if (ctx.measureText(line + ' ' + w).width > maxW && line) { lines.push(line); line = w; } else line = line ? line + ' ' + w : w; }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * lh, size, color, align, 600));
  return lines.length;
}
function button(ctx, ui, x, y, w, h, label, act, data = null, opts = {}) {
  const hot = ui.mx >= x && ui.mx <= x + w && ui.my >= y && ui.my <= y + h;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = opts.disabled ? '#5a6468' : hot ? '#e9a13b' : (opts.fill || '#fdf6e3'); ctx.fill();
  // Clear the drop shadow completely — leaving shadowOffsetY set would stamp a hard
  // duplicate of the label 3px below itself, reading as a line through the text.
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = 2; ctx.strokeStyle = opts.stroke || RED; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 19, opts.disabled ? '#c9c9c9' : (opts.color || INK), 'center', 800);
  ctx.restore();
  if (!opts.disabled) ui.buttons.push({ x, y, w, h, act, data });
  return hot;
}
// ---------- scenery ----------
export function drawOffice(ctx, t, dim = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0d2b33'); g.addColorStop(0.55, '#14424a'); g.addColorStop(1, '#0a1f26');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // arched window with moon, right of centre
  ctx.save();
  rr(ctx, 872, 66, 250, 300, 90); ctx.clip();
  const sky = ctx.createLinearGradient(0, 60, 0, 370); sky.addColorStop(0, '#081826'); sky.addColorStop(1, '#1d4a5a');
  ctx.fillStyle = sky; ctx.fillRect(860, 50, 280, 330);
  for (let i = 0; i < 70; i++) { const sx = 880 + ((i * 173) % 235), sy = 80 + ((i * 97) % 250); ctx.fillStyle = `rgba(255,244,200,${0.35 + (i % 5) * 0.13})`; ctx.fillRect(sx, sy, 2.4, 2.4); }
  ctx.fillStyle = '#f7ead2'; ctx.beginPath(); ctx.arc(1046, 140, 40, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(190,170,130,.5)'; [[1030,128,9],[1058,152,7],[1044,158,5]].forEach(([x,y,r])=>{ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();});
  ctx.fillStyle = '#0a2530';
  ctx.beginPath(); ctx.moveTo(860, 366); for (let x = 860; x <= 1130; x += 30) ctx.lineTo(x, 330 + Math.sin(x * 0.05) * 14); ctx.lineTo(1130, 380); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.lineWidth = 7; ctx.strokeStyle = '#6b4a2a'; rr(ctx, 872, 66, 250, 300, 90); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(997, 70); ctx.lineTo(997, 366); ctx.moveTo(876, 216); ctx.lineTo(1118, 216); ctx.stroke();
  // shelves of parcels, left wall
  for (let s = 0; s < 3; s++) {
    const y = 128 + s * 104;
    ctx.fillStyle = '#5d3f24'; ctx.fillRect(36, y + 62, 330, 12);
    ctx.fillStyle = '#7a5530'; ctx.fillRect(36, y + 62, 330, 4);
    for (let i = 0; i < 6; i++) {
      const px = 48 + i * 54 + ((s * 7 + i * 13) % 9), pw = 38 + ((i * 17 + s * 11) % 14), ph = 34 + ((i * 23 + s * 5) % 24);
      ctx.fillStyle = ['#c9a06b','#b98d55','#d8b57e','#a87f4e','#c2a173','#b0824f'][(i + s) % 6];
      ctx.fillRect(px, y + 62 - ph, pw, ph);
      ctx.strokeStyle = 'rgba(90,60,30,.8)'; ctx.lineWidth = 1.5; ctx.strokeRect(px, y + 62 - ph, pw, ph);
      ctx.beginPath(); ctx.moveTo(px + pw / 2, y + 62 - ph); ctx.lineTo(px + pw / 2, y + 62); ctx.stroke();
      ctx.fillStyle = ['#c73e2e','#2ec4b6','#e9a13b','#8bc34a'][(i * 2 + s) % 4];
      ctx.fillRect(px + 4, y + 66 - ph, 10, 8);
    }
  }
  // hanging lamps
  for (const lx of [470, 700]) {
    const sway = Math.sin(t * 0.7 + lx) * 4;
    ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx + sway, 74); ctx.stroke();
    const glow = ctx.createRadialGradient(lx + sway, 104, 4, lx + sway, 104, 150);
    glow.addColorStop(0, 'rgba(255,190,90,.5)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx + sway, 104, 150, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a5a14'; ctx.beginPath(); ctx.moveTo(lx + sway - 34, 96); ctx.lineTo(lx + sway + 34, 96); ctx.lineTo(lx + sway + 14, 68); ctx.lineTo(lx + sway - 14, 68); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(lx + sway, 100, 11, 0, 7); ctx.fill();
  }
  // counter / floor
  const fg = ctx.createLinearGradient(0, 470, 0, H);
  fg.addColorStop(0, '#4a3421'); fg.addColorStop(0.12, '#5d422a'); fg.addColorStop(1, '#2c1e12');
  ctx.fillStyle = fg; ctx.fillRect(0, 470, W, H - 470);
  ctx.fillStyle = 'rgba(255,210,140,.16)'; ctx.fillRect(0, 470, W, 5);
  ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = 2;
  for (let x = 60; x < W; x += 130) { ctx.beginPath(); ctx.moveTo(x, 478); ctx.lineTo(x - 46, H); ctx.stroke(); }
  // scattered letters on the counter
  for (let i = 0; i < 9; i++) {
    const lx = 90 + i * 138 + (i % 3) * 22, ly = 492 + (i % 4) * 14;
    ctx.save(); ctx.translate(lx, ly); ctx.rotate((i % 5 - 2) * 0.09);
    ctx.fillStyle = 'rgba(253,246,227,.88)'; ctx.fillRect(-34, -12, 68, 24);
    ctx.strokeStyle = 'rgba(120,90,50,.7)'; ctx.lineWidth = 1; ctx.strokeRect(-34, -12, 68, 24);
    ctx.beginPath(); ctx.moveTo(-34, -12); ctx.lineTo(0, 4); ctx.lineTo(34, -12); ctx.stroke();
    ctx.restore();
  }
  if (dim) { ctx.fillStyle = `rgba(5,18,24,${dim})`; ctx.fillRect(0, 0, W, H); }
}
// ---------- characters ----------
export function drawClerk(ctx, x, y, s, t, hurt = 0) {
  const bob = Math.sin(t * 2.2) * 3;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 96, 58, 13, 0, 0, 7); ctx.fill();
  // coat
  ctx.fillStyle = '#175263'; ctx.beginPath(); ctx.moveTo(-40, 92); ctx.quadraticCurveTo(-46, 10, -26, -26); ctx.lineTo(26, -26); ctx.quadraticCurveTo(46, 10, 40, 92); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0f3d4a'; ctx.beginPath(); ctx.moveTo(-8, -26); ctx.lineTo(8, -26); ctx.lineTo(13, 92); ctx.lineTo(-13, 92); ctx.closePath(); ctx.fill();
  ctx.fillStyle = GOLD; [-6, 16, 38, 60].forEach((yy) => { ctx.beginPath(); ctx.arc(0, yy, 3.4, 0, 7); ctx.fill(); });
  // sash with seals
  ctx.save(); ctx.rotate(0.5); SEALS.forEach((seal, i) => { ctx.fillStyle = seal.color; ctx.fillRect(-46, -34 + i * 17, 92, 11); }); ctx.restore();
  // arms: one holds the great stamp
  ctx.strokeStyle = '#175263'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-30, -8); ctx.quadraticCurveTo(-62, 26, -56, 58); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(30, -8); ctx.quadraticCurveTo(66, 8, 74, -26); ctx.stroke();
  ctx.fillStyle = '#e8b48c'; ctx.beginPath(); ctx.arc(-56, 62, 10, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(75, -28, 10, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(80, -46); ctx.rotate(-0.25);
  ctx.fillStyle = '#8a5a14'; rr(ctx, -9, -34, 18, 30, 7); ctx.fill();
  ctx.fillStyle = RED; rr(ctx, -27, -6, 54, 17, 4); ctx.fill();
  ctx.fillStyle = '#f7ead2'; text(ctx, 'POST', 0, 3, 11, '#f7ead2', 'center', 900, 'Arial, sans-serif');
  ctx.restore();
  // head, cap, scarf
  ctx.fillStyle = '#e8b48c'; ctx.beginPath(); ctx.arc(0, -52, 27, 0, 7); ctx.fill();
  ctx.fillStyle = '#5d3f24'; ctx.beginPath(); ctx.arc(0, -44, 27, 0.25, Math.PI - 0.25); ctx.fill(); // beard shadow
  ctx.fillStyle = '#e8b48c'; ctx.beginPath(); ctx.arc(0, -56, 24, 0, 7); ctx.fill();
  ctx.fillStyle = '#22303a'; ctx.beginPath(); ctx.arc(-9, -56, 3, 0, 7); ctx.arc(9, -56, 3, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, -46, 8, 0.3, Math.PI - 0.3); ctx.stroke();
  ctx.fillStyle = RED; rr(ctx, -30, -88, 60, 20, 8); ctx.fill();
  ctx.fillStyle = '#8f2a1e'; rr(ctx, -38, -72, 76, 9, 4); ctx.fill();
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, -78, 7, 0, 7); ctx.fill();
  text(ctx, '✉', 0, -77, 11, INK, 'center', 900);
  ctx.fillStyle = '#e9a13b'; rr(ctx, -24, -30, 48, 13, 6); ctx.fill();
  if (hurt > 0) { ctx.globalAlpha = hurt * 0.55; ctx.fillStyle = '#ff4b33'; ctx.beginPath(); ctx.arc(0, 0, 78, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
}
const KIND_BODY = { parcel:'#c9a06b', letter:'#fdf6e3', stamp:'#8a5a14', imp:'#3b2d5c', sack:'#a87f4e', pigeon:'#7d8aa0', scale:'#b08d3e', kite:'#c73e2e', bell:'#d8a93b', serpent:'#7a6a3a', wraith:'#4a5a72', engine:'#5c4a3a', beast:'#8a6a4a', boss:'#4a5872' };
export function drawEnemy(ctx, e, x, y, s, t) {
  const bob = Math.sin(t * 2 + e.wobble) * 4;
  const dead = e.hp <= 0;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  if (dead) ctx.globalAlpha = 0.25;
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(0, 92, 56, 12, 0, 0, 7); ctx.fill();
  const body = KIND_BODY[e.kind] || '#c9a06b';
  const eye = (ex, ey, r = 5) => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, r + 2.5, 0, 7); ctx.fill(); ctx.fillStyle = '#1c2733'; ctx.beginPath(); ctx.arc(ex + 1.5, ey, r - 1.5, 0, 7); ctx.fill(); };
  const angry = (ex, ey) => { ctx.strokeStyle = '#1c2733'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ex - 9, ey - 11); ctx.lineTo(ex + 8, ey - 5); ctx.stroke(); };
  if (e.kind === 'parcel' || e.kind === 'boss' || e.kind === 'beast') {
    ctx.fillStyle = body; rr(ctx, -52, -58, 104, 140, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,18,.85)'; ctx.lineWidth = 3; rr(ctx, -52, -58, 104, 140, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(0, 82); ctx.moveTo(-52, 12); ctx.lineTo(52, 12); ctx.stroke();
    ctx.fillStyle = '#fdf6e3'; rr(ctx, -34, 26, 68, 38, 4); ctx.fill();
    text(ctx, e.kind === 'boss' ? 'NO SUCH' : 'FRAGILE', 0, 39, 13, RED, 'center', 900, 'Arial, sans-serif');
    text(ctx, e.kind === 'boss' ? 'ADDRESS' : 'THIS SIDE UP', 0, 54, 10, INK, 'center', 700, 'Arial, sans-serif');
    eye(-20, -28, 6); eye(20, -28, 6); angry(-20, -28); angry(20, -28);
    ctx.strokeStyle = '#1c2733'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(0, 6, 13, Math.PI + 0.4, -0.4); ctx.stroke();
    ctx.strokeStyle = body; ctx.lineWidth = 15; ctx.lineCap = 'round';
    const wave = Math.sin(t * 3 + e.wobble) * 10;
    ctx.beginPath(); ctx.moveTo(-50, 6); ctx.quadraticCurveTo(-82, -8, -86, -38 + wave); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(50, 6); ctx.quadraticCurveTo(82, -8, 86, -38 - wave); ctx.stroke();
    if (e.kind === 'boss') {
      ctx.fillStyle = RED; ctx.save(); ctx.rotate(-0.16); rr(ctx, -62, -96, 124, 30, 5); ctx.fill();
      text(ctx, 'UNDELIVERABLE', 0, -80, 15, '#fff', 'center', 900, 'Arial, sans-serif'); ctx.restore();
      SEALS.forEach((seal, i) => { ctx.fillStyle = seal.color; ctx.beginPath(); ctx.arc(-39 + i * 26, 74, 9, 0, 7); ctx.fill(); text(ctx, seal.glyph, -39 + i * 26, 75, 11, '#12222b', 'center', 900); });
    }
  } else if (e.kind === 'letter' || e.kind === 'wraith') {
    ctx.fillStyle = body; rr(ctx, -58, -46, 116, 104, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,40,.8)'; ctx.lineWidth = 3; rr(ctx, -58, -46, 116, 104, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-58, -46); ctx.lineTo(0, 6); ctx.lineTo(58, -46); ctx.stroke();
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(38, 34, 13, 0, 7); ctx.fill(); text(ctx, '✉', 38, 35, 14, '#fff', 'center', 900);
    eye(-18, 22, 5); eye(14, 22, 5); angry(-18, 22); angry(14, 22);
    ctx.fillStyle = '#1c2733'; ctx.beginPath(); ctx.ellipse(-2, 44, 9, 12, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = body; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-56, 20); ctx.quadraticCurveTo(-84, 6, -88, -22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(56, 20); ctx.quadraticCurveTo(84, 6, 88, -22); ctx.stroke();
  } else if (e.kind === 'pigeon' || e.kind === 'kite') {
    ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, 16, 46, 56, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(-8, -48, 27, 0, 7); ctx.fill();
    const flap = Math.sin(t * 6 + e.wobble) * 16;
    ctx.fillStyle = e.kind === 'kite' ? '#e9a13b' : '#5f7089';
    ctx.beginPath(); ctx.moveTo(-36, -6); ctx.quadraticCurveTo(-96, -34 - flap, -104, 22); ctx.quadraticCurveTo(-64, 30, -38, 34); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(36, -6); ctx.quadraticCurveTo(96, -34 + flap, 104, 22); ctx.quadraticCurveTo(64, 30, 38, 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e9a13b'; ctx.beginPath(); ctx.moveTo(-34, -50); ctx.lineTo(-62, -42); ctx.lineTo(-33, -36); ctx.closePath(); ctx.fill();
    eye(-16, -54, 5); angry(-16, -54);
    ctx.fillStyle = '#fdf6e3'; rr(ctx, -24, 8, 52, 34, 4); ctx.fill(); text(ctx, 'AIR MAIL', 2, 26, 11, RED, 'center', 900, 'Arial, sans-serif');
    ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, 70); ctx.lineTo(-18, 90); ctx.moveTo(14, 70); ctx.lineTo(18, 90); ctx.stroke();
  } else if (e.kind === 'bell' || e.kind === 'scale' || e.kind === 'engine') {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.moveTo(-46, 66); ctx.quadraticCurveTo(-50, -20, -22, -52); ctx.lineTo(22, -52); ctx.quadraticCurveTo(50, -20, 46, 66); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(70,50,16,.9)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillRect(-56, 62, 112, 15);
    ctx.fillStyle = '#6b4a2a'; ctx.beginPath(); ctx.arc(0, -64, 12, 0, 7); ctx.fill();
    eye(-17, -6, 6); eye(17, -6, 6); angry(-17, -6); angry(17, -6);
    ctx.strokeStyle = '#1c2733'; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.arc(0, 34, 16, Math.PI + 0.5, -0.5); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.ellipse(-24, 6, 9, 34, 0.25, 0, 7); ctx.fill();
    if (e.kind === 'engine') { ctx.fillStyle = RED; rr(ctx, -40, 38, 80, 20, 4); ctx.fill(); text(ctx, 'FRANKED', 0, 49, 13, '#fff', 'center', 900, 'Arial, sans-serif'); }
  } else { // sack, imp, serpent, stamp
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.moveTo(-16, -66); ctx.quadraticCurveTo(-58, -30, -52, 30); ctx.quadraticCurveTo(-48, 84, 0, 84);
    ctx.quadraticCurveTo(48, 84, 52, 30); ctx.quadraticCurveTo(58, -30, 16, -66); ctx.quadraticCurveTo(0, -54, -16, -66); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(50,34,14,.8)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-22, -52); ctx.quadraticCurveTo(0, -40, 22, -52); ctx.stroke();
    eye(-18, -8, 6); eye(18, -8, 6); angry(-18, -8); angry(18, -8);
    ctx.fillStyle = '#2c1e12'; ctx.beginPath(); ctx.ellipse(0, 30, 20, 14, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; [-12, -4, 4, 12].forEach((tx) => { ctx.beginPath(); ctx.moveTo(tx - 3, 19); ctx.lineTo(tx + 3, 19); ctx.lineTo(tx, 28); ctx.closePath(); ctx.fill(); });
    ctx.fillStyle = 'rgba(253,246,227,.92)'; rr(ctx, -30, 50, 60, 24, 4); ctx.fill();
    text(ctx, e.kind === 'imp' ? 'INK' : 'MAIL', 0, 63, 13, RED, 'center', 900, 'Arial, sans-serif');
    ctx.strokeStyle = body; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-48, 24); ctx.quadraticCurveTo(-80, 34, -82, 62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(48, 24); ctx.quadraticCurveTo(80, 34, 82, 62); ctx.stroke();
  }
  if (e.flash > 0) { ctx.globalAlpha = e.flash * 0.6; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 82, 0, 7); ctx.fill(); ctx.globalAlpha = dead ? 0.25 : 1; }
  ctx.restore();
}

// ---------- cards ----------
function cardArt(ctx, art, seal, x, y, w, h) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#173f4a'); g.addColorStop(1, '#0d2b33');
  ctx.fillStyle = g; rr(ctx, x, y, w, h, 7); ctx.fill();
  ctx.save(); rr(ctx, x, y, w, h, 7); ctx.clip();
  ctx.fillStyle = '#f7ead2'; ctx.beginPath(); ctx.arc(x + w - 18, y + 16, 10, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,244,200,.8)';
  for (let i = 0; i < 12; i++) ctx.fillRect(x + 6 + ((i * 37) % (w - 12)), y + 5 + ((i * 23) % (h - 12)), 2, 2);
  ctx.fillStyle = 'rgba(10,30,38,.85)'; ctx.beginPath(); ctx.moveTo(x, y + h);
  for (let px = 0; px <= w; px += 14) ctx.lineTo(x + px, y + h - 12 - Math.sin(px * 0.14) * 7);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  const cx = x + w / 2, cy = y + h / 2 + 2, col = seal ? seal.color : '#c39bff';
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  if (art === 'stamp' || art === 'press') {
    ctx.fillStyle = '#8a5a14'; rr(ctx, cx - 7, cy - 26, 14, 22, 6); ctx.fill();
    ctx.fillStyle = RED; rr(ctx, cx - 26, cy - 4, 52, 17, 4); ctx.fill();
    text(ctx, 'POST', cx, cy + 5, 11, '#fff', 'center', 900, 'Arial, sans-serif');
  } else if (art === 'pigeon') {
    ctx.fillStyle = '#9db2c8'; ctx.beginPath(); ctx.ellipse(cx, cy + 4, 24, 17, -0.3, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 20, cy - 12, 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#e9a13b'; ctx.beginPath(); ctx.moveTo(cx + 29, cy - 13); ctx.lineTo(cx + 42, cy - 9); ctx.lineTo(cx + 29, cy - 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5f7089'; ctx.beginPath(); ctx.moveTo(cx - 6, cy); ctx.quadraticCurveTo(cx - 34, cy - 26, cx - 40, cy + 2); ctx.quadraticCurveTo(cx - 18, cy + 8, cx - 4, cy + 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fdf6e3'; ctx.fillRect(cx - 4, cy + 12, 22, 14);
  } else if (art === 'ink' || art === 'curse') {
    ctx.fillStyle = '#2c2340'; ctx.beginPath(); ctx.moveTo(cx - 16, cy - 8); ctx.lineTo(cx + 16, cy - 8); ctx.lineTo(cx + 11, cy + 24); ctx.lineTo(cx - 11, cy + 24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a4fd0'; ctx.beginPath(); ctx.ellipse(cx, cy - 8, 16, 5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 22, cy + 16, 7, 0, 7); ctx.arc(cx - 24, cy + 20, 5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c9b8ff'; ctx.beginPath(); ctx.moveTo(cx + 8, cy - 30); ctx.lineTo(cx + 2, cy - 10); ctx.stroke();
  } else if (art === 'route' || art === 'map' || art === 'express') {
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(x + 12, y + h - 16); ctx.quadraticCurveTo(cx - 16, y + 14, cx + 8, cy); ctx.quadraticCurveTo(cx + 26, cy + 12, x + w - 14, y + 18); ctx.stroke();
    ctx.setLineDash([]);
    SEALS.forEach((s, i) => { const px = x + 16 + i * (w - 32) / 3, py = y + h - 18 - (i % 2) * 26; ctx.fillStyle = s.color; ctx.beginPath(); ctx.arc(px, py, 9, 0, 7); ctx.fill(); text(ctx, s.glyph, px, py + 1, 10, '#12222b', 'center', 900); });
  } else if (art === 'bell' || art === 'lamp' || art === 'moon') {
    ctx.fillStyle = '#d8a93b'; ctx.beginPath(); ctx.moveTo(cx - 22, cy + 20); ctx.quadraticCurveTo(cx - 24, cy - 16, cx, cy - 24); ctx.quadraticCurveTo(cx + 24, cy - 16, cx + 22, cy + 20); ctx.closePath(); ctx.fill();
    ctx.fillRect(cx - 27, cy + 18, 54, 8);
    ctx.strokeStyle = 'rgba(255,207,110,.85)'; ctx.lineWidth = 2.6;
    [-1, 1].forEach((d) => { ctx.beginPath(); ctx.arc(cx, cy, 34, d > 0 ? -0.7 : Math.PI - 0.7, d > 0 ? 0.7 : Math.PI + 0.7); ctx.stroke(); });
  } else if (art === 'parcel' || art === 'avalanche' || art === 'bag' || art === 'sack') {
    const boxes = art === 'avalanche' ? [[-26, 2, 40], [8, -14, 34], [-8, 16, 30]] : [[-24, -20, 48]];
    for (const [bx, by, bs] of boxes) {
      ctx.fillStyle = '#c9a06b'; ctx.fillRect(cx + bx, cy + by, bs, bs * 0.82);
      ctx.strokeStyle = 'rgba(90,60,30,.9)'; ctx.lineWidth = 2; ctx.strokeRect(cx + bx, cy + by, bs, bs * 0.82);
      ctx.beginPath(); ctx.moveTo(cx + bx + bs / 2, cy + by); ctx.lineTo(cx + bx + bs / 2, cy + by + bs * 0.82); ctx.stroke();
      ctx.fillStyle = RED; ctx.fillRect(cx + bx + 4, cy + by + 4, 11, 8);
    }
  } else if (art === 'key') {
    ctx.strokeStyle = GOLD; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx - 16, cy, 15, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 3, cy); ctx.lineTo(cx + 34, cy); ctx.moveTo(cx + 24, cy); ctx.lineTo(cx + 24, cy + 14); ctx.moveTo(cx + 34, cy); ctx.lineTo(cx + 34, cy + 17); ctx.stroke();
  } else if (art === 'tea') {
    ctx.fillStyle = '#fdf6e3'; ctx.beginPath(); ctx.moveTo(cx - 24, cy - 8); ctx.lineTo(cx + 24, cy - 8); ctx.quadraticCurveTo(cx + 20, cy + 20, cx, cy + 20); ctx.quadraticCurveTo(cx - 20, cy + 20, cx - 24, cy - 8); ctx.fill();
    ctx.strokeStyle = '#fdf6e3'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx + 30, cy + 4, 10, -1.2, 1.2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.6;
    [-10, 4].forEach((dx) => { ctx.beginPath(); ctx.moveTo(cx + dx, cy - 16); ctx.quadraticCurveTo(cx + dx + 6, cy - 26, cx + dx, cy - 34); ctx.stroke(); });
  } else { // letter, note, ledger, table, twine, wax, postmark, knife, chain, return, signature, copy
    ctx.fillStyle = '#fdf6e3'; rr(ctx, cx - 34, cy - 22, 68, 46, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(120,90,50,.85)'; ctx.lineWidth = 2; rr(ctx, cx - 34, cy - 22, 68, 46, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 34, cy - 22); ctx.lineTo(cx, cy + 2); ctx.lineTo(cx + 34, cy - 22); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx + 22, cy + 13, 9, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(34,48,58,.55)'; ctx.lineWidth = 2;
    [-8, 2].forEach((dy) => { ctx.beginPath(); ctx.moveTo(cx - 26, cy + dy + 12); ctx.lineTo(cx + 6, cy + dy + 12); ctx.stroke(); });
  }
  ctx.restore();
}
export function drawCard(ctx, inst, x, y, w, h, opts = {}) {
  const card = cardView(inst);
  const seal = card.seal >= 0 ? sealOf(card.seal) : null;
  ctx.save(); ctx.translate(x, y); if (opts.rot) ctx.rotate(opts.rot);
  if (opts.glow) { ctx.shadowColor = seal ? seal.color : GOLD; ctx.shadowBlur = 26; }
  else { ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5; }
  // perforated stamp edge
  ctx.fillStyle = card.type === 'curse' ? '#3a2d52' : PAPER;
  rr(ctx, -w / 2, -h / 2, w, h, 12); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#0d2b33';
  const step = 13;
  for (let px = -w / 2 + 7; px < w / 2 - 3; px += step) { ctx.beginPath(); ctx.arc(px, -h / 2, 3.4, 0, 7); ctx.arc(px, h / 2, 3.4, 0, 7); ctx.fill(); }
  for (let py = -h / 2 + 7; py < h / 2 - 3; py += step) { ctx.beginPath(); ctx.arc(-w / 2, py, 3.4, 0, 7); ctx.arc(w / 2, py, 3.4, 0, 7); ctx.fill(); }
  const rarityCol = { starter:'#7d8aa0', common:'#b9c4c9', uncommon:'#2ec4b6', rare:'#e9a13b', curse:'#c39bff' }[card.rarity];
  ctx.lineWidth = opts.selected ? 4.5 : 2.6; ctx.strokeStyle = opts.selected ? GOLD : rarityCol;
  rr(ctx, -w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 9); ctx.stroke();
  if (opts.dim) { ctx.fillStyle = 'rgba(20,30,40,.45)'; rr(ctx, -w / 2, -h / 2, w, h, 12); ctx.fill(); }
  // cost orb
  const costLabel = card.cost >= 99 ? '—' : String(opts.cost ?? card.cost);
  ctx.fillStyle = opts.unplayable ? '#5a6468' : '#175263';
  ctx.beginPath(); ctx.arc(-w / 2 + 21, -h / 2 + 21, 16, 0, 7); ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = GOLD; ctx.stroke();
  text(ctx, costLabel, -w / 2 + 21, -h / 2 + 22, 19, '#fff', 'center', 900, 'Arial, sans-serif');
  // seal badge
  if (seal) {
    ctx.fillStyle = seal.color; ctx.beginPath(); ctx.arc(w / 2 - 21, -h / 2 + 21, 16, 0, 7); ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = seal.dark; ctx.stroke();
    text(ctx, seal.glyph, w / 2 - 21, -h / 2 + 22, 16, '#12222b', 'center', 900);
  }
  const title = card.name + (card.up ? '+' : '');
  let titleSize = w > 150 ? 16.5 : 14.5;
  ctx.font = `800 ${titleSize}px Georgia, serif`;
  while (ctx.measureText(title).width > w - 82 && titleSize > 10) { titleSize -= 0.5; ctx.font = `800 ${titleSize}px Georgia, serif`; }
  text(ctx, title, 0, -h / 2 + 21, titleSize, card.type === 'curse' ? '#e6d9ff' : INK, 'center', 800);
  cardArt(ctx, card.art, seal, -w / 2 + 13, -h / 2 + 40, w - 26, h * 0.34);
  const typeLabel = card.type.toUpperCase() + (seal ? ` · ${seal.name}` : '');
  ctx.fillStyle = seal ? seal.color : '#7a5fd0';
  rr(ctx, -w / 2 + 22, -h / 2 + 44 + h * 0.34, w - 44, 19, 9); ctx.fill();
  text(ctx, typeLabel, 0, -h / 2 + 54 + h * 0.34, 11.5, '#12222b', 'center', 900, 'Arial, sans-serif');
  wrap(ctx, card.text, 0, -h / 2 + 82 + h * 0.34, w - 26, w > 150 ? 14.5 : 13, card.type === 'curse' ? '#e6d9ff' : INK, 17);
  if (opts.key !== undefined) {
    ctx.fillStyle = 'rgba(18,34,43,.88)'; rr(ctx, -13, h / 2 - 24, 26, 20, 6); ctx.fill();
    text(ctx, String(opts.key), 0, h / 2 - 13, 13, GOLD, 'center', 900, 'Arial, sans-serif');
  }
  ctx.restore();
  return card;
}
// ---------- HUD ----------
function drawHud(ctx, run, ui) {
  ctx.fillStyle = 'rgba(7,24,31,.88)'; ctx.fillRect(0, 0, W, 52);
  ctx.fillStyle = 'rgba(255,207,110,.35)'; ctx.fillRect(0, 52, W, 2);
  text(ctx, '✉ THE NIGHT POST OFFICE', 22, 27, 19, GOLD, 'left', 900);
  // HP bar
  const hx = 330;
  ctx.fillStyle = '#3a2a2a'; rr(ctx, hx, 14, 190, 24, 8); ctx.fill();
  ctx.fillStyle = run.hp > run.maxHp * 0.3 ? '#c73e2e' : '#ff6b4a';
  rr(ctx, hx + 2, 16, Math.max(0, 186 * run.hp / run.maxHp), 20, 6); ctx.fill();
  text(ctx, `♥ ${run.hp} / ${run.maxHp}`, hx + 95, 27, 16, '#fff', 'center', 900, 'Arial, sans-serif');
  text(ctx, `⬤ ${run.gold} gold`, 548, 27, 17, GOLD, 'left', 800, 'Arial, sans-serif');
  text(ctx, `Floor ${run.floor} / 8`, 668, 27, 16, CREAM, 'left', 700, 'Arial, sans-serif');
  // relics
  run.relics.slice(0, 10).forEach((id, i) => {
    const r = relicById(id), x = 786 + i * 34;
    ctx.fillStyle = '#fdf6e3'; ctx.beginPath(); ctx.arc(x, 26, 14, 0, 7); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#e9a13b'; ctx.stroke();
    text(ctx, r.name[0], x, 27, 15, INK, 'center', 900);
    if (Math.hypot(ui.mx - x, ui.my - 26) < 16) ui.tooltip = `${r.name} — ${r.text}`;
  });
  button(ctx, ui, 1136, 9, 62, 34, `Deck ${run.deck.length}`, 'deck', null, { size: 14 });
  button(ctx, ui, 1206, 9, 56, 34, ui.muted ? 'Muted' : '♪ On', 'mute', null, { size: 14 });
}
function hpBar(ctx, x, y, w, hp, maxHp, block) {
  ctx.fillStyle = 'rgba(10,20,28,.85)'; rr(ctx, x - w / 2, y, w, 22, 8); ctx.fill();
  ctx.fillStyle = hp > maxHp * 0.3 ? '#c73e2e' : '#ff6b4a';
  if (hp > 0) { rr(ctx, x - w / 2 + 2, y + 2, (w - 4) * Math.max(0, hp / maxHp), 18, 6); ctx.fill(); }
  text(ctx, `${Math.max(0, hp)} / ${maxHp}`, x, y + 12, 14.5, '#fff', 'center', 900, 'Arial, sans-serif');
  if (block > 0) {
    ctx.fillStyle = '#7fb6d9'; ctx.beginPath();
    ctx.moveTo(x - w / 2 - 24, y - 2); ctx.lineTo(x - w / 2 - 6, y - 2); ctx.lineTo(x - w / 2 - 6, y + 12);
    ctx.quadraticCurveTo(x - w / 2 - 15, y + 26, x - w / 2 - 24, y + 12); ctx.closePath(); ctx.fill();
    text(ctx, String(block), x - w / 2 - 15, y + 9, 13, '#12222b', 'center', 900, 'Arial, sans-serif');
  }
}
function statusPips(ctx, x, y, list) {
  let px = x;
  for (const [label, n, col] of list) {
    if (!n) continue;
    ctx.fillStyle = col; rr(ctx, px, y, 64, 21, 10); ctx.fill();
    text(ctx, `${label} ${n}`, px + 32, y + 11, 11.5, '#12222b', 'center', 900, 'Arial, sans-serif');
    px += 70;
  }
}
function intentPlate(ctx, e, x, y) {
  const m = e.intent; if (!m || e.hp <= 0) return;
  let label, col;
  if (m.kind === 'attack') { label = `⚔ Attack ${Math.floor((m.n + e.str) * (e.weak > 0 ? 0.75 : 1))}`; col = '#ff8a7a'; }
  else if (m.kind === 'multi') { label = `⚔ ${Math.floor((m.n + e.str) * (e.weak > 0 ? 0.75 : 1))} × ${m.hits}`; col = '#ff8a7a'; }
  else if (m.kind === 'block') { label = `🛡 Block ${m.n}`; col = '#9fd0ee'; }
  else if (m.kind === 'buff') { label = `⬆ +${m.n} Strength`; col = GOLD; }
  else if (m.kind === 'debuff') { label = `⬇ ${m.label} ${m.n}`; col = '#c39bff'; }
  else if (m.kind === 'ink') { label = `🖋 Ink & Weak`; col = '#c39bff'; }
  else { label = `✉ Curse ×${m.n}`; col = '#c39bff'; }
  ctx.font = '800 16px Arial, sans-serif';
  const w = ctx.measureText(label).width + 30;
  ctx.fillStyle = 'rgba(10,24,32,.92)'; rr(ctx, x - w / 2, y, w, 32, 15); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = col; rr(ctx, x - w / 2, y, w, 32, 15); ctx.stroke();
  text(ctx, label, x, y + 17, 16, col, 'center', 800, 'Arial, sans-serif');
}

// ---------- combat ----------
// Foe columns leave the right edge free for the End Turn button.
export const enemyX = (c, i) => c.foes.length === 1 ? 900 : c.foes.length === 2 ? 750 + i * 270 : 615 + i * 205;
export function handLayout(c) {
  const n = c.hand.length, out = [];
  const spacing = n <= 5 ? 148 : Math.min(148, 880 / Math.max(1, n - 1));
  const startX = 640 - spacing * (n - 1) / 2;
  for (let i = 0; i < n; i++) {
    const off = i - (n - 1) / 2;
    out.push({ x: startX + i * spacing, y: 604 + Math.abs(off) * 9, rot: off * 0.055, w: 146, h: 202 });
  }
  return out;
}
function drawRibbon(ctx, run, ui, t) {
  const c = run.combat;
  const x0 = 392, y = 96;
  ctx.fillStyle = 'rgba(7,24,31,.9)'; rr(ctx, x0 - 16, y - 34, 512, 76, 16); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = c.chainBrokenFlash > 0 ? '#ff6b4a' : 'rgba(255,207,110,.65)';
  rr(ctx, x0 - 16, y - 34, 512, 76, 16); ctx.stroke();
  text(ctx, 'ROUTE RIBBON →', x0, y - 20, 13, GOLD, 'left', 900, 'Arial, sans-serif');
  text(ctx, 'match the next seal to grow the chain', x0 + 132, y - 20, 12.5, 'rgba(247,234,210,.75)', 'left', 600, 'Arial, sans-serif');
  c.ribbon.slice(0, 5).forEach((s, i) => {
    const seal = sealOf(s), cx = x0 + 34 + i * 66, cy = y + 14, r = i === 0 ? 27 : 21;
    if (i === 0) { ctx.shadowColor = seal.color; ctx.shadowBlur = 18 + Math.sin(t * 5) * 6; }
    ctx.fillStyle = seal.color; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.shadowBlur = 0; ctx.lineWidth = i === 0 ? 3.4 : 2; ctx.strokeStyle = i === 0 ? '#fff' : seal.dark; ctx.stroke();
    text(ctx, seal.glyph, cx, cy + 1, i === 0 ? 25 : 19, '#12222b', 'center', 900);
    if (i < 4) text(ctx, '›', cx + 33, cy, 20, 'rgba(247,234,210,.6)', 'center', 900);
    if (i === 0) text(ctx, 'NEXT', cx, cy + 38, 10.5, seal.color, 'center', 900, 'Arial, sans-serif');
  });
  // chain counter
  const chx = x0 + 392;
  ctx.fillStyle = c.chain > 0 ? '#c73e2e' : 'rgba(90,100,104,.9)';
  if (c.chain > 0) { ctx.shadowColor = GOLD; ctx.shadowBlur = 16; }
  rr(ctx, chx, y - 8, 92, 50, 12); ctx.fill(); ctx.shadowBlur = 0;
  text(ctx, `CHAIN ×${c.chain}`, chx + 46, y + 8, 19, '#fff', 'center', 900, 'Arial, sans-serif');
  text(ctx, c.chain > 0 ? `+${c.chain} bonus` : 'play on-route!', chx + 46, y + 29, 12, c.chain > 0 ? GOLD : CREAM, 'center', 700, 'Arial, sans-serif');
}
function drawCombat(ctx, run, ui, t) {
  const c = run.combat;
  drawOffice(ctx, t);
  drawRibbon(ctx, run, ui, t);
  // clerk — raised so the name/HP plates clear the top edge of the hand (y≈503)
  drawClerk(ctx, 238, 348, 1.18, t, c.shake > 0.4 ? c.shake : 0);
  text(ctx, 'YOU · Night Clerk', 238, 468, 15, CREAM, 'center', 800);
  hpBar(ctx, 238, 480, 180, run.hp, run.maxHp, c.block);
  statusPips(ctx, 150, 508, [['STR', c.str, GOLD], ['VULN', c.vuln, '#ff8a7a'], ['WEAK', c.weak, '#c39bff']]);
  if (c.powers.express) text(ctx, 'EXPRESS: chain ×2', 238, 540, 13, GOLD, 'center', 900, 'Arial, sans-serif');
  if (c.powers.grandroute) text(ctx, 'GRAND ROUTE: chain never breaks', 238, 540, 13, GOLD, 'center', 900, 'Arial, sans-serif');
  // enemies — bodies shifted up and plates given solid backings above the hand,
  // so every name, HP bar and status pip stays fully legible behind the cards.
  c.foes.forEach((e, i) => {
    const x = enemyX(c, i), boss = e.kind === 'boss';
    const scale = boss ? 1.38 : c.foes.length > 2 ? 1.02 : 1.18;
    const targetable = ui.selected >= 0 && e.hp > 0;
    if (targetable) {
      ctx.strokeStyle = `rgba(255,207,110,${0.65 + Math.sin(t * 6) * 0.3})`; ctx.lineWidth = 3.4;
      ctx.setLineDash([9, 7]); rr(ctx, x - 96, 188, 192, 264, 18); ctx.stroke(); ctx.setLineDash([]);
    }
    intentPlate(ctx, e, x, 150);
    drawEnemy(ctx, e, x, boss ? 322 : 330, scale, t);
    const pips = [['INK', e.ink, '#c39bff'], ['VULN', e.vuln, '#ff8a7a'], ['WEAK', e.weak, '#9fd0ee'], ['STR', e.str, GOLD]];
    const pipCount = pips.filter((p) => p[1]).length;
    if (pipCount) statusPips(ctx, x - (pipCount * 70 - 6) / 2, 428, pips);
    ctx.font = '800 16.5px Georgia, serif';
    const nameW = ctx.measureText(e.name).width + 26;
    ctx.fillStyle = 'rgba(10,24,32,.88)'; rr(ctx, x - nameW / 2, 453, nameW, 26, 13); ctx.fill();
    text(ctx, e.name, x, 467, 16.5, e.hp > 0 ? CREAM : 'rgba(247,234,210,.45)', 'center', 800);
    hpBar(ctx, x, 480, 176, e.hp, e.maxHp, e.block);
    if (e.hp > 0) ui.buttons.push({ x: x - 96, y: 188, w: 192, h: 276, act: 'enemy', data: i });
  });
  // piles + energy
  const pile = (x, y, label, n, col) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.06);
    ctx.fillStyle = col; rr(ctx, -34, -46, 68, 92, 9); ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = GOLD; rr(ctx, -34, -46, 68, 92, 9); ctx.stroke();
    text(ctx, '✉', 0, -12, 30, CREAM, 'center', 900);
    text(ctx, String(n), 0, 22, 22, '#fff', 'center', 900, 'Arial, sans-serif');
    ctx.restore();
    text(ctx, label, x, y + 62, 13, CREAM, 'center', 800, 'Arial, sans-serif');
  };
  pile(66, 612, 'DRAW PILE', c.drawPile.length, '#175263');
  pile(1214, 612, 'DISCARD', c.discard.length, '#5c4a3a');
  if (c.exhaust.length) text(ctx, `Exhausted ${c.exhaust.length}`, 1214, 688, 12.5, 'rgba(247,234,210,.8)', 'center', 700, 'Arial, sans-serif');
  // energy orb
  ctx.shadowColor = '#e9a13b'; ctx.shadowBlur = 20;
  const eg = ctx.createRadialGradient(150, 600, 6, 158, 612, 44);
  eg.addColorStop(0, '#ffe1a0'); eg.addColorStop(1, '#d97b1e');
  ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(158, 612, 42, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  ctx.lineWidth = 3; ctx.strokeStyle = '#8a5a14'; ctx.stroke();
  text(ctx, `${c.energy}`, 158, 604, 34, '#3a2408', 'center', 900, 'Arial, sans-serif');
  text(ctx, 'ENERGY', 158, 630, 11, '#3a2408', 'center', 900, 'Arial, sans-serif');
  button(ctx, ui, 1108, 466, 158, 54, 'END TURN ▸', 'endturn', null, { fill: '#c73e2e', color: '#fff', stroke: GOLD, size: 20 });
  text(ctx, 'E / Space', 1187, 536, 12.5, 'rgba(247,234,210,.75)', 'center', 600, 'Arial, sans-serif');
  text(ctx, `Turn ${c.turn}`, 1187, 96, 15, 'rgba(247,234,210,.85)', 'center', 700, 'Arial, sans-serif');
  // hand
  const layout = handLayout(c);
  const order = layout.map((_, i) => i).sort((a, b) => (a === ui.hover ? 1 : 0) - (b === ui.hover ? 1 : 0));
  for (const i of order) {
    const inst = c.hand[i], card = cardView(inst), L = layout[i];
    const playable = card.cost <= c.energy || c.freeNext;
    const onRoute = card.seal >= 0 && card.seal === c.ribbon[0];
    const lift = i === ui.hover ? 44 : i === ui.selected ? 30 : 0;
    drawCard(ctx, inst, L.x, L.y - lift, L.w, L.h, {
      rot: i === ui.hover ? 0 : L.rot, key: i + 1, selected: i === ui.selected,
      glow: onRoute && playable, dim: !playable, unplayable: !playable,
      cost: c.freeNext ? 0 : card.cost,
    });
    if (onRoute && playable) { ctx.fillStyle = sealOf(card.seal).color; rr(ctx, L.x - 42, L.y - lift - L.h / 2 - 11, 84, 21, 10); ctx.fill(); text(ctx, 'ON ROUTE', L.x, L.y - lift - L.h / 2, 11.5, '#12222b', 'center', 900, 'Arial, sans-serif'); }
    ui.buttons.push({ x: L.x - L.w / 2, y: L.y - lift - L.h / 2, w: L.w, h: L.h, act: 'card', data: i, card: true });
  }
  if (ui.selected >= 0) {
    ctx.font = '800 17px Georgia, serif';
    const hint = 'Choose a target — or press the card key again';
    const hintW = ctx.measureText(hint).width + 36;
    ctx.fillStyle = 'rgba(10,24,32,.92)'; rr(ctx, 640 - hintW / 2, 404, hintW, 34, 17); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = GOLD; rr(ctx, 640 - hintW / 2, 404, hintW, 34, 17); ctx.stroke();
    text(ctx, hint, 640, 422, 17, GOLD, 'center', 800);
  }
  drawFx(ctx, run, ui);
}
function drawFx(ctx, run, ui) {
  const c = run.combat; if (!c) return;
  for (const p of c.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.color; ctx.fillRect(p.x * W - p.size / 2, p.y * H - p.size / 2, p.size, p.size * 0.7);
  }
  ctx.globalAlpha = 1;
  for (const f of c.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 1.5);
    // Dark outline keeps pale damage numbers readable over cream-coloured foes.
    ctx.save();
    ctx.font = `900 ${f.big ? 30 : 21}px Arial, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(10,24,32,.88)';
    ctx.strokeText(f.text, f.x * W, f.y * H - f.t * 52);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x * W, f.y * H - f.t * 52);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
// ---------- map ----------
const NODE_ICON = { fight: '✉', elite: '★', rest: '☕', shop: '⚖', event: '?', treasure: '◆', boss: '✕', start: '⌂' };
// 9 rows compressed into the postal-chart panel, boss at the top.
export function nodePos(node) { return { x: 170 + node.col * 235, y: 642 - node.row * 57 }; }
function drawMap(ctx, run, ui, t) {
  drawOffice(ctx, t, 0.45);
  text(ctx, 'THE NIGHT ROUTE', 640, 92, 38, GOLD, 'center', 900);
  text(ctx, run.message || 'Choose the next delivery. Every road ends at THE UNDELIVERABLE.', 640, 128, 16.5, CREAM, 'center', 600);
  // postal chart panel
  ctx.fillStyle = 'rgba(247,234,210,.94)'; rr(ctx, 96, 148, 1088, 540, 18); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#8a5a14'; rr(ctx, 96, 148, 1088, 540, 18); ctx.stroke();
  ctx.strokeStyle = 'rgba(140,110,70,.25)'; ctx.lineWidth = 1.4;
  for (let x = 150; x < 1180; x += 54) { ctx.beginPath(); ctx.moveTo(x, 156); ctx.lineTo(x, 680); ctx.stroke(); }
  for (let y = 190; y < 690; y += 46) { ctx.beginPath(); ctx.moveTo(104, y); ctx.lineTo(1176, y); ctx.stroke(); }
  const reach = new Set(run.map.flat().find((n) => n.id === run.pos).next);
  // routes
  for (const row of run.map) for (const node of row) {
    const a = nodePos(node);
    for (const nid of node.next) {
      const b = nodePos(run.map.flat().find((n) => n.id === nid));
      const active = node.id === run.pos;
      ctx.strokeStyle = active ? RED : 'rgba(90,70,45,.55)';
      ctx.lineWidth = active ? 4 : 2.4; ctx.setLineDash([8, 7]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - 12, b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  for (const row of run.map) for (const node of row) {
    const p = nodePos(node);
    const isReach = reach.has(node.id), isPos = node.id === run.pos, done = run.visited.has(node.id);
    const r = node.type === 'boss' ? 34 : 27;
    if (isReach) { ctx.shadowColor = GOLD; ctx.shadowBlur = 18 + Math.sin(t * 5) * 7; }
    ctx.fillStyle = node.type === 'boss' ? '#2c3444' : node.type === 'elite' ? '#c73e2e' : isPos ? '#175263' : done ? '#b9a888' : '#fdf6e3';
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = isReach ? 4 : 2.6; ctx.strokeStyle = isReach ? RED : '#8a5a14'; ctx.stroke();
    text(ctx, NODE_ICON[node.type], p.x, p.y + 1, node.type === 'boss' ? 26 : 21, node.type === 'boss' || node.type === 'elite' || isPos ? '#fff' : INK, 'center', 900);
    if (isPos) text(ctx, 'YOU', p.x, p.y - r - 13, 12.5, RED, 'center', 900, 'Arial, sans-serif');
    if (isReach || node.type === 'boss') {
      // Solid backing plate so the label stays legible over the dashed routes beneath it.
      const label = NODE_LABEL[node.type], ly = p.y + r + 14;
      ctx.font = '800 13.5px Georgia, serif';
      const labelW = ctx.measureText(label).width + 20;
      ctx.fillStyle = 'rgba(253,246,227,.95)'; rr(ctx, p.x - labelW / 2, ly - 12, labelW, 24, 12); ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = node.type === 'boss' ? RED : 'rgba(138,90,20,.7)';
      rr(ctx, p.x - labelW / 2, ly - 12, labelW, 24, 12); ctx.stroke();
      text(ctx, label, p.x, ly + 1, 13.5, node.type === 'boss' ? RED : INK, 'center', 800);
    }
    if (isReach) ui.buttons.push({ x: p.x - r - 8, y: p.y - r - 8, w: (r + 8) * 2, h: (r + 8) * 2, act: 'node', data: node.id });
  }
  text(ctx, '✉ mail fight   ★ elite   ☕ tea room (rest)   ⚖ shop   ? strange delivery   ◆ lost & found', 640, 706, 14.5, CREAM, 'center', 700, 'Arial, sans-serif');
}

// ---------- menus ----------
function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(10,30,40,.94)'; rr(ctx, x, y, w, h, 20); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = GOLD; rr(ctx, x, y, w, h, 20); ctx.stroke();
}
function drawTitle(ctx, run, ui, t) {
  drawOffice(ctx, t, 0.18);
  drawClerk(ctx, 300, 420, 1.55, t);
  // a parcel foe peeking in
  drawEnemy(ctx, { kind:'parcel', hp:30, maxHp:30, flash:0, wobble:1 }, 1006, 428, 1.3, t);
  drawEnemy(ctx, { kind:'pigeon', hp:20, maxHp:20, flash:0, wobble:3 }, 1140, 300, 0.85, t);
  ctx.save(); ctx.translate(640, 168); ctx.rotate(-0.02);
  ctx.fillStyle = PAPER; rr(ctx, -430, -104, 860, 208, 14); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = RED; rr(ctx, -430, -104, 860, 208, 14); ctx.stroke();
  ctx.strokeStyle = 'rgba(199,62,46,.75)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(356, -58, 34, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(356, -58, 26, 0, 7); ctx.stroke();
  text(ctx, 'NIGHT', 356, -66, 12, RED, 'center', 900, 'Arial, sans-serif');
  text(ctx, 'POST', 356, -50, 12, RED, 'center', 900, 'Arial, sans-serif');
  text(ctx, 'THE NIGHT POST OFFICE', 0, -46, 54, INK, 'center', 900);
  text(ctx, 'A roguelike deckbuilder of misdelivered mail', 0, 4, 22, '#5c4a3a', 'center', 700);
  SEALS.forEach((s, i) => {
    const x = -168 + i * 112;
    ctx.fillStyle = s.color; ctx.beginPath(); ctx.arc(x, 56, 21, 0, 7); ctx.fill();
    text(ctx, s.glyph, x, 57, 19, '#12222b', 'center', 900);
    text(ctx, s.name, x, 90, 12.5, INK, 'center', 900, 'Arial, sans-serif');
  });
  ctx.restore();
  panel(ctx, 420, 486, 440, 196);
  wrap(ctx, 'Stamp, sort and send the mail that came alive. Play cards ON ROUTE — matching the ribbon’s next district seal — to grow your Chain bonus. One wrong district breaks it.', 640, 524, 392, 16, CREAM, 22);
  button(ctx, ui, 520, 612, 240, 52, '▶  START THE NIGHT', 'start', null, { fill: '#c73e2e', color: '#fff', stroke: GOLD, size: 20 });
  text(ctx, 'Mouse or keys 1–9 · E ends turn · M mute', 640, 700, 14, 'rgba(247,234,210,.85)', 'center', 600, 'Arial, sans-serif');
}
function drawReward(ctx, run, ui, t) {
  drawOffice(ctx, t, 0.5);
  const r = run.reward;
  text(ctx, r.treasure ? 'LOST & FOUND' : 'DELIVERY COMPLETE!', 640, 116, 42, GOLD, 'center', 900);
  if (r.gold) text(ctx, `+${r.gold} gold collected`, 640, 158, 19, CREAM, 'center', 700);
  if (r.relic) {
    panel(ctx, 440, 182, 400, 74);
    text(ctx, `Relic: ${r.relic.name}`, 640, 206, 20, GOLD, 'center', 900);
    text(ctx, r.relic.text, 640, 234, 15.5, CREAM, 'center', 600);
  }
  if (r.choices.length) {
    text(ctx, 'Choose a card for your deck', 640, 292, 21, CREAM, 'center', 800);
    const n = r.choices.length, spacing = 196, x0 = 640 - spacing * (n - 1) / 2;
    r.choices.forEach((id, i) => {
      const x = x0 + i * spacing, hot = Math.abs(ui.mx - x) < 84 && Math.abs(ui.my - 452) < 120;
      drawCard(ctx, { id, up: false }, x, 452 - (hot ? 16 : 0), 168, 232, { glow: hot, key: i + 1 });
      ui.buttons.push({ x: x - 84, y: 336, w: 168, h: 232, act: 'reward', data: id });
    });
    button(ctx, ui, 548, 622, 184, 50, 'Skip card', 'skipreward');
  } else {
    button(ctx, ui, 548, 420, 184, 54, 'Back to route ▸', 'skipreward', null, { fill:'#c73e2e', color:'#fff', stroke:GOLD });
  }
}
function drawShop(ctx, run, ui, t) {
  drawOffice(ctx, t, 0.42);
  text(ctx, 'THE STATIONER’S SHOP', 640, 104, 40, GOLD, 'center', 900);
  text(ctx, `“Everything must go before dawn.”   You have ${run.gold} gold.`, 640, 142, 17, CREAM, 'center', 600);
  run.shop.cards.forEach((item, i) => {
    const x = 268 + i * 196;
    if (item.sold) { panel(ctx, x - 80, 212, 160, 224); text(ctx, 'SOLD', x, 324, 26, 'rgba(247,234,210,.6)', 'center', 900); }
    else {
      drawCard(ctx, { id: item.id, up: false }, x, 324, 160, 224, { dim: run.gold < item.price, key: i + 1 });
      ui.buttons.push({ x: x - 80, y: 212, w: 160, h: 224, act: 'buycard', data: i });
    }
    text(ctx, `⬤ ${item.price}`, x, 462, 19, run.gold >= item.price ? GOLD : '#ff8a7a', 'center', 900, 'Arial, sans-serif');
  });
  // relic + removal row
  panel(ctx, 180, 500, 430, 118);
  if (run.shop.relic && !run.shop.relic.sold) {
    const r = relicById(run.shop.relic.id);
    text(ctx, `Relic — ${r.name}`, 395, 532, 19, GOLD, 'center', 900);
    wrap(ctx, r.text, 395, 560, 390, 15, CREAM, 19);
    button(ctx, ui, 300, 578, 190, 34, `Buy · ${run.shop.relic.price} gold`, 'buyrelic', null, { size: 15, disabled: run.gold < run.shop.relic.price });
  } else text(ctx, 'Relic shelf: empty', 395, 559, 18, 'rgba(247,234,210,.65)', 'center', 700);
  panel(ctx, 670, 500, 430, 118);
  text(ctx, 'Shredding service', 885, 532, 19, GOLD, 'center', 900);
  text(ctx, 'Remove one card from your deck, forever.', 885, 560, 15, CREAM, 'center', 600);
  button(ctx, ui, 790, 578, 190, 34, run.shop.removed ? 'Already used' : `Remove · ${run.shop.removePrice} gold`, 'removecard', null,
    { size: 15, disabled: run.shop.removed || run.gold < run.shop.removePrice });
  button(ctx, ui, 548, 646, 184, 50, 'Leave shop ▸', 'leave', null, { fill:'#c73e2e', color:'#fff', stroke:GOLD });
}
function drawRest(ctx, run, ui, t) {
  drawOffice(ctx, t, 0.35);
  drawClerk(ctx, 330, 430, 1.4, t);
  text(ctx, 'THE TEA ROOM', 760, 150, 44, GOLD, 'center', 900);
  wrap(ctx, 'A kettle, a chair that does not bite, and ten quiet minutes before the next delivery.', 760, 206, 560, 18, CREAM, 25);
  button(ctx, ui, 560, 300, 400, 64, `☕  Rest — heal ${Math.floor(run.maxHp * 0.3)} HP`, 'restheal', null, { size: 21 });
  button(ctx, ui, 560, 384, 400, 64, '✎  Upgrade a card (+)', 'restupgrade', null, { size: 21 });
  text(ctx, `HP ${run.hp} / ${run.maxHp} · Deck ${run.deck.length} cards`, 760, 492, 16, CREAM, 'center', 700);
}
function drawEvent(ctx, run, ui, t) {
  drawOffice(ctx, t, 0.4);
  const ev = run.event;
  panel(ctx, 300, 130, 680, 440);
  text(ctx, '?  STRANGE DELIVERY', 640, 176, 16, GOLD, 'center', 900, 'Arial, sans-serif');
  text(ctx, ev.title, 640, 218, 36, CREAM, 'center', 900);
  wrap(ctx, ev.body, 640, 272, 580, 18, 'rgba(247,234,210,.92)', 26);
  ev.choices.forEach((ch, i) => {
    button(ctx, ui, 400, 372 + i * 64, 480, 52, `${i + 1}.  ${ch.label}`, 'event', ch.fx, { size: 16.5 });
  });
}
function drawEnd(ctx, run, ui, t, won) {
  drawOffice(ctx, t, won ? 0.25 : 0.6);
  if (won) drawClerk(ctx, 640, 400, 1.6, t);
  text(ctx, won ? 'DAWN BREAKS — ALL DELIVERED!' : 'RETURNED TO SENDER', 640, 150, 46, won ? GOLD : '#ff8a7a', 'center', 900);
  wrap(ctx, won
    ? 'The Undeliverable is stamped, sorted and sent at last. Every town wakes to its letters, and the night clerk finally clocks off.'
    : 'The mail wins this round. Somewhere a parcel chuckles in the dark, already writing your name on itself.',
    640, 212, 720, 19, CREAM, 27);
  panel(ctx, 470, 300, 340, 150);
  text(ctx, `Floors reached: ${run.floor} / 8`, 640, 336, 19, CREAM, 'center', 700);
  text(ctx, `Mail-creatures sorted: ${run.kills}`, 640, 372, 19, CREAM, 'center', 700);
  text(ctx, `Best Route Chain: ×${run.chainBest}`, 640, 408, 19, GOLD, 'center', 900);
  button(ctx, ui, 500, 500, 280, 56, '↻  NEW NIGHT  (R)', 'restart', null, { fill:'#c73e2e', color:'#fff', stroke:GOLD, size: 20 });
}
function drawDeckOverlay(ctx, run, ui) {
  ctx.fillStyle = 'rgba(4,14,20,.9)'; ctx.fillRect(0, 0, W, H);
  const titles = { deck: `YOUR DECK (${run.deck.length})`, upgrade: 'CHOOSE A CARD TO UPGRADE', remove: 'CHOOSE A CARD TO SHRED' };
  text(ctx, titles[ui.overlay] || titles.deck, 640, 56, 32, GOLD, 'center', 900);
  const sorted = run.deck.slice().sort((a, b) => cardView(a).name.localeCompare(cardView(b).name));
  const cols = 8, cw = 138, chh = 192;
  sorted.slice(0, 24).forEach((inst, i) => {
    const x = 128 + (i % cols) * 148, y = 196 + Math.floor(i / cols) * 208;
    const card = cardView(inst);
    const eligible = ui.overlay === 'deck' || ui.overlay === 'remove' || (ui.overlay === 'upgrade' && !inst.up && card.type !== 'curse');
    drawCard(ctx, inst, x, y, cw, chh, { dim: !eligible });
    if (ui.overlay !== 'deck' && eligible) ui.buttons.push({ x: x - cw / 2, y: y - chh / 2, w: cw, h: chh, act: 'pickdeck', data: inst.uid });
  });
  if (sorted.length > 24) text(ctx, `…and ${sorted.length - 24} more`, 640, 668, 15, CREAM, 'center', 700);
  button(ctx, ui, 1146, 24, 110, 44, 'Close ✕', 'closedeck', null, { size: 16 });
}
export function draw(ctx, run, ui, t) {
  ui.buttons = []; ui.tooltip = null;
  ctx.save();
  if (run.combat && run.combat.shake > 0.02) {
    ctx.translate((Math.random() - 0.5) * run.combat.shake * 14, (Math.random() - 0.5) * run.combat.shake * 10);
  }
  switch (run.screen) {
    case 'title': drawTitle(ctx, run, ui, t); break;
    case 'map': drawMap(ctx, run, ui, t); break;
    case 'combat': drawCombat(ctx, run, ui, t); break;
    case 'reward': drawReward(ctx, run, ui, t); break;
    case 'shop': drawShop(ctx, run, ui, t); break;
    case 'rest': drawRest(ctx, run, ui, t); break;
    case 'event': drawEvent(ctx, run, ui, t); break;
    case 'victory': drawEnd(ctx, run, ui, t, true); break;
    case 'gameover': drawEnd(ctx, run, ui, t, false); break;
    default: drawMap(ctx, run, ui, t);
  }
  ctx.restore();
  if (run.screen !== 'title') drawHud(ctx, run, ui);
  if (ui.overlay) drawDeckOverlay(ctx, run, ui);
  if (ui.tooltip) {
    ctx.font = '600 15px Georgia, serif';
    const w = ctx.measureText(ui.tooltip).width + 28;
    const x = Math.min(W - w - 10, Math.max(10, ui.mx - w / 2));
    ctx.fillStyle = 'rgba(7,24,31,.96)'; rr(ctx, x, 62, w, 36, 10); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = GOLD; rr(ctx, x, 62, w, 36, 10); ctx.stroke();
    text(ctx, ui.tooltip, x + w / 2, 81, 15, CREAM, 'center', 600);
  }
  if (ui.toast && ui.toastT > 0) {
    ctx.globalAlpha = Math.min(1, ui.toastT);
    ctx.font = '800 18px Arial, sans-serif';
    const w = ctx.measureText(ui.toast).width + 44;
    ctx.fillStyle = 'rgba(140,40,28,.95)'; rr(ctx, 640 - w / 2, 640, w, 44, 12); ctx.fill();
    text(ctx, ui.toast, 640, 663, 18, '#fff', 'center', 800, 'Arial, sans-serif');
    ctx.globalAlpha = 1;
  }
}
