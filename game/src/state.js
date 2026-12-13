// Emberdeck run engine: map generation, combat resolution, rewards, shops,
// events and rests. Pure state transitions — render.js only draws what is here,
// and every random draw comes from the seeded rng so a seed replays a run.
import { CARDS, DRAFT_POOL, STARTER_DECK, cardValues } from './cards.js';
import { EVENTS, FOES, POTIONS, RELICS, encounterFor } from './foes.js';

export function makeRng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const NODE_ICONS = { battle: '⚔', elite: '☠', rest: '🔥', shop: '🛒', event: '❓', treasure: '🎁', boss: '👑', start: '🏮' };
export { NODE_ICONS };
export const NODE_NAMES = { battle: 'Battle', elite: 'Elite', rest: 'Campfire', shop: 'Wax Merchant', event: 'Unknown', treasure: 'Treasure', boss: 'THE HOLLOW WARDEN', start: 'The Descent' };

/** Branching 15-floor map: rows of rooms, edges to the row above, boss on top. */
export function generateMap(rng) {
  const rows = [];
  for (let floor = 1; floor <= 15; floor++) {
    if (floor === 15) { rows.push([{ id: 'f15n0', floor, col: 1.5, type: 'boss', next: [] }]); continue; }
    const count = floor === 1 ? 3 : 2 + Math.floor(rng() * 3); // 2-4 rooms
    const cols = [0, 1, 2, 3].sort(() => rng() - 0.5).slice(0, count).sort((x, y) => x - y);
    const row = cols.map((col, i) => {
      let type = 'battle';
      const roll = rng();
      if (floor === 8) type = 'treasure';
      else if (floor === 14) type = 'rest';
      else if (floor >= 6 && roll < 0.16) type = 'elite';
      else if (floor >= 3 && roll < 0.30) type = 'event';
      else if (floor >= 4 && roll < 0.40) type = 'shop';
      else if (floor >= 5 && roll < 0.52) type = 'rest';
      if (floor <= 2) type = 'battle';
      return { id: `f${floor}n${i}`, floor, col, type, next: [] };
    });
    rows.push(row);
  }
  for (let f = 0; f < 14; f++) {
    for (const node of rows[f]) {
      const above = [...rows[f + 1]].sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node.next = [above[0].id];
      if (above[1] && rng() < 0.55) node.next.push(above[1].id);
    }
    // every room above must be reachable from somewhere below
    for (const up of rows[f + 1]) {
      if (!rows[f].some(n => n.next.includes(up.id))) {
        const near = [...rows[f]].sort((a, b) => Math.abs(a.col - up.col) - Math.abs(b.col - up.col))[0];
        near.next.push(up.id);
      }
    }
  }
  return rows;
}

let uid = 1;
export const inst = (id, up = false) => ({ uid: uid++, id, up });

export function newRun(seed) {
  const rng = makeRng(seed);
  const run = {
    seed, rng, screen: 'title', floor: 0, gold: 99,
    hp: 80, maxHp: 80, deck: STARTER_DECK.map(id => inst(id)),
    relics: ['brass_key'], potions: ['fire_flask'], potionSlots: 2,
    map: generateMap(rng), atNode: null, visited: [], combat: null,
    reward: null, shop: null, event: null, message: '', log: [],
    stats: { damage: 0, cards: 0, kills: 0, goldEarned: 0, turns: 0 },
    blessing: null, secondWindUsed: false,
  };
  return run;
}

export function applyBlessing(run, kind) {
  run.blessing = kind;
  if (kind === 'gold') { run.gold += 120; run.message = 'The Hollow pays its toll: +120 gold.'; }
  if (kind === 'card') { const c = draftChoices(run, 1)[0]; run.deck.push(c); run.message = `A card finds you: ${CARDS[c.id].name} added to your deck.`; }
  if (kind === 'relic') { const r = gainRandomRelic(run); run.message = r ? `A relic warms your pocket: ${RELICS[r].name}.` : 'Nothing but dust.'; }
  if (kind === 'hearty') { run.maxHp += 14; run.hp += 14; run.message = 'A hearty supper: +14 Max HP.'; }
  run.screen = 'map';
}

export function draftChoices(run, n = 3) {
  const out = [], seen = new Set();
  while (out.length < n) {
    const roll = run.rng();
    const rarity = roll < 0.58 ? 'common' : roll < 0.88 ? 'uncommon' : 'rare';
    const pool = DRAFT_POOL.filter(id => CARDS[id].rarity === rarity && !seen.has(id));
    if (!pool.length) continue;
    const id = pool[Math.floor(run.rng() * pool.length)];
    seen.add(id); out.push(inst(id));
  }
  return out;
}

export function gainRandomRelic(run) {
  const pool = Object.keys(RELICS).filter(id => !run.relics.includes(id));
  if (!pool.length) return null;
  const id = pool[Math.floor(run.rng() * pool.length)];
  gainRelic(run, id);
  return id;
}

export function gainRelic(run, id) {
  run.relics.push(id);
  if (id === 'tall_candle') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
  if (id === 'deep_pockets') { run.potionSlots += 1; gainRandomPotion(run); }
}

export function gainRandomPotion(run) {
  if (run.potions.length >= run.potionSlots) return null;
  const ids = Object.keys(POTIONS);
  const id = ids[Math.floor(run.rng() * ids.length)];
  run.potions.push(id);
  return id;
}

const shuffle = (run, arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(run.rng() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
const blankStatus = () => ({ might: 0, grace: 0, cracked: 0, dimmed: 0, kindled: 0, briar: 0, kindleAura: 0 });

// ---------------- combat ----------------
export function startCombat(run, kind) {
  const foeIds = encounterFor(run.floor, kind, run.rng);
  const enemies = foeIds.map(id => {
    const def = FOES[id];
    const hp = def.hp[0] + Math.floor(run.rng() * (def.hp[1] - def.hp[0] + 1));
    return { id, def, hp, maxHp: hp, block: 0, status: blankStatus(), moveIdx: Math.floor(run.rng() * def.moves.length), flash: 0, dead: false };
  });
  run.combat = {
    kind, enemies, turn: 1, energy: 3, maxEnergy: 3, energyNext: 0,
    drawPile: shuffle(run, run.deck.map(c => ({ ...c }))), hand: [], discard: [], exhaust: [],
    playerBlock: run.relics.includes('brass_key') ? 6 : 0,
    status: blankStatus(), selected: null, floaters: [], firstAttackDone: false,
    over: false, won: false,
  };
  if (run.relics.includes('lucky_match')) run.combat.energy += 1;
  drawCards(run, 5 + (run.relics.includes('moth_amulet') ? 1 : 0));
  run.screen = 'combat';
  run.log = [`Floor ${run.floor}: ${enemies.map(e => e.def.name).join(' + ')} blocks the way!`];
  return run.combat;
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = shuffle(run, c.discard); c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
    else c.discard.push(c.drawPile.pop());
  }
}

function floater(run, side, idx, text, cls) {
  run.combat.floaters.push({ id: uid++, side, idx, text, cls, x: (run.rng() * 36 - 18) | 0 });
}

/** Damage through block, with Cracked/Dimmed/Might folded in. Returns HP lost. */
export function dealDamage(run, target, base, opts = {}) {
  const c = run.combat;
  let dmg = base + (opts.fromPlayer ? c.status.might : 0) + (opts.bonus || 0);
  if (opts.fromPlayer && run.relics.includes('iron_wick') && !c.firstAttackDone) { dmg += 4; c.firstAttackDone = true; }
  if (opts.attackerStatus?.dimmed > 0) dmg = Math.floor(dmg * 0.75);
  if (target.status.cracked > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(target.block ?? 0, dmg);
  if (target === 'player') { /* handled by caller */ }
  return { dmg, blocked, hpLoss: dmg - blocked };
}

function hurtEnemy(run, enemy, base, opts = {}) {
  const { dmg, blocked, hpLoss } = dealDamage(run, enemy, base, opts);
  enemy.block -= blocked; enemy.hp -= hpLoss; enemy.flash = Date.now();
  const idx = run.combat.enemies.indexOf(enemy);
  floater(run, 'enemy', idx, hpLoss > 0 ? `-${hpLoss}` : 'Blocked', hpLoss > 0 ? 'dmg' : 'blk');
  run.stats.damage += hpLoss;
  if (enemy.hp <= 0 && !enemy.dead) { enemy.dead = true; enemy.hp = 0; run.stats.kills++; floater(run, 'enemy', idx, 'SLAIN', 'kill'); }
  return hpLoss;
}

function hurtPlayer(run, base, attacker) {
  const c = run.combat;
  const fake = { block: c.playerBlock, status: c.status };
  const { blocked, hpLoss } = dealDamage(run, fake, base, { attackerStatus: attacker?.status });
  c.playerBlock -= blocked;
  floater(run, 'player', 0, hpLoss > 0 ? `-${hpLoss}` : 'Blocked', hpLoss > 0 ? 'pdmg' : 'blk');
  loseHp(run, hpLoss);
  if (attacker && c.status.briar > 0 && !attacker.dead) hurtEnemy(run, attacker, c.status.briar, {});
  return hpLoss;
}

export function loseHp(run, n) {
  if (n <= 0) return;
  run.hp -= n;
  if (run.hp <= 0 && run.relics.includes('second_wind') && !run.secondWindUsed) {
    run.secondWindUsed = true; run.hp = 10;
    run.log.unshift('Second Wind! You refuse to go dark — back at 10 HP.');
  }
}

const alive = (run) => run.combat.enemies.filter(e => !e.dead);

export function canPlay(run, card) {
  const c = run.combat;
  const { def, cost } = cardValues(card);
  return !c.over && !def.unplayable && cost <= c.energy;
}

/** Play a hand card; targeted cards need a living enemy index. Returns ok. */
export function playCard(run, handIdx, targetIdx = null) {
  const c = run.combat;
  const card = c.hand[handIdx];
  if (!card || !canPlay(run, card)) return false;
  const { def, fx, cost } = cardValues(card);
  if (def.target === 'enemy' && (targetIdx === null || c.enemies[targetIdx]?.dead)) return false;
  c.energy -= cost;
  c.hand.splice(handIdx, 1);
  run.stats.cards++;
  const targets = def.target === 'all' ? alive(run)
    : def.target === 'enemy' ? [c.enemies[targetIdx]]
    : def.target === 'random' ? null : [];
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      const pool = def.target === 'random' ? alive(run) : targets.filter(e => !e.dead);
      if (!pool.length) break;
      const t = def.target === 'random' ? pool[Math.floor(run.rng() * pool.length)] : pool;
      (Array.isArray(t) ? t : [t]).forEach(e => hurtEnemy(run, e, fx.dmg, { fromPlayer: true }));
    }
  }
  const applyTo = def.target === 'self' ? [] : (targets || alive(run));
  if (fx.kindle) applyTo.filter(e => !e.dead).forEach(e => { e.status.kindled += fx.kindle; floater(run, 'enemy', c.enemies.indexOf(e), `🔥${fx.kindle}`, 'kindle'); });
  if (fx.cracked) applyTo.forEach(e => e.status.cracked += fx.cracked);
  if (fx.dim) applyTo.forEach(e => e.status.dimmed += fx.dim);
  if (fx.block) { const b = fx.block + c.status.grace; c.playerBlock += b; floater(run, 'player', 0, `+${b} 🛡`, 'blk'); }
  if (fx.might) c.status.might += fx.might;
  if (fx.grace) c.status.grace += fx.grace;
  if (fx.briar) c.status.briar += fx.briar;
  if (fx.kindleAura) c.status.kindleAura += fx.kindleAura;
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); floater(run, 'player', 0, `+${fx.heal} HP`, 'heal'); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.energyNext) c.energyNext += fx.energyNext;
  if (fx.selfDmg) loseHp(run, fx.selfDmg);
  if (fx.draw) drawCards(run, fx.draw);
  (def.exhaust || def.type === 'Power' ? c.exhaust : c.discard).push(card);
  run.log.unshift(`You play ${def.name}${card.up ? '+' : ''}.`);
  checkCombatEnd(run);
  return true;
}

export function usePotion(run, idx) {
  const c = run.combat;
  const id = run.potions[idx];
  if (!id || !c || c.over) return false;
  run.potions.splice(idx, 1);
  if (id === 'fire_flask') { const pool = alive(run); if (pool.length) hurtEnemy(run, pool[Math.floor(run.rng() * pool.length)], 14, {}); }
  if (id === 'wax_tonic') c.playerBlock += 12;
  if (id === 'bright_draught') { c.energy += 2; drawCards(run, 2); }
  if (id === 'mending_salve') run.hp = Math.min(run.maxHp, run.hp + 10);
  if (id === 'oil_bomb') alive(run).forEach(e => e.status.kindled += 6);
  if (id === 'giant_brew') c.status.might += 2;
  run.log.unshift(`You use ${POTIONS[id].name}.`);
  checkCombatEnd(run);
  return true;
}

/** The intent badge data for an enemy's next move, damage already adjusted. */
export function intentOf(run, enemy) {
  const move = enemy.def.moves[enemy.moveIdx % enemy.def.moves.length];
  let val = move.val + (move.kind === 'attack' ? enemy.status.might : 0);
  if (move.kind === 'attack' && enemy.status.dimmed > 0) val = Math.floor(val * 0.75);
  return { ...move, val };
}

/** End turn: foes burn, act on their intents, then a fresh hand is drawn. */
export function endTurn(run) {
  const c = run.combat;
  if (c.over) return;
  run.stats.turns++;
  c.discard.push(...c.hand); c.hand = [];
  c.selected = null;
  for (const enemy of alive(run)) {
    if (enemy.status.kindled > 0) {
      const burn = enemy.status.kindled + (run.relics.includes('ember_heart') ? 1 : 0);
      enemy.status.kindled = Math.max(0, enemy.status.kindled - 1);
      enemy.hp -= burn; enemy.flash = Date.now();
      floater(run, 'enemy', c.enemies.indexOf(enemy), `🔥-${burn}`, 'kindle');
      run.stats.damage += burn;
      if (enemy.hp <= 0) { enemy.dead = true; enemy.hp = 0; run.stats.kills++; }
    }
  }
  if (checkCombatEnd(run)) return;
  for (const enemy of alive(run)) {
    const move = intentOf(run, enemy);
    enemy.block = 0;
    if (move.kind === 'attack') for (let h = 0; h < (move.hits || 1); h++) { hurtPlayer(run, enemy.def.moves[enemy.moveIdx % enemy.def.moves.length].val + enemy.status.might, enemy); if (run.hp <= 0) break; }
    else if (move.kind === 'defend') enemy.block += move.val;
    else if (move.kind === 'buff') enemy.status.might += move.val;
    else if (move.kind === 'debuff') { c.status.cracked += move.val; run.log.unshift(`${enemy.def.name} uses ${move.label}: you are Cracked!`); }
    enemy.moveIdx++;
    if (enemy.status.cracked > 0) enemy.status.cracked--;
    if (enemy.status.dimmed > 0) enemy.status.dimmed--;
    if (run.hp <= 0) break;
  }
  if (c.status.cracked > 0) c.status.cracked--;
  if (checkCombatEnd(run)) return;
  c.turn++;
  c.playerBlock = 0;
  c.energy = c.maxEnergy + c.energyNext; c.energyNext = 0;
  if (c.status.kindleAura > 0) alive(run).forEach(e => e.status.kindled += c.status.kindleAura);
  drawCards(run, 5);
  run.log.unshift(`— Turn ${c.turn} —`);
}

export function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over) return true;
  if (run.hp <= 0) { c.over = true; c.won = false; run.screen = 'dead'; return true; }
  if (alive(run).length === 0) {
    c.over = true; c.won = true;
    if (c.kind === 'boss') { run.screen = 'victory'; return true; }
    const baseGold = c.kind === 'elite' ? 55 : 18 + Math.floor(run.rng() * 18) + run.floor;
    const gold = Math.round(baseGold * (run.relics.includes('coin_purse') ? 1.3 : 1));
    run.gold += gold; run.stats.goldEarned += gold;
    if (run.relics.includes('everfull_flask')) run.hp = Math.min(run.maxHp, run.hp + 4);
    run.reward = {
      gold, cards: draftChoices(run, 3),
      relic: c.kind === 'elite' ? gainRandomRelic(run) : null,
      potion: run.rng() < 0.4 ? gainRandomPotion(run) : null,
      taken: false,
    };
    run.screen = 'reward';
    return true;
  }
  return false;
}

// ---------------- rooms ----------------
export function enterNode(run, node) {
  run.atNode = node.id;
  run.floor = node.floor;
  run.visited.push(node.id);
  run.message = '';
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(run, node.type);
  else if (node.type === 'rest') run.screen = 'rest';
  else if (node.type === 'treasure') {
    const relic = gainRandomRelic(run);
    const gold = 40 + Math.floor(run.rng() * 30);
    run.gold += gold; run.stats.goldEarned += gold;
    run.reward = { gold, cards: [], relic, potion: gainRandomPotion(run), taken: true, treasure: true };
    run.screen = 'reward';
  } else if (node.type === 'shop') { run.shop = makeShop(run); run.screen = 'shop'; }
  else if (node.type === 'event') { run.event = EVENTS[Math.floor(run.rng() * EVENTS.length)]; run.screen = 'event'; }
}

export function makeShop(run) {
  const price = (base) => Math.round(base * (run.relics.includes('haggle_charm') ? 0.75 : 1));
  const cards = draftChoices(run, 4).map(card => ({ card, price: price(CARDS[card.id].rarity === 'rare' ? 150 : CARDS[card.id].rarity === 'uncommon' ? 85 : 50), sold: false }));
  const relicPool = Object.keys(RELICS).filter(id => !run.relics.includes(id));
  const relic = relicPool.length ? relicPool[Math.floor(run.rng() * relicPool.length)] : null;
  const potionIds = Object.keys(POTIONS);
  return { cards, relic, relicPrice: price(160), relicSold: false,
    potion: potionIds[Math.floor(run.rng() * potionIds.length)], potionPrice: price(45), potionSold: false,
    removePrice: price(75), removed: false };
}

export function resolveEvent(run, fx) {
  run.message = 'You move on, lantern high.';
  const randCard = () => run.deck[Math.floor(run.rng() * run.deck.length)];
  if (fx === 'shrine_light') { loseHp(run, 6); const r = gainRandomRelic(run); run.message = r ? `The candles flare as one. You gain ${RELICS[r].name} (−6 HP).` : 'The candles flare, then die.'; }
  if (fx === 'shrine_wax') { run.gold += 60; run.deck.push(inst('damp_wick')); run.message = '+60 gold. A Damp Wick curse joins your deck.'; }
  if (fx === 'moth_trade') { const i = Math.floor(run.rng() * run.deck.length); const gone = run.deck.splice(i, 1)[0]; const up = randCard(); up.up = true; run.message = `The moth eats ${CARDS[gone.id].name} and polishes ${CARDS[up.id].name} to ${CARDS[up.id].name}+.`; }
  if (fx === 'moth_ask') { run.hp = Math.min(run.maxHp, run.hp + 8); run.message = '“He fears a flame that plans.” Heal 8 HP.'; }
  if (fx === 'fountain_drink') { run.hp = Math.min(run.maxHp, run.hp + 18); run.message = 'It tastes like tomorrow. Heal 18 HP.'; }
  if (fx === 'fountain_fill') { const a = gainRandomPotion(run), b = gainRandomPotion(run); run.message = `Flasks filled${a ? `: ${POTIONS[a].name}` : ''}${b ? ` and ${POTIONS[b].name}` : ''}.`; }
  if (fx === 'fountain_coin' && run.gold >= 30) { run.gold -= 30; const up = randCard(); up.up = true; run.message = `The fountain returns ${CARDS[up.id].name}+, shining.`; }
  if (fx === 'forge_up') { const up = randCard(); up.up = true; run.message = `${CARDS[up.id].name} reforged into ${CARDS[up.id].name}+.`; }
  if (fx === 'forge_search') { run.gold += 45; const p = gainRandomPotion(run); run.message = `+45 gold${p ? ` and a ${POTIONS[p].name}` : ''} from the ash.`; }
  if (fx === 'forge_rest') { run.hp = Math.min(run.maxHp, run.hp + 10); run.message = 'Warm coals, deep breath. Heal 10 HP.'; }
  if (fx === 'gamble') {
    if (run.gold < 50) run.message = 'You cannot cover the bet. The gambler shrugs.';
    else if (run.rng() < 0.5) { run.gold += 60; run.message = 'Snake eyes — yours! +110 gold total.'; }
    else { run.gold -= 50; run.message = 'The dice are damp. −50 gold.'; }
  }
  if (run.hp <= 0) { run.screen = 'dead'; return; }
  run.screen = 'map';
}

/** Rooms the player may travel to next from the current position. */
export function reachable(run) {
  if (!run.atNode) return run.map[0];
  const all = run.map.flat();
  const here = all.find(n => n.id === run.atNode);
  return here.next.map(id => all.find(n => n.id === id));
}
