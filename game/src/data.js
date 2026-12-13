// All content tables for The Night Post Office: district seals, cards, mail-creatures, relics, events.
// Card fields are data, interpreted by combat.js logic in state.js: dmg/hits/block/draw/energy/vuln/weak/ink/str/heal.
export const SEALS = [
  { id: 'dune', name: 'DUNE', glyph: '◆', color: '#e9a13b', dark: '#8a5a14' },
  { id: 'reef', name: 'REEF', glyph: '●', color: '#2ec4b6', dark: '#14756c' },
  { id: 'pine', name: 'PINE', glyph: '▲', color: '#8bc34a', dark: '#4c7023' },
  { id: 'brick', name: 'BRICK', glyph: '■', color: '#e4572e', dark: '#8f3315' },
];
export const sealOf = (i) => SEALS[((i % 4) + 4) % 4];

// type: attack | skill | power | curse. target: enemy | all | self | none.
// up: field overrides when upgraded. special: named hook handled in state.js.
export const CARDS = [
  { id:'stamp', name:'Rubber Stamp', type:'attack', rarity:'starter', cost:1, seal:3, dmg:6, art:'stamp', text:'Deal 6.', up:{dmg:9,text:'Deal 9.'} },
  { id:'sort', name:'Sort the Sack', type:'skill', rarity:'starter', cost:1, seal:1, block:5, art:'sack', text:'Gain 5 Block.', up:{block:8,text:'Gain 8 Block.'} },
  { id:'letteropener', name:'Letter Opener', type:'attack', rarity:'starter', cost:1, seal:2, dmg:5, draw:1, art:'knife', text:'Deal 5. Draw 1.', up:{dmg:7,text:'Deal 7. Draw 1.'} },
  { id:'postmark', name:'Postmark', type:'skill', rarity:'starter', cost:0, seal:0, block:3, art:'postmark', text:'Gain 3 Block.', up:{block:5,text:'Gain 5 Block.'} },
  { id:'frank', name:'Franking Slam', type:'attack', rarity:'common', cost:2, seal:3, dmg:14, art:'press', text:'Deal 14.', up:{dmg:19,text:'Deal 19.'} },
  { id:'twine', name:'Twine Lash', type:'attack', rarity:'common', cost:1, seal:2, dmg:4, hits:2, art:'twine', text:'Deal 4 twice.', up:{dmg:6,text:'Deal 6 twice.'} },
  { id:'inkpot', name:'Spilled Inkpot', type:'attack', rarity:'common', cost:1, seal:1, dmg:4, ink:3, art:'ink', text:'Deal 4. Apply 3 Ink Leak.', up:{dmg:6,ink:4,text:'Deal 6. Apply 4 Ink Leak.'} },
  { id:'redink', name:'Red-Ink Note', type:'skill', rarity:'common', cost:1, seal:3, vuln:2, art:'note', text:'Apply 2 Vulnerable.', up:{vuln:3,cost:0,text:'Apply 3 Vulnerable.'} },
  { id:'pigeon', name:'Carrier Pigeon', type:'attack', rarity:'common', cost:1, seal:0, dmg:7, art:'pigeon', text:'Deal 7.', up:{dmg:10,text:'Deal 10.'} },
  { id:'ledger', name:'Ledger Wall', type:'skill', rarity:'common', cost:1, seal:2, block:8, art:'ledger', text:'Gain 8 Block.', up:{block:12,text:'Gain 12 Block.'} },
  { id:'reroute', name:'Reroute', type:'skill', rarity:'common', cost:0, seal:1, draw:1, special:'reroute', art:'route', text:'Shuffle the Route Ribbon. Draw 1.', up:{draw:2,text:'Shuffle the Route Ribbon. Draw 2.'} },
  { id:'overtime', name:'Overtime', type:'skill', rarity:'common', cost:0, seal:0, energy:1, exhaust:true, art:'lamp', text:'Gain 1 Energy. Exhaust.', up:{energy:2,text:'Gain 2 Energy. Exhaust.'} },
  { id:'parceldrop', name:'Parcel Drop', type:'attack', rarity:'common', cost:2, seal:0, dmg:9, target:'all', art:'parcel', text:'Deal 9 to ALL enemies.', up:{dmg:13,text:'Deal 13 to ALL enemies.'} },
  { id:'waxseal', name:'Wax Seal', type:'skill', rarity:'common', cost:1, seal:3, block:6, weak:1, art:'wax', text:'Gain 6 Block. Apply 1 Weak.', up:{block:9,weak:2,text:'Gain 9 Block. Apply 2 Weak.'} },
  { id:'nightshift', name:'Night Shift', type:'skill', rarity:'uncommon', cost:1, seal:1, draw:2, art:'moon', text:'Draw 2 cards.', up:{draw:3,text:'Draw 3 cards.'} },
  { id:'express', name:'Express Lane', type:'power', rarity:'uncommon', cost:1, seal:0, special:'express', art:'express', text:'Route Chain bonus counts DOUBLE.', up:{cost:0,text:'Route Chain bonus counts DOUBLE.'} },
  { id:'returntosender', name:'Return to Sender', type:'attack', rarity:'uncommon', cost:1, seal:3, dmg:10, exhaust:true, special:'return', art:'return', text:'Deal 10, +4 per Chain link. Exhaust.', up:{dmg:14,text:'Deal 14, +4 per Chain link. Exhaust.'} },
  { id:'deadletter', name:'Dead Letter', type:'attack', rarity:'uncommon', cost:2, seal:2, dmg:8, ink:5, art:'letter', text:'Deal 8. Apply 5 Ink Leak.', up:{dmg:11,ink:7,text:'Deal 11. Apply 7 Ink Leak.'} },
  { id:'sortinghat', name:'Sorting Table', type:'power', rarity:'uncommon', cost:2, seal:2, special:'sorting', art:'table', text:'At turn start, gain 4 Block.', up:{cost:1,text:'At turn start, gain 4 Block.'} },
  { id:'heavybag', name:'Heavy Mailbag', type:'attack', rarity:'uncommon', cost:2, seal:1, dmg:16, weak:1, art:'bag', text:'Deal 16. Apply 1 Weak.', up:{dmg:22,text:'Deal 22. Apply 1 Weak.'} },
  { id:'secondpost', name:'Second Post', type:'skill', rarity:'uncommon', cost:1, seal:0, block:5, draw:1, energy:0, art:'bell', text:'Gain 5 Block. Draw 1.', up:{block:8,draw:2,text:'Gain 8 Block. Draw 2.'} },
  { id:'chainletter', name:'Chain Letter', type:'attack', rarity:'uncommon', cost:1, seal:1, dmg:3, hits:3, art:'chain', text:'Deal 3 three times.', up:{dmg:5,text:'Deal 5 three times.'} },
  { id:'teabreak', name:'Tea Break', type:'skill', rarity:'uncommon', cost:1, seal:2, heal:4, exhaust:true, art:'tea', text:'Heal 4 HP. Exhaust.', up:{heal:7,text:'Heal 7 HP. Exhaust.'} },
  { id:'forged', name:'Forged Signature', type:'skill', rarity:'uncommon', cost:0, seal:3, special:'wild', art:'signature', text:'Counts as ANY district seal. Draw 1.', up:{draw:1,block:4,text:'Counts as ANY seal. Gain 4 Block. Draw 1.'} },
  { id:'grandroute', name:'The Grand Route', type:'power', rarity:'rare', cost:2, seal:0, special:'grandroute', art:'map', text:'Chain never breaks. +1 Energy each turn.', up:{cost:1,text:'Chain never breaks. +1 Energy each turn.'} },
  { id:'avalanche', name:'Avalanche of Parcels', type:'attack', rarity:'rare', cost:3, seal:3, dmg:18, target:'all', art:'avalanche', text:'Deal 18 to ALL enemies.', up:{dmg:26,text:'Deal 26 to ALL enemies.'} },
  { id:'postmasterkey', name:'Postmaster’s Key', type:'power', rarity:'rare', cost:1, seal:2, str:2, special:'key', art:'key', text:'Gain 2 Strength.', up:{str:3,text:'Gain 3 Strength.'} },
  { id:'midnightbell', name:'Midnight Bell', type:'skill', rarity:'rare', cost:2, seal:1, block:12, draw:2, art:'bell', text:'Gain 12 Block. Draw 2.', up:{block:18,draw:3,text:'Gain 18 Block. Draw 3.'} },
  { id:'misdelivered', name:'Misdelivered!', type:'attack', rarity:'rare', cost:0, seal:1, dmg:8, exhaust:true, art:'parcel', text:'Deal 8. Exhaust.', up:{dmg:12,text:'Deal 12. Exhaust.'} },
  { id:'carboncopy', name:'Carbon Copy', type:'skill', rarity:'rare', cost:1, seal:2, special:'copy', art:'copy', text:'Add a copy of a random hand card to hand.', up:{cost:0,text:'Add a copy of a random hand card to hand.'} },
  { id:'stampede', name:'Stampede', type:'attack', rarity:'uncommon', cost:1, seal:3, dmg:5, special:'stampede', art:'stamp', text:'Deal 5, +2 per card played this turn.', up:{dmg:8,text:'Deal 8, +2 per card played this turn.'} },
  { id:'quietoffice', name:'Quiet Office', type:'skill', rarity:'common', cost:1, seal:2, block:4, special:'quiet', art:'lamp', text:'Gain 4 Block. Next card costs 0.', up:{block:7,text:'Gain 7 Block. Next card costs 0.'} },
  { id:'wrongaddress', name:'Wrong Address', type:'skill', rarity:'uncommon', cost:1, seal:0, vuln:1, weak:1, draw:1, art:'route', text:'Apply 1 Vulnerable and 1 Weak. Draw 1.', up:{vuln:2,weak:2,text:'Apply 2 Vulnerable and 2 Weak. Draw 1.'} },
  { id:'undeliverable', name:'Undeliverable', type:'curse', rarity:'curse', cost:99, seal:-1, art:'curse', text:'Unplayable. Clogs your hand.', up:{} },
  { id:'postagedue', name:'Postage Due', type:'curse', rarity:'curse', cost:1, seal:-1, exhaust:true, art:'curse', text:'Lose 2 HP. Exhaust.', up:{} },
];
export const cardById = (id) => CARDS.find((c) => c.id === id);
export function cardView(inst) {
  const base = cardById(inst.id);
  return inst.up ? { ...base, ...base.up, up: true } : { ...base, up: false };
}
export const STARTER_DECK = ['stamp','stamp','stamp','stamp','letteropener','sort','sort','sort','postmark','pigeon'];

// moves: {kind: attack|multi|block|buff|debuff|curse|summon|ink, n, hits, label}
export const ENEMIES = [
  { id:'parcel', name:'Runaway Parcel', kind:'parcel', hp:[26,32], moves:[{kind:'attack',n:7},{kind:'attack',n:9},{kind:'block',n:8}] },
  { id:'letter', name:'Screaming Letter', kind:'letter', hp:[20,26], moves:[{kind:'attack',n:6},{kind:'debuff',n:1,label:'Weak'},{kind:'multi',n:3,hits:2}] },
  { id:'stampgolem', name:'Stamp Golem', kind:'stamp', hp:[38,46], moves:[{kind:'attack',n:11},{kind:'block',n:12},{kind:'attack',n:8}] },
  { id:'inkimp', name:'Ink Imp', kind:'imp', hp:[22,28], moves:[{kind:'ink',n:2},{kind:'attack',n:5},{kind:'multi',n:2,hits:3}] },
  { id:'sack', name:'Hungry Mail Sack', kind:'sack', hp:[34,42], moves:[{kind:'attack',n:9},{kind:'curse',n:1},{kind:'block',n:10}] },
  { id:'pigeon', name:'Feral Post Pigeon', kind:'pigeon', hp:[18,24], moves:[{kind:'multi',n:3,hits:2},{kind:'attack',n:8},{kind:'buff',n:2,label:'Strength'}] },
  { id:'scale', name:'Judging Scales', kind:'scale', hp:[40,48], moves:[{kind:'attack',n:12},{kind:'debuff',n:1,label:'Vulnerable'},{kind:'block',n:14}] },
  { id:'kite', name:'Kite of Lost Kites', kind:'kite', hp:[24,30], moves:[{kind:'attack',n:8},{kind:'attack',n:6},{kind:'buff',n:2,label:'Strength'}] },
  { id:'bell', name:'Counter Bell', kind:'bell', hp:[30,36], moves:[{kind:'multi',n:4,hits:2},{kind:'block',n:9},{kind:'attack',n:10}] },
  { id:'twine', name:'Twine Serpent', kind:'serpent', hp:[28,36], moves:[{kind:'ink',n:3},{kind:'multi',n:3,hits:3},{kind:'attack',n:9}] },
  { id:'ledger', name:'Ledger Wraith', kind:'wraith', hp:[32,40], moves:[{kind:'attack',n:10},{kind:'curse',n:1},{kind:'debuff',n:1,label:'Weak'}] },
];
export const ELITES = [
  { id:'franking', name:'The Franking Engine', kind:'engine', hp:[78,86], moves:[{kind:'attack',n:14},{kind:'multi',n:5,hits:3},{kind:'block',n:16},{kind:'buff',n:2,label:'Strength'}] },
  { id:'sortingbeast', name:'Sorting Beast', kind:'beast', hp:[88,96], moves:[{kind:'attack',n:16},{kind:'curse',n:2},{kind:'multi',n:6,hits:2},{kind:'block',n:14}] },
];
export const BOSS = { id:'undeliverable', name:'THE UNDELIVERABLE', kind:'boss', hp:[140,140],
  moves:[{kind:'attack',n:16},{kind:'curse',n:2},{kind:'multi',n:6,hits:3},{kind:'block',n:20},{kind:'buff',n:3,label:'Strength'},{kind:'attack',n:22}] };

export const RELICS = [
  { id:'brassbell', name:'Brass Counter Bell', icon:'B', text:'Start each combat with 6 Block.' },
  { id:'waxring', name:'Wax Signet Ring', icon:'W', text:'Route Chain bonus +1.' },
  { id:'sparekey', name:'Spare Drawer Key', icon:'K', text:'Draw +1 card on turn 1.' },
  { id:'teapot', name:'Night Teapot', icon:'T', text:'Heal 4 HP after each combat.' },
  { id:'goldscale', name:'Golden Scales', icon:'G', text:'Gain 25% more gold.' },
  { id:'ribbonspool', name:'Ribbon Spool', icon:'R', text:'Chain breaks only lose half.' },
  { id:'inkwell', name:'Bottomless Inkwell', icon:'I', text:'First Ink you apply each combat +3.' },
  { id:'pigeonfeed', name:'Pigeon Feed', icon:'P', text:'Start each combat with 1 Strength.' },
  { id:'postcard', name:'Lucky Postcard', icon:'L', text:'+12 Max HP (on pickup).' },
  { id:'stampalbum', name:'Stamp Album', icon:'A', text:'Card rewards offer 4 choices.' },
  { id:'nightlamp', name:'Night Lamp', icon:'N', text:'+1 Energy on turn 1.' },
  { id:'returnlabel', name:'Return Label', icon:'✉', text:'Exhausting a card deals 4 to a random enemy.' },
];
export const relicById = (id) => RELICS.find((r) => r.id === id);

export const EVENTS = [
  { id:'fountain', title:'The Ink Fountain', body:'A fountain in the sorting hall bubbles with midnight ink. A brass plaque reads: “Dip a letter, learn a road.”',
    choices:[{label:'Dip your hand (+8 Max HP, gain Undeliverable)', fx:'fountain'},{label:'Bottle some ink (gain Spilled Inkpot+)', fx:'bottle'},{label:'Walk away', fx:'leave'}] },
  { id:'clerk', title:'The Clerk Who Never Left', body:'An old clerk still sorts letters dated forty years ago. “One more sack, then I rest,” she says, every night.',
    choices:[{label:'Help her sort (lose 6 HP, gain a relic)', fx:'helpclerk'},{label:'Take her spare stamps (+60 gold)', fx:'stamps'},{label:'Bow and leave', fx:'leave'}] },
  { id:'train', title:'The 3 A.M. Mail Train', body:'A train with no driver idles at the platform, steam smelling of paper. Its conductor is a coat with nobody inside.',
    choices:[{label:'Ride one stop (skip ahead, heal 10)', fx:'train'},{label:'Search the baggage car (random card+)', fx:'baggage'},{label:'Stay on the platform', fx:'leave'}] },
];
export const NODE_LABEL = { fight:'Misdelivered Mail', elite:'Elite', rest:'Tea Room', shop:'Stationer’s Shop', event:'Strange Delivery', treasure:'Lost & Found', boss:'THE UNDELIVERABLE', start:'Night Desk' };
