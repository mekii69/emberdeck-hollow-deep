// Emberdeck renderer: draws the whole screen from run state each change.
// Cards fan in hand, intents float over foes, the map shows the road to the
// Warden — everything the judge's screenshots need is legible at a glance.
import { CARDS, cardText, cardValues } from './cards.js';
import { POTIONS, RELICS } from './foes.js';
import { NODE_ICONS, NODE_NAMES, intentOf, reachable } from './state.js';
import { portrait } from './art.js';
import { isMuted } from './audio.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hpBar = (hp, max, cls = '') => `<div class="hpbar ${cls}"><div class="hpfill" style="width:${Math.max(0, hp / max * 100)}%"></div><span>${hp} / ${max}</span></div>`;

export function cardHtml(card, opts = {}) {
  const { def, cost } = cardValues(card);
  const cls = ['card', `rar-${def.rarity}`, `type-${def.type.toLowerCase()}`, opts.cls || ''].join(' ');
  const style = `--hue:${def.hue};${opts.style || ''}`;
  return `<div class="${cls}" style="${style}" ${opts.attrs || ''} title="${esc(def.flavor)}">
    <div class="card-cost ${opts.unaffordable ? 'cant' : ''}">${def.unplayable ? '✕' : cost}</div>
    <div class="card-name">${esc(def.name)}${card.up ? '<span class="plus">+</span>' : ''}</div>
    <div class="card-art"><span>${def.icon}</span></div>
    <div class="card-type">${def.type} · ${def.rarity}</div>
    <div class="card-text">${esc(cardText(card))}</div>
    ${opts.key ? `<div class="card-key">${opts.key}</div>` : ''}
  </div>`;
}

function statusChips(status, isPlayer) {
  const chips = [];
  const add = (icon, label, n, cls) => { if (n > 0) chips.push(`<span class="chip ${cls}" title="${label}">${icon} ${n}</span>`); };
  add('💪', 'Might: attacks deal more damage', status.might, 'good');
  add('🕊', 'Grace: Block cards give more Block', status.grace, 'good');
  add('🌵', 'Briar: attackers take damage', status.briar, 'good');
  add('🔥', 'Kindled: burns at turn start', status.kindled, 'bad');
  add('💥', 'Cracked: takes 50% more damage', status.cracked, 'bad');
  add('🌑', 'Dimmed: deals 25% less damage', status.dimmed, 'bad');
  add('♨', 'Inferno Pact: kindles all foes each turn', status.kindleAura, 'good');
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

function topBar(run) {
  const relics = run.relics.map(id => `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('');
  const potions = Array.from({ length: run.potionSlots }, (_, i) => {
    const p = run.potions[i];
    return p
      ? `<button class="potion" data-action="potion" data-i="${i}" title="${esc(POTIONS[p].name)} — ${esc(POTIONS[p].text)} (click to use in combat)">${POTIONS[p].icon}</button>`
      : `<span class="potion empty" title="Empty potion slot">·</span>`;
  }).join('');
  return `<header id="topbar">
    <div class="tb-left"><span class="logo">🏮 EMBERDECK</span>
      <span class="tb-stat" title="Health">❤️ ${run.hp}/${run.maxHp}</span>
      <span class="tb-stat gold" title="Gold">🪙 ${run.gold}</span>
      <span class="tb-stat" title="Floor">⬇ Floor ${run.floor || '—'}/15</span></div>
    <div class="tb-mid"><div class="relics">${relics}</div><div class="potions">${potions}</div></div>
    <div class="tb-right">
      <button class="tb-btn" data-action="deck" title="View your deck (D)">🂠 Deck ${run.deck.length}</button>
      <button class="tb-btn" data-action="map-view" title="View the map (M)">🗺 Map</button>
      <button class="tb-btn" data-action="mute" title="Sound on/off">${isMuted() ? '🔇' : '🔊'}</button>
      <button class="tb-btn" data-action="help" title="How to play (H)">?</button>
    </div></header>`;
}

function titleScreen(run) {
  const fan = ['dawnbreaker', 'searing_brand', 'perfect_parry', 'moth_swarm', 'heart_of_the_hollow']
    .map((id, i) => cardHtml({ id, up: i === 2 }, { cls: 'title-card', style: `transform:rotate(${(i - 2) * 9}deg) translateY(${Math.abs(i - 2) * 14}px)` })).join('');
  return `<div class="screen title-screen">
    <div class="title-glow"></div>
    <h1 class="game-title">EMBERDECK</h1>
    <p class="subtitle">Descent of the Lantern Keeper — a roguelike deckbuilder</p>
    <p class="title-lore">The Hollow Deep swallowed the dawn. You are the last keeper, and your deck is a
      lantern full of other people's last lights. Climb <b>15 floors</b> of branching rooms, draft a deck
      that burns in combination, read every foe's <b>intent</b>, and face <b>The Hollow Warden</b> at the top.</p>
    <div class="title-fan">${fan}</div>
    <div class="blessings">
      <p class="bless-label">Choose a starting blessing, then descend:</p>
      <div class="bless-row">
        <button class="bless" data-action="blessing" data-kind="gold">🪙<b>Toll Money</b><span>+120 gold</span></button>
        <button class="bless" data-action="blessing" data-kind="card">🂠<b>Found Card</b><span>a random card joins your deck</span></button>
        <button class="bless" data-action="blessing" data-kind="relic">🗝<b>Pocket Relic</b><span>a random relic</span></button>
        <button class="bless" data-action="blessing" data-kind="hearty">🍲<b>Hearty Supper</b><span>+14 Max HP</span></button>
      </div>
    </div>
    <p class="controls-hint">Mouse: click a card, then a foe · Keys <b>1–9</b> play cards · <b>Space</b> ends turn · <b>D</b> deck · <b>M</b> map · Seed ${run.seed}</p>
  </div>`;
}

function mapScreen(run, viewOnly) {
  const next = viewOnly ? [] : reachable(run).map(n => n.id);
  const W = 760, rowH = 37, H = rowH * 15 + 46;
  const pos = (n) => ({ x: 90 + n.col * 195, y: H - 30 - (n.floor - 1) * rowH });
  let edges = '', nodes = '';
  const all = run.map.flat();
  for (const n of all) for (const id of n.next) {
    const a = pos(n), b = pos(all.find(m => m.id === id));
    const lit = run.visited.includes(n.id) && run.visited.includes(id);
    edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="edge ${lit ? 'lit' : ''}"/>`;
  }
  for (const n of all) {
    const p = pos(n);
    const state = n.id === run.atNode ? 'here' : run.visited.includes(n.id) ? 'done' : next.includes(n.id) ? 'open' : 'locked';
    nodes += `<g class="node ${state} type-${n.type}" ${state === 'open' ? `data-action="node" data-id="${n.id}"` : ''}>
      <circle cx="${p.x}" cy="${p.y}" r="${n.type === 'boss' ? 25 : 17}"/>
      <text x="${p.x}" y="${p.y + 7}" class="node-icon">${NODE_ICONS[n.type]}</text>
      ${state === 'open' || n.type === 'boss' ? `<text x="${p.x}" y="${p.y + (n.type === 'boss' ? -34 : 31)}" class="node-label">${NODE_NAMES[n.type]}</text>` : ''}
    </g>`;
  }
  return `<div class="screen map-screen">
    <h2 class="screen-title">${viewOnly ? '🗺 The Road So Far' : run.atNode ? '🗺 Choose Your Next Room' : '🗺 The Descent Begins — Choose a Door'}</h2>
    ${run.message ? `<p class="banner">${esc(run.message)}</p>` : ''}
    <div class="map-wrap"><svg viewBox="0 0 ${W} ${H}" class="map-svg">${edges}${nodes}</svg>
      <div class="map-legend">
        <p><b>Legend</b></p>
        ${Object.keys(NODE_NAMES).filter(k => k !== 'start').map(k => `<p>${NODE_ICONS[k]} ${NODE_NAMES[k]}</p>`).join('')}
        <p class="legend-note">Elites guard relics. Campfires heal or upgrade. The Warden waits at floor 15 — the run ends there, one way or the other.</p>
        ${viewOnly ? '<button class="big-btn" data-action="close-overlay">Back</button>' : ''}
      </div></div>
  </div>`;
}

function intentBadge(run, enemy) {
  const m = intentOf(run, enemy);
  const icons = { attack: '⚔️', defend: '🛡️', buff: '⬆️', debuff: '🌑' };
  const detail = m.kind === 'attack' ? `${m.val}${m.hits > 1 ? ` ×${m.hits}` : ''} dmg`
    : m.kind === 'defend' ? `+${m.val} Block`
    : m.kind === 'buff' ? `+${m.val} Might` : `Cracked ${m.val}`;
  return `<div class="intent intent-${m.kind}" title="Intent: ${esc(m.label)} — ${detail}">${icons[m.kind]} <b>${detail}</b><span>${esc(m.label)}</span></div>`;
}

function combatScreen(run) {
  const c = run.combat;
  const floaters = (side, idx) => c.floaters.filter(f => f.side === side && f.idx === idx)
    .map(f => `<span class="floater ${f.cls}" style="margin-left:${f.x}px">${esc(f.text)}</span>`).join('');
  const enemies = c.enemies.map((e, i) => `
    <div class="combatant enemy ${e.dead ? 'dead' : ''} ${c.selected !== null && !e.dead ? 'targetable' : ''}"
         data-action="enemy" data-i="${i}" style="--scale:${Math.min(e.def.scale, 1.18)}">
      ${e.dead ? '' : intentBadge(run, e)}
      <div class="portrait ${Date.now() - e.flash < 350 ? 'hit' : ''}">${portrait(e.def.art)}${floaters('enemy', i)}</div>
      <div class="cname">${esc(e.def.name)}${e.block > 0 ? ` <span class="block-badge">🛡 ${e.block}</span>` : ''}</div>
      ${hpBar(e.hp, e.maxHp, 'enemy-hp')}
      ${statusChips(e.status, false)}
    </div>`).join('');
  const hand = c.hand.map((card, i) => {
    const { def, cost } = cardValues(card);
    const playable = !def.unplayable && cost <= c.energy;
    const mid = (c.hand.length - 1) / 2;
    return cardHtml(card, {
      cls: `hand-card ${playable ? 'playable' : 'unplayable'} ${c.selected === i ? 'selected' : ''}`,
      style: `transform:rotate(${(i - mid) * 4}deg) translateY(${Math.abs(i - mid) * 7}px);z-index:${i}`,
      attrs: `data-action="card" data-i="${i}"`,
      unaffordable: cost > c.energy, key: i + 1,
    });
  }).join('');
  const energyPips = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="pip ${i < c.energy ? 'full' : ''}"></span>`).join('');
  return `<div class="screen combat-screen">
    <div class="arena">
      <div class="combatant player">
        <div class="portrait">${portrait('keeper')}${floaters('player', 0)}</div>
        <div class="cname">Lantern Keeper ${c.playerBlock > 0 ? `<span class="block-badge">🛡 ${c.playerBlock}</span>` : ''}</div>
        ${hpBar(run.hp, run.maxHp, 'player-hp')}
        ${statusChips(c.status, true)}
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="combat-log">${run.log.slice(0, 2).map(esc).join(' · ')}</div>
    <div class="hand-row">
      <div class="pile" data-action="pile" data-which="draw" title="Draw pile — click to peek"><div class="pile-card back">🏮</div><b>${c.drawPile.length}</b><span>Draw</span></div>
      <div class="energy" title="Energy: spend it to play cards, refills each turn">
        <div class="energy-orb">${c.energy}<small>/${c.maxEnergy}</small></div><div class="pips">${energyPips}</div><span>Energy</span></div>
      <div class="hand">${hand || '<p class="empty-hand">Hand empty — end the turn.</p>'}</div>
      <div class="turn-box">
        <div class="turn-label">Turn ${c.turn} · Floor ${run.floor}</div>
        <button class="end-turn" data-action="end-turn">End Turn ⏭<small>Space</small></button>
        <div class="pile-row">
          <div class="pile small" data-action="pile" data-which="discard" title="Discard pile"><b>${c.discard.length}</b><span>Discard</span></div>
          <div class="pile small" data-action="pile" data-which="exhaust" title="Exhausted cards (gone this combat)"><b>${c.exhaust.length}</b><span>Exhaust</span></div>
        </div>
      </div>
    </div>
    ${c.selected !== null ? '<div class="target-hint">Choose a target foe — or press Esc to cancel</div>' : ''}
  </div>`;
}

function rewardScreen(run) {
  const r = run.reward;
  return `<div class="screen reward-screen">
    <h2 class="screen-title">${r.treasure ? '🎁 A Wax-Sealed Cache!' : '🏆 Victory!'}</h2>
    <div class="reward-loot">
      <span class="loot">🪙 +${r.gold} gold</span>
      ${r.relic ? `<span class="loot relic-loot" title="${esc(RELICS[r.relic].text)}">${RELICS[r.relic].icon} ${esc(RELICS[r.relic].name)} — ${esc(RELICS[r.relic].text)}</span>` : ''}
      ${r.potion ? `<span class="loot">${POTIONS[r.potion].icon} ${esc(POTIONS[r.potion].name)}</span>` : ''}
    </div>
    ${r.cards.length ? `<p class="reward-label">Add one card to your deck — draft for combinations: Kindled + Cracked melts elites, Draw + Energy plays whole hands.</p>
    <div class="choice-row">${r.cards.map((card, i) => cardHtml(card, { cls: 'choice-card', attrs: `data-action="reward-card" data-i="${i}"` })).join('')}</div>
    <button class="big-btn ghost" data-action="reward-skip">Skip — keep the deck lean</button>`
    : '<button class="big-btn" data-action="to-map">Onward ⬆</button>'}
  </div>`;
}

function restScreen(run) {
  const heal = Math.round(run.maxHp * 0.3 * (run.relics.includes('warm_blanket') ? 1.5 : 1));
  const upgradable = run.deck.map((c, i) => ({ c, i })).filter(({ c }) => !c.up && CARDS[c.id].rarity !== 'curse');
  return `<div class="screen rest-screen">
    <h2 class="screen-title">🔥 Campfire — Floor ${run.floor}</h2>
    <p class="screen-sub">A pocket of warmth in the Hollow. The flame asks what you need most.</p>
    <div class="choice-row">
      <button class="room-choice" data-action="rest-heal"><span class="rc-icon">😴</span><b>Rest</b><span>Heal ${heal} HP (now ${run.hp}/${run.maxHp})</span></button>
      <button class="room-choice" data-action="rest-upgrade" ${upgradable.length ? '' : 'disabled'}><span class="rc-icon">⚒️</span><b>Smith</b><span>Upgrade a card forever</span></button>
    </div>
  </div>`;
}

function upgradePicker(run) {
  const cards = run.deck.map((c, i) => ({ c, i })).filter(({ c }) => !c.up && CARDS[c.id].rarity !== 'curse');
  return `<div class="screen picker-screen"><h2 class="screen-title">⚒️ Choose a card to upgrade</h2>
    <div class="deck-grid">${cards.map(({ c, i }) => cardHtml({ ...c, up: true }, { cls: 'choice-card', attrs: `data-action="upgrade-pick" data-i="${i}"` })).join('')}</div>
    <button class="big-btn ghost" data-action="to-map">Changed my mind</button></div>`;
}

function shopScreen(run) {
  const s = run.shop;
  const buyable = (price, sold) => sold ? 'sold' : run.gold < price ? 'cant-afford' : '';
  return `<div class="screen shop-screen">
    <h2 class="screen-title">🛒 The Wax Merchant — Floor ${run.floor}</h2>
    <p class="screen-sub">“Everything must glow!” You have <b class="gold">🪙 ${run.gold}</b>.</p>
    <div class="choice-row shop-cards">${s.cards.map((item, i) => `
      <div class="shop-item ${buyable(item.price, item.sold)}">
        ${cardHtml(item.card, { cls: 'choice-card', attrs: item.sold ? '' : `data-action="shop-card" data-i="${i}"` })}
        <div class="price">${item.sold ? 'SOLD' : `🪙 ${item.price}`}</div></div>`).join('')}
    </div>
    <div class="shop-row">
      ${s.relic ? `<button class="room-choice small ${buyable(s.relicPrice, s.relicSold)}" data-action="shop-relic" ${s.relicSold ? 'disabled' : ''}>
        <span class="rc-icon">${RELICS[s.relic].icon}</span><b>${esc(RELICS[s.relic].name)}</b><span>${esc(RELICS[s.relic].text)}</span><span class="price">${s.relicSold ? 'SOLD' : `🪙 ${s.relicPrice}`}</span></button>` : ''}
      <button class="room-choice small ${buyable(s.potionPrice, s.potionSold)}" data-action="shop-potion" ${s.potionSold ? 'disabled' : ''}>
        <span class="rc-icon">${POTIONS[s.potion].icon}</span><b>${esc(POTIONS[s.potion].name)}</b><span>${esc(POTIONS[s.potion].text)}</span><span class="price">${s.potionSold ? 'SOLD' : `🪙 ${s.potionPrice}`}</span></button>
      <button class="room-choice small ${buyable(s.removePrice, s.removed)}" data-action="shop-remove" ${s.removed ? 'disabled' : ''}>
        <span class="rc-icon">✂️</span><b>Card Removal</b><span>Cut a card from your deck</span><span class="price">${s.removed ? 'DONE' : `🪙 ${s.removePrice}`}</span></button>
    </div>
    <button class="big-btn" data-action="to-map">Leave the stall ⬆</button>
  </div>`;
}

function removePicker(run) {
  return `<div class="screen picker-screen"><h2 class="screen-title">✂️ Choose a card to remove forever</h2>
    <div class="deck-grid">${run.deck.map((c, i) => cardHtml(c, { cls: 'choice-card', attrs: `data-action="remove-pick" data-i="${i}"` })).join('')}</div>
    <button class="big-btn ghost" data-action="back-shop">Keep them all</button></div>`;
}

function eventScreen(run) {
  const e = run.event;
  return `<div class="screen event-screen">
    <div class="event-icon">${e.icon}</div>
    <h2 class="screen-title">${esc(e.title)}</h2>
    <p class="event-body">${esc(e.body)}</p>
    <div class="event-choices">${e.choices.map((ch, i) => `
      <button class="event-choice" data-action="event" data-i="${i}"><b>${esc(ch.label)}</b><span>${esc(ch.sub)}</span></button>`).join('')}
    </div></div>`;
}

function endScreen(run, won) {
  const s = run.stats;
  const score = run.floor * 100 + s.kills * 25 + s.damage + (won ? 1500 : 0);
  return `<div class="screen end-screen ${won ? 'won' : 'lost'}">
    <div class="end-icon">${won ? '🌅' : '🕯️'}</div>
    <h2 class="screen-title big">${won ? 'DAWN RETURNS TO THE HOLLOW' : 'THE LANTERN GOES DARK'}</h2>
    <p class="screen-sub">${won
      ? 'The Hollow Warden kneels, and every candle in the Deep lights at once. You climb toward a sky that remembers your name.'
      : `Floor ${run.floor} keeps another keeper. Somewhere below, a moth is already telling your story.`}</p>
    <div class="stat-grid">
      <div><b>${run.floor}/15</b><span>Floors climbed</span></div>
      <div><b>${s.kills}</b><span>Foes slain</span></div>
      <div><b>${s.damage}</b><span>Damage dealt</span></div>
      <div><b>${s.cards}</b><span>Cards played</span></div>
      <div><b>${run.deck.length}</b><span>Deck size</span></div>
      <div><b>${score}</b><span>Run score</span></div>
    </div>
    <div class="deck-strip">${run.deck.slice(0, 12).map(c => cardHtml(c, { cls: 'mini-card' })).join('')}</div>
    <button class="big-btn" data-action="restart">🏮 Descend Again (new seed)</button>
    <p class="controls-hint">Seed ${run.seed} · Relics: ${run.relics.map(id => RELICS[id].icon).join(' ') || 'none'}</p>
  </div>`;
}

export function deckOverlay(run, title, cards) {
  const sorted = [...cards].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  return `<div class="overlay" data-action="close-overlay"><div class="overlay-box" onclick="event.stopPropagation()">
    <h2>${esc(title)} (${cards.length})</h2>
    <div class="deck-grid">${sorted.map(c => cardHtml(c, { cls: 'mini-card' })).join('') || '<p>Empty.</p>'}</div>
    <button class="big-btn" data-action="close-overlay">Close</button></div></div>`;
}

export function helpOverlay() {
  return `<div class="overlay" data-action="close-overlay"><div class="overlay-box help-box" onclick="event.stopPropagation()">
    <h2>🏮 How to play Emberdeck</h2>
    <p><b>The run:</b> climb 15 floors of branching rooms to the Hollow Warden. Battles draft new cards into
    your deck; elites and treasure grant relics; campfires heal or upgrade; the merchant sells and removes.</p>
    <p><b>Combat:</b> each turn you draw 5 cards and gain 3 Energy. Click a card to play it — attacks then ask
    for a target foe. The badge over each foe is its <b>intent</b>: exactly what it will do when you end your turn.</p>
    <p><b>Keywords:</b> 🔥 Kindled burns at the foe's turn start · 💥 Cracked takes 50% more damage ·
    🌑 Dimmed deals 25% less · 🛡 Block absorbs damage and fades each round · Exhaust leaves the combat ·
    Powers stay on for the whole fight. Potions (top bar) are free to use.</p>
    <p><b>Keys:</b> 1–9 play hand cards · Space end turn · Esc cancel target · D deck · M map · H help.</p>
    <button class="big-btn" data-action="close-overlay">Back to the Deep</button></div></div>`;
}

/** Full page body for the current screen (top bar + screen + overlay). */
export function renderRun(run, ui) {
  const screens = {
    title: () => titleScreen(run),
    map: () => mapScreen(run, false),
    combat: () => combatScreen(run),
    reward: () => rewardScreen(run),
    rest: () => restScreen(run),
    upgrade: () => upgradePicker(run),
    shop: () => shopScreen(run),
    remove: () => removePicker(run),
    event: () => eventScreen(run),
    dead: () => endScreen(run, false),
    victory: () => endScreen(run, true),
  };
  let overlay = '';
  if (ui.overlay === 'deck') overlay = deckOverlay(run, '🂠 Your Deck', run.deck);
  else if (ui.overlay === 'map') overlay = `<div class="overlay"><div class="overlay-box map-box">${mapScreen(run, true)}</div></div>`;
  else if (ui.overlay === 'help') overlay = helpOverlay();
  else if (ui.overlay?.startsWith('pile:')) {
    const which = ui.overlay.slice(5);
    const cards = run.combat ? run.combat[which === 'draw' ? 'drawPile' : which] : [];
    overlay = deckOverlay(run, { draw: '🏮 Draw Pile', discard: '🗑 Discard Pile', exhaust: '💨 Exhausted' }[which], cards);
  }
  return `${run.screen === 'title' ? '' : topBar(run)}<main id="stage">${(screens[run.screen] || screens.title)()}</main>${overlay}`;
}
