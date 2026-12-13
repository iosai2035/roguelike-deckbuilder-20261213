// The Night Post Office — entry point: canvas, game loop, and action dispatch.
// You are the night clerk. Living mail must be stamped, sorted and sent on, district by district.
import { makeRng, seedFromLocation } from './rng.js';
import { newRun, enterNode, playCard, endTurn, applyEvent, mkCard, nodeById, reachable } from './state.js';
import { cardView, cardById } from './data.js';
import { draw, W, H } from './render.js';
import { attachInput, hoverCardIndex } from './input.js';
import { sfx, toggleMute, isMuted } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = seedFromLocation();
let run = newRun(makeRng(seed));
if (params.get('shot')) stageShot(run, params.get('shot'));
const ui = { mx: -100, my: -100, buttons: [], hover: -1, selected: -1, overlay: null, muted: false, toast: '', toastT: 0, tooltip: null, mapFocus: 0 };

function resize() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = W; canvas.height = H;
  canvas.style.width = `${W * scale}px`; canvas.style.height = `${H * scale}px`;
  canvas.style.left = `${(innerWidth - W * scale) / 2}px`;
  canvas.style.top = `${(innerHeight - H * scale) / 2}px`;
  canvas.style.position = 'fixed';
}
addEventListener('resize', resize); resize();

function toast(msg) { ui.toast = msg; ui.toastT = 2.2; status.textContent = msg; }
function announce() {
  const c = run.combat;
  status.textContent = run.screen === 'combat' && c
    ? `Combat. HP ${run.hp}. Energy ${c.energy}. Chain ${c.chain}. Hand ${c.hand.length} cards.`
    : `Screen ${run.screen}. HP ${run.hp} of ${run.maxHp}. Gold ${run.gold}. Floor ${run.floor}.`;
}
function tryPlay(index, target = null) {
  const c = run.combat; if (!c) return;
  const inst = c.hand[index]; if (!inst) return;
  const card = cardView(inst);
  const needsTarget = card.target !== 'all' && Boolean(card.dmg || card.vuln || card.weak || card.ink);
  if (needsTarget && target === null && c.foes.filter((e) => e.hp > 0).length > 1 && ui.selected !== index) {
    ui.selected = index; sfx.paper(); return;
  }
  const before = run.screen;
  const res = playCard(run, index, target ?? 0);
  ui.selected = -1;
  if (!res.ok) { toast(res.reason); sfx.breakChain(); return; }
  if (card.type === 'attack') sfx.stamp(); else sfx.paper();
  if (res.matched && c.chain >= 2) sfx.chain(c.chain);
  if (run.screen === 'reward') sfx.reward();
  if (run.screen !== before) announce();
}
function dispatch(act, data) {
  if (act === 'mute') { ui.muted = toggleMute(); toast(ui.muted ? 'Sound off' : 'Sound on'); return; }
  if (act === 'deck') { ui.overlay = ui.overlay ? null : 'deck'; sfx.paper(); return; }
  if (act === 'closedeck' || act === 'escape') { ui.overlay = null; ui.selected = -1; return; }
  if (ui.overlay) {
    if (act === 'pickdeck') {
      const inst = run.deck.find((d) => d.uid === data);
      if (ui.overlay === 'upgrade' && inst) { inst.up = true; toast(`Upgraded ${cardById(inst.id).name}+`); sfx.bell(); ui.overlay = null; run.screen = 'map'; }
      else if (ui.overlay === 'remove' && inst) {
        run.deck = run.deck.filter((d) => d.uid !== data);
        run.gold -= run.shop.removePrice; run.shop.removed = true;
        toast(`Shredded ${cardById(inst.id).name}`); sfx.paper(); ui.overlay = null;
      }
    }
    return;
  }
  switch (act) {
    case 'start': run.screen = 'map'; sfx.bell(); announce(); break;
    case 'restart':
      if (run.screen === 'victory' || run.screen === 'gameover' || run.screen === 'title') {
        run = newRun(makeRng((seed + Math.floor(performance.now())) >>> 0));
        run.screen = 'map'; ui.selected = -1; sfx.bell(); announce();
      }
      break;
    case 'node': {
      const node = nodeById(run, data);
      if (node) { run.message = ''; enterNode(run, node); sfx.paper(); announce(); }
      break;
    }
    case 'card': tryPlay(data); break;
    case 'enemy': if (ui.selected >= 0) tryPlay(ui.selected, data); break;
    case 'background': ui.selected = -1; break;
    case 'keycard': {
      if (run.screen === 'combat') { if (ui.selected === data) tryPlay(data, 0); else tryPlay(data); }
      else if (run.screen === 'reward' && run.reward.choices[data]) dispatch('reward', run.reward.choices[data]);
      else if (run.screen === 'shop' && run.shop.cards[data]) dispatch('buycard', data);
      else if (run.screen === 'event' && run.event.choices[data]) dispatch('event', run.event.choices[data].fx);
      else if (run.screen === 'map') { const opts = reachable(run); if (opts[data]) dispatch('node', opts[data].id); }
      break;
    }
    case 'endturn':
      if (run.screen === 'combat') {
        const hpBefore = run.hp;
        endTurn(run); ui.selected = -1; sfx.paper();
        if (run.hp < hpBefore) sfx.hurt();
        announce();
      }
      break;
    case 'reward': run.deck.push(mkCard(data)); toast(`Added ${cardById(data).name} to your deck`); sfx.coin(); run.screen = 'map'; run.message = ''; break;
    case 'skipreward': run.screen = 'map'; run.message = ''; sfx.paper(); break;
    case 'buycard': {
      const item = run.shop.cards[data];
      if (item && !item.sold && run.gold >= item.price) {
        run.gold -= item.price; item.sold = true; run.deck.push(mkCard(item.id));
        toast(`Bought ${cardById(item.id).name}`); sfx.coin();
      } else toast('Not enough gold');
      break;
    }
    case 'buyrelic': {
      const item = run.shop.relic;
      if (item && !item.sold && run.gold >= item.price) {
        run.gold -= item.price; item.sold = true;
        run.relics.push(item.id);
        if (item.id === 'postcard') { run.maxHp += 12; run.hp += 12; }
        toast('Relic acquired'); sfx.bell();
      }
      break;
    }
    case 'removecard': ui.overlay = 'remove'; break;
    case 'leave': run.screen = 'map'; run.message = ''; break;
    case 'restheal': {
      const heal = Math.floor(run.maxHp * 0.3);
      run.hp = Math.min(run.maxHp, run.hp + heal);
      run.message = `Tea and quiet. Healed ${heal} HP.`; run.screen = 'map'; sfx.bell();
      break;
    }
    case 'restupgrade': ui.overlay = 'upgrade'; break;
    case 'event': applyEvent(run, data); sfx.paper(); announce(); break;
    case 'confirm':
      if (run.screen === 'title') dispatch('start');
      else if (run.screen === 'map') { const opts = reachable(run); if (opts[ui.mapFocus]) dispatch('node', opts[ui.mapFocus].id); }
      break;
    case 'left': case 'right': case 'up': case 'down': {
      if (run.screen === 'map') {
        const opts = reachable(run);
        ui.mapFocus = (ui.mapFocus + (act === 'right' || act === 'down' ? 1 : opts.length - 1)) % Math.max(1, opts.length);
        const node = opts[ui.mapFocus];
        if (node) toast(`Route: ${node.type} (Enter to go)`);
      }
      break;
    }
  }
}
attachInput(canvas, ui, dispatch);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const c = run.combat;
  if (c) {
    for (const f of c.floaters) f.t += dt;
    c.floaters = c.floaters.filter((f) => f.t < 1.5);
    for (const p of c.particles) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.35 * dt; }
    c.particles = c.particles.filter((p) => p.t < p.life);
    for (const e of c.foes) e.flash = Math.max(0, e.flash - dt * 3);
    c.shake = Math.max(0, c.shake - dt * 2.4);
    c.chainBrokenFlash = Math.max(0, c.chainBrokenFlash - dt * 1.6);
  }
  if (ui.toastT > 0) ui.toastT -= dt;
  draw(ctx, run, ui, now / 1000);
  ui.hover = run.screen === 'combat' && !ui.overlay ? hoverCardIndex(ui) : -1;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce();
