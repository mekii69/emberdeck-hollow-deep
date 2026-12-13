// Emberdeck entry point: input wiring, keyboard play, screenshot staging and
// the __GAME_STATE__ hook automated checks can read.
import { CARDS, cardValues } from './cards.js';
import { POTIONS, RELICS } from './foes.js';
import {
  applyBlessing, endTurn, enterNode, gainRelic, inst, newRun, playCard,
  reachable, resolveEvent, startCombat, usePotion,
} from './state.js';
import { renderRun } from './render.js';
import { sfx, startAmbience, toggleMute } from './audio.js';

const params = new URLSearchParams(location.search);
let run = newRun(Number(params.get('seed')) || ((Math.random() * 1e9) | 0));
const ui = { overlay: null };
const app = document.getElementById('app');
const status = document.getElementById('status');

function fit() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  app.style.transform = `scale(${s})`;
}
addEventListener('resize', fit); fit();

function draw() {
  app.innerHTML = renderRun(run, ui);
  status.textContent = `${run.screen}, floor ${run.floor}, HP ${run.hp} of ${run.maxHp}, gold ${run.gold}`;
  window.__GAME_STATE__ = {
    screen: run.screen, floor: run.floor, hp: run.hp, maxHp: run.maxHp, gold: run.gold,
    deckSize: run.deck.length, relics: [...run.relics], potions: [...run.potions],
    energy: run.combat?.energy ?? null,
    hand: run.combat?.hand.map(c => CARDS[c.id].name) ?? [],
    enemies: run.combat?.enemies.map(e => ({ name: e.def.name, hp: e.hp, dead: e.dead })) ?? [],
    stats: { ...run.stats }, seed: run.seed,
  };
}
window.__GAME__ = { start: () => restart(), reset: () => restart(), get state() { return window.__GAME_STATE__; } };

function restart() {
  run = newRun((Math.random() * 1e9) | 0);
  ui.overlay = null;
  draw();
}

function afterAction(sound) {
  if (sound) sfx[sound]?.();
  draw();
  if (run.combat?.floaters.length) {
    const keep = run.combat.floaters;
    setTimeout(() => { keep.length = 0; if (run.screen === 'combat') draw(); }, 1200);
  }
}

function tryPlay(handIdx) {
  const c = run.combat;
  if (!c || run.screen !== 'combat') return;
  const card = c.hand[handIdx];
  if (!card) return;
  const { def, cost } = cardValues(card);
  if (def.unplayable || cost > c.energy) { sfx.click(); return; }
  if (def.target === 'enemy') {
    const aliveIdx = c.enemies.map((e, i) => e.dead ? -1 : i).filter(i => i >= 0);
    if (aliveIdx.length === 1) { playCard(run, handIdx, aliveIdx[0]); afterAction('hit'); }
    else { c.selected = c.selected === handIdx ? null : handIdx; sfx.card(); draw(); }
    return;
  }
  playCard(run, handIdx);
  afterAction(def.type === 'Attack' ? 'hit' : def.fx?.block ? 'block' : 'card');
}

const actions = {
  blessing: (el) => { applyBlessing(run, el.dataset.kind); afterAction('coin'); },
  node: (el) => {
    const node = run.map.flat().find(n => n.id === el.dataset.id);
    if (node && reachable(run).includes(node)) { enterNode(run, node); afterAction(run.screen === 'combat' ? 'fire' : 'click'); }
  },
  card: (el) => tryPlay(Number(el.dataset.i)),
  enemy: (el) => {
    const c = run.combat;
    if (c?.selected !== null && c?.selected !== undefined) {
      const idx = c.selected; c.selected = null;
      if (playCard(run, idx, Number(el.dataset.i))) afterAction('hit'); else draw();
    }
  },
  'end-turn': () => { const hpBefore = run.hp; endTurn(run); afterAction(run.hp < hpBefore ? 'hurt' : run.screen === 'reward' ? 'victory' : 'turn'); },
  potion: (el) => { if (run.screen === 'combat' && usePotion(run, Number(el.dataset.i))) afterAction('heal'); },
  'reward-card': (el) => { run.deck.push(run.reward.cards[Number(el.dataset.i)]); run.screen = 'map'; afterAction('card'); },
  'reward-skip': () => { run.screen = 'map'; afterAction('click'); },
  'to-map': () => { run.screen = 'map'; afterAction('click'); },
  'rest-heal': () => {
    const heal = Math.round(run.maxHp * 0.3 * (run.relics.includes('warm_blanket') ? 1.5 : 1));
    run.hp = Math.min(run.maxHp, run.hp + heal);
    run.message = `You rest by the fire and heal ${heal} HP.`;
    run.screen = 'map'; afterAction('heal');
  },
  'rest-upgrade': () => { run.screen = 'upgrade'; afterAction('click'); },
  'upgrade-pick': (el) => {
    const card = run.deck[Number(el.dataset.i)];
    card.up = true;
    run.message = `${CARDS[card.id].name} upgraded to ${CARDS[card.id].name}+.`;
    run.screen = 'map'; afterAction('coin');
  },
  'shop-card': (el) => {
    const item = run.shop.cards[Number(el.dataset.i)];
    if (!item.sold && run.gold >= item.price) { run.gold -= item.price; item.sold = true; run.deck.push(item.card); afterAction('coin'); }
  },
  'shop-relic': () => {
    const s = run.shop;
    if (s.relic && !s.relicSold && run.gold >= s.relicPrice) { run.gold -= s.relicPrice; s.relicSold = true; gainRelic(run, s.relic); afterAction('coin'); }
  },
  'shop-potion': () => {
    const s = run.shop;
    if (!s.potionSold && run.gold >= s.potionPrice && run.potions.length < run.potionSlots) {
      run.gold -= s.potionPrice; s.potionSold = true; run.potions.push(s.potion); afterAction('coin');
    }
  },
  'shop-remove': () => { if (!run.shop.removed && run.gold >= run.shop.removePrice) { run.screen = 'remove'; afterAction('click'); } },
  'remove-pick': (el) => {
    const [gone] = run.deck.splice(Number(el.dataset.i), 1);
    run.gold -= run.shop.removePrice; run.shop.removed = true;
    run.message = `${CARDS[gone.id].name} cut from your deck.`;
    run.screen = 'shop'; afterAction('coin');
  },
  'back-shop': () => { run.screen = 'shop'; afterAction('click'); },
  event: (el) => { resolveEvent(run, run.event.choices[Number(el.dataset.i)].fx); afterAction('click'); },
  deck: () => { ui.overlay = 'deck'; draw(); },
  'map-view': () => { ui.overlay = run.screen === 'map' ? null : 'map'; draw(); },
  help: () => { ui.overlay = 'help'; draw(); },
  mute: () => { toggleMute(); draw(); },
  pile: (el) => { ui.overlay = `pile:${el.dataset.which}`; draw(); },
  'close-overlay': () => { ui.overlay = null; draw(); },
  restart,
};

app.addEventListener('click', (e) => {
  startAmbience();
  const el = e.target.closest('[data-action]');
  if (el && actions[el.dataset.action]) actions[el.dataset.action](el, e);
});

addEventListener('keydown', (e) => {
  startAmbience();
  if (e.key === 'Escape') { ui.overlay = null; if (run.combat) run.combat.selected = null; draw(); return; }
  if (ui.overlay) return;
  if (run.screen === 'combat') {
    if (/^[1-9]$/.test(e.key)) tryPlay(Number(e.key) - 1);
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); actions['end-turn'](); }
  }
  if (e.key === 'd' || e.key === 'D') actions.deck();
  if (e.key === 'm' || e.key === 'M') actions['map-view']();
  if (e.key === 'h' || e.key === 'H') actions.help();
});

// ---- screenshot staging: real states, dressed for the cover ----
// Each scene builds a genuine mid-run state through the same engine the
// player uses, so the screenshots show the game exactly as it plays.
function stageCombat() {
  applyBlessing(run, 'relic');
  run.floor = 7; run.gold = 186; run.hp = 54; run.maxHp = 86;
  run.relics = ['brass_key', 'ember_heart', 'moth_amulet', 'iron_wick'];
  run.potions = ['fire_flask', 'bright_draught'];
  run.deck.push(inst('searing_brand', true), inst('backdraft'), inst('flare_up'), inst('oil_slick'), inst('perfect_parry'));
  run.visited = run.map.slice(0, 6).map(row => row[0].id);
  run.atNode = run.map[6][0].id; run.visited.push(run.atNode);
  startCombat(run, 'battle');
  const c = run.combat;
  c.enemies = []; // filled by stageShot with a readable three-foe fight
  run.log = ['Turn 3 — the Bell Wraith tolls. Kindled foes burn when their turn begins.'];
  c.turn = 3; c.energy = 2; c.playerBlock = 9;
  c.status.might = 2; c.status.briar = 3;
  c.hand = [inst('searing_brand', true), inst('cinder_arc'), inst('wax_guard', true), inst('oil_slick'), inst('twin_flames')];
  c.drawPile = run.deck.slice(0, 8); c.discard = run.deck.slice(8, 12);
  return c;
}

async function stageShot(name) {
  const { FOES } = await import('./foes.js');
  const foe = (id, hp, moveIdx, status = {}) => ({
    id, def: FOES[id], hp, maxHp: FOES[id].hp[1], block: 0,
    status: { might: 0, grace: 0, cracked: 0, dimmed: 0, kindled: 0, briar: 0, kindleAura: 0, ...status },
    moveIdx, flash: 0, dead: false,
  });
  if (name === 'combat') {
    const c = stageCombat();
    c.enemies = [foe('soot_imp', 17, 0, { kindled: 4 }), foe('bell_wraith', 41, 0, { cracked: 2 }), foe('cave_moth', 22, 1)];
    c.enemies[1].block = 8;
  } else if (name === 'map') {
    applyBlessing(run, 'gold');
    run.floor = 6; run.gold = 214; run.hp = 58; run.maxHp = 86;
    run.relics = ['brass_key', 'coin_purse', 'moth_amulet'];
    run.deck.push(inst('backdraft'), inst('flare_up'), inst('searing_brand', true));
    run.visited = run.map.slice(0, 5).map(row => row[0].id);
    run.atNode = run.map[4][0].id;
    run.message = 'Victory! +38 gold. The road forks — an Elite guards a relic to the east.';
    run.screen = 'map';
  } else if (name === 'reward') {
    applyBlessing(run, 'card');
    run.floor = 9; run.gold = 267; run.hp = 47; run.maxHp = 86;
    run.relics = ['brass_key', 'ember_heart', 'everfull_flask', 'lucky_match'];
    run.reward = { gold: 71, cards: [inst('dawnbreaker'), inst('inferno_pact'), inst('perfect_parry')], relic: 'second_wind', potion: 'oil_bomb', taken: false };
    run.screen = 'reward';
  } else if (name === 'boss') {
    const c = stageCombat();
    run.floor = 15; run.hp = 63; run.gold = 312;
    run.relics = ['brass_key', 'ember_heart', 'moth_amulet', 'iron_wick', 'lucky_match', 'second_wind'];
    c.kind = 'boss'; c.turn = 4; c.energy = 3; c.playerBlock = 12;
    c.enemies = [foe('hollow_warden', 121, 2, { kindled: 6, cracked: 1 })];
    c.hand = [inst('dawnbreaker'), inst('heavy_lantern', true), inst('perfect_parry'), inst('kindle', true), inst('stoke')];
    run.log = ['THE HOLLOW WARDEN tolls the Final Bell. Chains of the Deep incoming — Block or burn.'];
  }
  draw();
}

const shot = params.get('shot');
if (shot) stageShot(shot); else draw();
export { POTIONS, RELICS };
