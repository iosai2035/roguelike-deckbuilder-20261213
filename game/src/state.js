// Run state and rules: map generation, combat turns, the Route Chain, rewards, shop, rest and events.
import { CARDS, ENEMIES, ELITES, BOSS, RELICS, EVENTS, STARTER_DECK, cardById, cardView } from './data.js';

let uid = 1;
export const mkCard = (id, up = false) => ({ uid: uid++, id, up });

export function newRun(rng) {
  const run = {
    rng, hp: 80, maxHp: 80, gold: 99, floor: 0,
    deck: STARTER_DECK.map((id) => mkCard(id)),
    relics: [], potions: ['Stamp Tonic'],
    map: genMap(rng), pos: null, visited: new Set(),
    screen: 'title', combat: null, reward: null, shop: null, event: null,
    message: '', kills: 0, chainBest: 0, log: [],
  };
  run.pos = run.map[0][0].id;
  return run;
}

// 9 rows: start, 7 branching rows, boss. Each node links forward to 1-2 nodes in the next row.
export function genMap(rng) {
  const rows = [];
  const kinds = ['fight','fight','fight','event','shop','rest','treasure','elite'];
  rows.push([{ id:'r0n0', row:0, col:2, type:'start', next:[] }]);
  for (let r = 1; r <= 7; r++) {
    const count = r === 7 ? 2 : rng.int(2, 3);
    const cols = rng.shuffle([0,1,2,3,4]).slice(0, count).sort((a,b)=>a-b);
    const row = cols.map((col, i) => {
      let type;
      if (r === 1) type = 'fight';
      else if (r === 4 && i === 0) type = 'treasure';
      else if (r === 7) type = i === 0 ? 'rest' : 'elite';
      else type = rng.weighted(kinds, (k) => ({fight:44,event:14,shop:11,rest:11,treasure:6,elite:14}[k]));
      return { id:`r${r}n${i}`, row:r, col, type, next:[] };
    });
    rows.push(row);
  }
  rows.push([{ id:'r8n0', row:8, col:2, type:'boss', next:[] }]);
  for (let r = 0; r < rows.length - 1; r++) {
    for (const node of rows[r]) {
      const nextRow = rows[r + 1];
      const sorted = nextRow.slice().sort((a,b)=>Math.abs(a.col-node.col)-Math.abs(b.col-node.col));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // guarantee every next-row node is reachable
    for (const target of rows[r + 1]) {
      if (!rows[r].some((n) => n.next.includes(target.id))) {
        const nearest = rows[r].slice().sort((a,b)=>Math.abs(a.col-target.col)-Math.abs(b.col-target.col))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return rows;
}
export const nodeById = (run, id) => run.map.flat().find((n) => n.id === id);
export const reachable = (run) => nodeById(run, run.pos).next.map((id) => nodeById(run, id));

function mkEnemy(rng, def, scale = 1) {
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * scale);
  return { defId: def.id, name: def.name, kind: def.kind, hp, maxHp: hp, block: 0,
    vuln: 0, weak: 0, ink: 0, str: 0, moveIdx: rng.int(0, def.moves.length - 1),
    intent: null, flash: 0, wobble: rng.range(0, 6.28), phase: 0 };
}
export function rollIntent(run, e) {
  const def = e.defId === BOSS.id ? BOSS : [...ENEMIES, ...ELITES].find((d) => d.id === e.defId);
  e.intent = def.moves[e.moveIdx % def.moves.length];
  e.moveIdx++;
  if (e.defId === BOSS.id && e.hp < e.maxHp * 0.5 && e.phase === 0) {
    e.phase = 1; e.str += 2; floater(run, 0.38, 0.3, 'THE SEAL CRACKS! +2 STR', '#ffcf6e', true);
  }
}
export function startCombat(run, nodeType) {
  const rng = run.rng, floorScale = 1 + run.floor * 0.045;
  let foes;
  if (nodeType === 'boss') foes = [mkEnemy(rng, BOSS)];
  else if (nodeType === 'elite') foes = [mkEnemy(rng, rng.pick(ELITES), floorScale)];
  else {
    const n = run.floor <= 2 ? rng.int(1, 2) : rng.int(2, 3);
    foes = Array.from({ length: n }, () => mkEnemy(rng, rng.pick(ENEMIES), floorScale));
  }
  const c = {
    foes, nodeType, turn: 0, energy: 3, maxEnergy: 3, block: 0, str: 0, vuln: 0, weak: 0,
    drawPile: rng.shuffle(run.deck.map((d) => ({ ...d }))), hand: [], discard: [], exhaust: [],
    ribbon: Array.from({ length: 8 }, () => rng.int(0, 3)), chain: 0, chainBrokenFlash: 0,
    powers: {}, playedThisTurn: 0, freeNext: false, inkBonusUsed: false,
    floaters: [], particles: [], selected: -1, over: false, won: false, shake: 0, banner: '',
  };
  run.combat = c;
  if (run.relics.includes('brassbell')) c.block += 6;
  if (run.relics.includes('pigeonfeed')) c.str += 1;
  for (const e of foes) rollIntent(run, e);
  startTurn(run, true);
  run.screen = 'combat';
  return c;
}
export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = run.rng.shuffle(c.discard); c.discard = [];
    }
    c.hand.push(c.drawPile.pop());
  }
}
export function startTurn(run, first = false) {
  const c = run.combat;
  c.turn++; c.playedThisTurn = 0;
  c.energy = c.maxEnergy + (c.powers.grandroute ? 1 : 0) + (first && run.relics.includes('nightlamp') ? 1 : 0);
  if (!first) c.block = 0;
  if (c.powers.sorting) c.block += 4;
  drawCards(run, 5 + (first && run.relics.includes('sparekey') ? 1 : 0));
}
export function chainBonus(run) {
  const c = run.combat;
  let b = c.chain + (run.relics.includes('waxring') && c.chain > 0 ? 1 : 0);
  if (c.powers.express) b *= 2;
  return b;
}
function floater(run, x, y, text, color = '#ffe9b8', big = false) {
  // Stagger simultaneous floaters into three slots so multi-hit damage numbers and
  // the chain banner never land on top of each other in the same spot.
  const slot = run.combat.floaters.filter((f) => f.t < 0.9).length % 3;
  run.combat.floaters.push({ x: x + (slot - 1) * 0.03, y: y + slot * 0.05, text, color, t: 0, big });
}
export function damageEnemy(run, e, amount, x = 0.72) {
  const c = run.combat;
  let dmg = Math.max(0, Math.round(amount));
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked;
  e.hp -= dmg; e.flash = 1;
  // Over the foe's body, well below its intent plate (and the boss's stamp).
  floater(run, x + run.rng.range(-0.03, 0.03), 0.4, blocked && !dmg ? `BLOCKED` : `-${dmg}`, dmg ? '#ffd166' : '#bcd8ff', dmg >= 14);
  for (let i = 0; i < 10; i++) c.particles.push({ x, y: 0.42, vx: run.rng.range(-0.14, 0.14), vy: run.rng.range(-0.22, -0.02), t: 0, life: run.rng.range(0.4, 0.9), color: '#f4e3bb', size: run.rng.range(2, 5) });
  return dmg;
}
export function damagePlayer(run, amount) {
  const c = run.combat;
  let dmg = Math.max(0, Math.round(amount));
  if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked; dmg -= blocked;
  run.hp -= dmg; c.shake = Math.min(1, 0.3 + dmg * 0.05);
  floater(run, 0.2, 0.36, dmg ? `-${dmg} HP` : 'BLOCKED', dmg ? '#ff8a7a' : '#bcd8ff', dmg >= 12);
  if (run.hp <= 0) { run.hp = 0; c.over = true; c.won = false; run.screen = 'gameover'; }
  return dmg;
}
// Play hand[index] at foe targetIdx (ignored for self/all). Returns {ok, reason, matched}.
export function playCard(run, index, targetIdx = 0) {
  const c = run.combat;
  const inst = c.hand[index]; if (!inst) return { ok: false, reason: 'no card' };
  const card = cardView(inst);
  if (card.type === 'curse' && card.id === 'undeliverable') return { ok: false, reason: 'Undeliverable!' };
  const cost = c.freeNext ? 0 : card.cost;
  if (cost > c.energy) return { ok: false, reason: 'Not enough energy' };
  c.energy -= cost; c.freeNext = false;
  c.hand.splice(index, 1); c.playedThisTurn++;
  // --- Route Chain: the signature mechanic ---
  const wild = card.special === 'wild';
  const matched = card.seal >= 0 && (wild || card.seal === c.ribbon[0]);
  if (card.seal >= 0) {
    if (matched) {
      c.chain++; run.chainBest = Math.max(run.chainBest, c.chain);
      c.ribbon.shift(); c.ribbon.push(run.rng.int(0, 3));
      // Below the ribbon (ends y≈138) and intent plates (y 150–182), in clear space.
      floater(run, 0.5, 0.3, `ON ROUTE! CHAIN x${c.chain}`, '#ffcf6e', c.chain >= 3);
    } else if (!c.powers.grandroute) {
      if (c.chain > 0) floater(run, 0.5, 0.3, 'ROUTE BROKEN!', '#ff8a7a', true);
      c.chain = run.relics.includes('ribbonspool') ? Math.floor(c.chain / 2) : 0;
      c.chainBrokenFlash = 1;
    }
  }
  const bonus = matched ? chainBonus(run) : 0;
  const alive = c.foes.filter((e) => e.hp > 0);
  const target = c.foes[targetIdx]?.hp > 0 ? c.foes[targetIdx] : alive[0];
  // Floater x positions mirror render.js enemyX columns, as fractions of 1280.
  const foeFrac = (i) => (c.foes.length === 1 ? 900 : c.foes.length === 2 ? 750 + i * 270 : 615 + i * 205) / 1280;
  const tx = target ? foeFrac(c.foes.indexOf(target)) : 0.72;
  if (card.dmg) {
    let base = card.dmg + c.str + bonus;
    if (card.special === 'return') base += c.chain * 4;
    if (card.special === 'stampede') base += (c.playedThisTurn - 1) * 2;
    if (c.weak > 0) base = Math.floor(base * 0.75);
    const hits = card.hits || 1;
    const targets = card.target === 'all' ? alive : (target ? [target] : []);
    for (const t of targets) for (let h = 0; h < hits; h++) if (t.hp > 0) damageEnemy(run, t, base, foeFrac(c.foes.indexOf(t)));
  }
  if (card.block) { c.block += card.block + bonus; floater(run, 0.2, 0.3, `+${card.block + bonus} BLOCK`, '#bcd8ff'); }
  if (target && card.vuln) target.vuln += card.vuln;
  if (target && card.weak) target.weak += card.weak;
  if (target && card.ink) {
    let ink = card.ink;
    if (run.relics.includes('inkwell') && !c.inkBonusUsed) { ink += 3; c.inkBonusUsed = true; }
    target.ink += ink; floater(run, tx, 0.44, `INK LEAK ${target.ink}`, '#c39bff');
  }
  if (card.str && card.special !== 'key') c.str += card.str;
  if (card.heal) { run.hp = Math.min(run.maxHp, run.hp + card.heal); floater(run, 0.2, 0.3, `+${card.heal} HP`, '#9be15d'); }
  if (card.energy) c.energy += card.energy;
  if (card.draw) drawCards(run, card.draw);
  if (card.id === 'postagedue') damagePlayer(run, 2);
  switch (card.special) {
    case 'reroute': c.ribbon = run.rng.shuffle(c.ribbon); floater(run, 0.5, 0.3, 'REROUTED!', '#8be9e2'); break;
    case 'express': c.powers.express = true; break;
    case 'sorting': c.powers.sorting = true; break;
    case 'grandroute': c.powers.grandroute = true; break;
    case 'key': c.str += card.str || 2; break;
    case 'quiet': c.freeNext = true; break;
    case 'copy': if (c.hand.length) { const src = run.rng.pick(c.hand); c.hand.push({ uid: uid++, id: src.id, up: src.up }); } break;
  }
  if (card.type === 'power') { /* powers stay in play, not discarded */ }
  else if (card.exhaust) {
    c.exhaust.push(inst);
    if (run.relics.includes('returnlabel') && alive.length) damageEnemy(run, run.rng.pick(alive.filter(e=>e.hp>0)), 4);
  } else c.discard.push(inst);
  checkCombatEnd(run);
  return { ok: true, matched, card };
}
export function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over) return false;
  if (c.foes.every((e) => e.hp <= 0)) {
    c.over = true; c.won = true; run.kills += c.foes.length;
    if (run.relics.includes('teapot')) run.hp = Math.min(run.maxHp, run.hp + 4);
    const goldBase = c.nodeType === 'boss' ? 0 : c.nodeType === 'elite' ? run.rng.int(45, 65) : run.rng.int(18, 32);
    const gold = Math.round(goldBase * (run.relics.includes('goldscale') ? 1.25 : 1));
    run.gold += gold;
    if (c.nodeType === 'boss') { run.screen = 'victory'; return true; }
    const choices = rewardChoices(run, run.relics.includes('stampalbum') ? 4 : 3, c.nodeType === 'elite');
    run.reward = { choices, gold, relic: c.nodeType === 'elite' ? grantRelic(run) : null };
    run.screen = 'reward';
    return true;
  }
  return false;
}
export function rewardChoices(run, n = 3, elite = false) {
  const pool = CARDS.filter((c) => ['common','uncommon','rare'].includes(c.rarity));
  const out = [];
  while (out.length < n) {
    const card = run.rng.weighted(pool, (c) => elite ? ({common:30,uncommon:45,rare:25}[c.rarity]) : ({common:58,uncommon:32,rare:10}[c.rarity]));
    if (!out.includes(card.id)) out.push(card.id);
  }
  return out;
}
export function grantRelic(run) {
  const pool = RELICS.filter((r) => !run.relics.includes(r.id));
  if (!pool.length) { run.gold += 50; return null; }
  const relic = run.rng.pick(pool);
  run.relics.push(relic.id);
  if (relic.id === 'postcard') { run.maxHp += 12; run.hp += 12; }
  return relic;
}
export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  c.discard.push(...c.hand); c.hand = [];
  // Ink Leak ticks at the start of the enemy phase.
  for (const e of c.foes) {
    if (e.hp > 0 && e.ink > 0) { e.hp -= e.ink; e.flash = 1; floater(run, (c.foes.length===1?900:c.foes.length===2?750+c.foes.indexOf(e)*270:615+c.foes.indexOf(e)*205)/1280, 0.4, `INK -${e.ink}`, '#c39bff'); e.ink = Math.max(0, e.ink - 1); }
  }
  if (checkCombatEnd(run)) return;
  for (const e of c.foes) {
    if (e.hp <= 0) continue;
    e.block = 0;
    const m = e.intent;
    const atk = (n) => Math.max(0, Math.floor((n + e.str) * (e.weak > 0 ? 0.75 : 1)));
    if (m.kind === 'attack') damagePlayer(run, atk(m.n));
    else if (m.kind === 'multi') for (let h = 0; h < (m.hits || 2); h++) damagePlayer(run, atk(m.n));
    else if (m.kind === 'block') e.block += m.n;
    else if (m.kind === 'buff') e.str += m.n;
    else if (m.kind === 'debuff') { if (m.label === 'Weak') c.weak += m.n; else c.vuln += m.n; }
    else if (m.kind === 'ink') { c.weak += 1; damagePlayer(run, 3); }
    else if (m.kind === 'curse') { for (let i = 0; i < m.n; i++) c.discard.push(mkCard(run.rng.chance(0.6) ? 'undeliverable' : 'postagedue')); floater(run, 0.5, 0.3, 'CURSE DELIVERED!', '#c39bff', true); }
    if (run.hp <= 0) return;
    if (e.vuln > 0) e.vuln--;
    if (e.weak > 0) e.weak--;
    rollIntent(run, e);
  }
  if (c.vuln > 0) c.vuln--;
  if (c.weak > 0) c.weak--;
  startTurn(run);
}
export function makeShop(run) {
  const cards = rewardChoices(run, 4).map((id) => ({ id, price: {common:45,uncommon:70,rare:130}[cardById(id).rarity] + run.rng.int(-6, 10), sold:false }));
  const relicPool = RELICS.filter((r) => !run.relics.includes(r.id));
  run.shop = { cards, relic: relicPool.length ? { id: run.rng.pick(relicPool).id, price: 150, sold:false } : null, removePrice: 75, removed: false };
  run.screen = 'shop';
}
export function pickEvent(run) { run.event = run.rng.pick(EVENTS); run.screen = 'event'; }
export function applyEvent(run, fx) {
  switch (fx) {
    case 'fountain': run.maxHp += 8; run.hp += 8; run.deck.push(mkCard('undeliverable')); run.message = 'The ink knows your name now. +8 Max HP, and an Undeliverable joins your deck.'; break;
    case 'bottle': run.deck.push(mkCard('inkpot', true)); run.message = 'You bottle the midnight ink. Gained Spilled Inkpot+.'; break;
    case 'helpclerk': run.hp = Math.max(1, run.hp - 6); { const r = grantRelic(run); run.message = `She finally rests. -6 HP${r ? `, gained ${r.name}` : ''}.`; } break;
    case 'stamps': run.gold += 60; run.message = 'Her spare stamps fetch 60 gold at the counter.'; break;
    case 'train': run.hp = Math.min(run.maxHp, run.hp + 10); run.message = 'The coat-conductor punches your ticket. Heal 10.'; break;
    case 'baggage': { const id = run.rng.pick(rewardChoices(run, 3)); run.deck.push(mkCard(id, true)); run.message = `In the baggage car: ${cardById(id).name}+.`; } break;
    default: run.message = 'You walk on into the quiet night.';
  }
  run.screen = 'map';
}
export function enterNode(run, node) {
  run.pos = node.id; run.floor = node.row; run.visited.add(node.id);
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') startCombat(run, node.type);
  else if (node.type === 'shop') makeShop(run);
  else if (node.type === 'event') pickEvent(run);
  else if (node.type === 'treasure') { const r = grantRelic(run); run.reward = { choices: [], gold: 0, relic: r, treasure: true }; run.screen = 'reward'; }
  else if (node.type === 'rest') run.screen = 'rest';
  else run.screen = 'map';
}
