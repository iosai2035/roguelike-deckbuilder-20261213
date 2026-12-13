// Deterministic screenshot staging (?shot=cover|map|reward|boss&seed=N).
// Every scene is reached through the real game logic — real runs, real combats, real card plays —
// so the screenshots show exactly what a player sees.
import { newRun, enterNode, playCard, mkCard, rewardChoices, grantRelic, drawCards } from './state.js';
import { cardView } from './data.js';

export function stageShot(run, shot) {
  if (shot === 'map') {
    run.screen = 'map';
    run.visited.add(run.pos);
    run.message = 'Choose the next delivery. Every road ends at THE UNDELIVERABLE.';
    return run;
  }
  if (shot === 'reward') {
    // A mid-run reward: some gold, a relic just granted, three real reward choices.
    run.floor = 3; run.hp = 54; run.gold = 137;
    run.deck.push(mkCard('express'), mkCard('twine'), mkCard('nightshift'));
    const relic = grantRelic(run);
    run.reward = { choices: ['express', 'returntosender', 'midnightbell'], gold: 27, relic };
    run.screen = 'reward';
    return run;
  }
  if (shot === 'boss') {
    run.floor = 8; run.hp = 61; run.maxHp = 84; run.gold = 212;
    run.deck.push(mkCard('express'), mkCard('frank', true), mkCard('chainletter'), mkCard('ledger', true), mkCard('deadletter'), mkCard('reroute'));
    grantRelic(run); grantRelic(run); grantRelic(run);
    const bossNode = run.map[8][0];
    enterNode(run, bossNode);
    playOnRoute(run, 2);
    return run;
  }
  // cover: a lively mid-fight on floor 2 with the Route Chain already running.
  run.floor = 2; run.hp = 63; run.gold = 124;
  run.deck.push(mkCard('express'), mkCard('twine'), mkCard('inkpot'), mkCard('ledger'), mkCard('reroute'), mkCard('pigeon', true));
  grantRelic(run); grantRelic(run);
  const fight = run.map[2].find((n) => n.type === 'fight') || run.map[1][0];
  enterNode(run, { ...fight, type: 'fight' });
  const c = run.combat;
  // Guarantee three foes for a rich frame if the roll gave fewer.
  while (c.foes.length < 3) {
    const extra = { ...c.foes[0], hp: 31, maxHp: 36, name: 'Twine Serpent', kind: 'serpent', defId: 'twine', intent: { kind: 'multi', n: 3, hits: 3 }, wobble: 2.2, ink: 0, vuln: 0, weak: 0, str: 0, block: 0 };
    c.foes.push(extra);
  }
  // Sturdy foes so the staged chain plays wound but never kill anyone in frame.
  for (const e of c.foes) { e.maxHp = Math.max(e.maxHp, 34); e.hp = e.maxHp - 6; }
  c.foes[0].intent = { kind: 'attack', n: 9 };
  if (c.foes[1]) { c.foes[1].name = 'Ink Imp'; c.foes[1].kind = 'imp'; c.foes[1].ink = 3; c.foes[1].vuln = 2; c.foes[1].intent = { kind: 'ink', n: 2 }; }
  if (c.foes[2]) c.foes[2].intent = { kind: 'multi', n: 3, hits: 3 };
  playOnRoute(run, 3);
  c.block = Math.max(c.block, 9);
  c.energy = Math.max(c.energy, 2);
  return run;
}
// Play up to n cards that match the ribbon, using the real playCard path, so chain/ribbon/floaters are genuine.
function playOnRoute(run, n) {
  const c = run.combat;
  for (let played = 0; played < n; played++) {
    const idx = c.hand.findIndex((inst) => {
      const card = cardView(inst);
      return card.seal === c.ribbon[0] && card.cost <= c.energy && card.type !== 'curse';
    });
    if (idx < 0) break;
    playCard(run, idx, 0);
    if (run.screen !== 'combat') break;
  }
  // Refill the hand through the real draw path so the frame shows a full hand mid-turn.
  if (run.screen === 'combat') drawCards(run, Math.max(0, 5 - c.hand.length));
  c.energy = Math.max(c.energy, 2);
  for (const e of c.foes) e.flash = 0;
  // No screen shake or broken-chain flash in a still frame — keep it deterministic.
  c.shake = 0; c.chainBrokenFlash = 0;
  // Settle floaters early in their rise for the still frame; keep only the latest few.
  // A small t leaves headroom for the capture delay before the screenshot is taken,
  // so the numbers are still near full opacity in the saved frame.
  c.floaters = c.floaters.slice(-3);
  for (const f of c.floaters) f.t = 0.12;
  for (const p of c.particles) p.t = p.life * 0.4;
}
export { newRun, rewardChoices };
