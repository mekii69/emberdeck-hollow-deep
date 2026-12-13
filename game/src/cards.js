// Emberdeck card library: every card the Lantern Keeper can draft, buy or upgrade.
// fx keys are read by combat.js; {placeholders} in text are filled from the live values,
// so an upgraded card always prints the numbers it will actually deal.
export const CARDS = {
  // ---- starter deck ----
  ember_strike: { name: 'Ember Strike', cost: 1, type: 'Attack', rarity: 'starter', target: 'enemy', icon: '⚔', hue: 18,
    fx: { dmg: 6 }, up: { dmg: 9 }, text: 'Deal {dmg} damage.', flavor: 'The first lesson: swing the light.' },
  wax_guard: { name: 'Wax Guard', cost: 1, type: 'Skill', rarity: 'starter', target: 'self', icon: '🕯', hue: 42,
    fx: { block: 5 }, up: { block: 8 }, text: 'Gain {block} Block.', flavor: 'Melted, poured, set. It holds.' },
  spark_toss: { name: 'Spark Toss', cost: 0, type: 'Attack', rarity: 'starter', target: 'enemy', icon: '✦', hue: 32,
    fx: { dmg: 3, kindle: 1 }, up: { dmg: 4, kindle: 2 }, text: 'Deal {dmg} damage. Apply {kindle} Kindled.', flavor: 'Small fire, long memory.' },
  // ---- commons ----
  cinder_arc: { name: 'Cinder Arc', cost: 1, type: 'Attack', rarity: 'common', target: 'all', icon: '☄', hue: 12,
    fx: { dmg: 4 }, up: { dmg: 6 }, text: 'Deal {dmg} damage to ALL enemies.', flavor: 'A wave of the lantern, a rain of coals.' },
  twin_flames: { name: 'Twin Flames', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', icon: '♨', hue: 24,
    fx: { dmg: 4, hits: 2 }, up: { dmg: 5 }, text: 'Deal {dmg} damage {hits} times.', flavor: 'Two wicks burn twice as bright.' },
  soot_screen: { name: 'Soot Screen', cost: 1, type: 'Skill', rarity: 'common', target: 'self', icon: '☁', hue: 210,
    fx: { block: 4, draw: 1 }, up: { block: 6 }, text: 'Gain {block} Block. Draw {draw} card.', flavor: 'What they cannot see, they cannot bite.' },
  kindle: { name: 'Kindle', cost: 1, type: 'Skill', rarity: 'common', target: 'enemy', icon: '🔥', hue: 8,
    fx: { kindle: 4 }, up: { kindle: 6 }, text: 'Apply {kindle} Kindled.', flavor: 'Kindled foes burn at the start of their turn.' },
  heavy_lantern: { name: 'Heavy Lantern', cost: 2, type: 'Attack', rarity: 'common', target: 'enemy', icon: '🏮', hue: 36,
    fx: { dmg: 14 }, up: { dmg: 18 }, text: 'Deal {dmg} damage.', flavor: 'Solid brass. Solid argument.' },
  brace: { name: 'Brace for Dark', cost: 1, type: 'Skill', rarity: 'common', target: 'self', icon: '🛡', hue: 190,
    fx: { block: 8 }, up: { block: 11 }, text: 'Gain {block} Block.', flavor: 'Feet planted. Flame steady.' },
  oil_slick: { name: 'Oil Slick', cost: 1, type: 'Skill', rarity: 'common', target: 'enemy', icon: '💧', hue: 160,
    fx: { cracked: 2 }, up: { cracked: 3 }, text: 'Apply {cracked} Cracked. Cracked foes take 50% more damage.', flavor: 'One slip is all a flame needs.' },
  dim_their_eyes: { name: 'Dim Their Eyes', cost: 1, type: 'Skill', rarity: 'common', target: 'all', icon: '◐', hue: 260,
    fx: { dim: 1 }, up: { dim: 2 }, text: 'Apply {dim} Dimmed to ALL enemies. Dimmed foes deal 25% less damage.', flavor: 'Brightness is a weapon too.' },
  quick_wick: { name: 'Quick Wick', cost: 0, type: 'Skill', rarity: 'common', target: 'self', icon: '⚡', hue: 50,
    fx: { draw: 1 }, up: { draw: 2 }, text: 'Draw {draw} card(s). Exhaust.', exhaust: true, flavor: 'Trim, light, move.' },
  shove: { name: 'Shove', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', icon: '✋', hue: 90,
    fx: { dmg: 5, block: 4 }, up: { dmg: 7, block: 6 }, text: 'Deal {dmg} damage. Gain {block} Block.', flavor: 'Personal space, enforced.' },
  moth_swarm: { name: 'Moth Swarm', cost: 1, type: 'Attack', rarity: 'common', target: 'random', icon: '🦋', hue: 280,
    fx: { dmg: 3, hits: 3 }, up: { dmg: 4 }, text: 'Deal {dmg} damage to a random enemy {hits} times.', flavor: 'They came for the light. They stay for the fight.' },
  deep_breath: { name: 'Deep Breath', cost: 1, type: 'Skill', rarity: 'common', target: 'self', icon: '🌬', hue: 170,
    fx: { block: 6, heal: 2 }, up: { block: 8, heal: 3 }, text: 'Gain {block} Block. Heal {heal} HP.', flavor: 'In through the nose. Out through the fear.' },
  // ---- uncommons ----
  flare_up: { name: 'Flare Up', cost: 1, type: 'Power', rarity: 'uncommon', target: 'self', icon: '🌋', hue: 14,
    fx: { might: 2 }, up: { might: 3 }, text: 'Gain {might} Might. Attacks deal +{might} damage this combat.', flavor: 'The flame stands taller now.' },
  glass_chimney: { name: 'Glass Chimney', cost: 1, type: 'Power', rarity: 'uncommon', target: 'self', icon: '🔮', hue: 200,
    fx: { grace: 2 }, up: { grace: 3 }, text: 'Gain {grace} Grace. Block cards give +{grace} Block this combat.', flavor: 'Shield the flame, and it shields you.' },
  backdraft: { name: 'Backdraft', cost: 2, type: 'Attack', rarity: 'uncommon', target: 'all', icon: '💨', hue: 20,
    fx: { dmg: 7, kindle: 2 }, up: { dmg: 9, kindle: 3 }, text: 'Deal {dmg} damage and apply {kindle} Kindled to ALL enemies.', flavor: 'Open the wrong door and the room exhales fire.' },
  stoke: { name: 'Stoke the Coals', cost: 0, type: 'Skill', rarity: 'uncommon', target: 'self', icon: '♻', hue: 44,
    fx: { energy: 1 }, up: { energy: 2 }, text: 'Gain {energy} Energy. Exhaust.', exhaust: true, flavor: 'There is always one more coal.' },
  mirror_shard: { name: 'Mirror Shard', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'self', icon: '🪞', hue: 230,
    fx: { block: 5, briar: 3 }, up: { block: 7, briar: 4 }, text: 'Gain {block} Block and {briar} Briar. Attackers take {briar} damage.', flavor: 'Hit the glass, keep the pieces.' },
  lantern_oil: { name: 'Lantern Oil', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'self', icon: '🫙', hue: 55,
    fx: { draw: 2 }, up: { draw: 3 }, text: 'Draw {draw} cards.', flavor: 'A full reservoir is a clear head.' },
  searing_brand: { name: 'Searing Brand', cost: 2, type: 'Attack', rarity: 'uncommon', target: 'enemy', icon: '♨', hue: 4,
    fx: { dmg: 8, kindle: 5 }, up: { dmg: 10, kindle: 7 }, text: 'Deal {dmg} damage. Apply {kindle} Kindled.', flavor: 'It will remember this shape.' },
  wall_of_wax: { name: 'Wall of Wax', cost: 2, type: 'Skill', rarity: 'uncommon', target: 'self', icon: '🧱', hue: 46,
    fx: { block: 13 }, up: { block: 17 }, text: 'Gain {block} Block.', flavor: 'A winter of candles, spent in a second.' },
  reckless_burn: { name: 'Reckless Burn', cost: 1, type: 'Attack', rarity: 'uncommon', target: 'enemy', icon: '🩸', hue: 350,
    fx: { dmg: 16, selfDmg: 3 }, up: { dmg: 20 }, text: 'Deal {dmg} damage. Lose {selfDmg} HP.', flavor: 'Some fuel is closer than the woodpile.' },
  ember_dance: { name: 'Ember Dance', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'self', icon: '💃', hue: 320,
    fx: { block: 4, energyNext: 1 }, up: { block: 6 }, text: 'Gain {block} Block. Next turn, gain {energyNext} extra Energy.', flavor: 'Steps the dark cannot follow.' },
  crack_the_shell: { name: 'Crack the Shell', cost: 1, type: 'Attack', rarity: 'uncommon', target: 'enemy', icon: '🥚', hue: 70,
    fx: { dmg: 7, cracked: 1 }, up: { dmg: 9, cracked: 2 }, text: 'Deal {dmg} damage. Apply {cracked} Cracked.', flavor: 'Everything down here has a seam.' },
  // ---- rares ----
  dawnbreaker: { name: 'Dawnbreaker', cost: 3, type: 'Attack', rarity: 'rare', target: 'all', icon: '🌅', hue: 28,
    fx: { dmg: 16, kindle: 3 }, up: { dmg: 20, kindle: 4 }, text: 'Deal {dmg} damage and apply {kindle} Kindled to ALL enemies. Exhaust.', exhaust: true, flavor: 'For one heartbeat, it is morning.' },
  heart_of_the_hollow: { name: 'Heart of the Hollow', cost: 2, type: 'Power', rarity: 'rare', target: 'self', icon: '❤', hue: 340,
    fx: { might: 2, grace: 2, heal: 4 }, up: { might: 3, grace: 3, heal: 6 }, text: 'Heal {heal} HP. Gain {might} Might and {grace} Grace.', flavor: 'It beats in time with the flame.' },
  phoenix_wick: { name: 'Phoenix Wick', cost: 1, type: 'Skill', rarity: 'rare', target: 'self', icon: '🦅', hue: 16,
    fx: { heal: 8, draw: 1 }, up: { heal: 12 }, text: 'Heal {heal} HP. Draw {draw} card. Exhaust.', exhaust: true, flavor: 'Burned down is not burned out.' },
  inferno_pact: { name: 'Inferno Pact', cost: 2, type: 'Power', rarity: 'rare', target: 'self', icon: '📜', hue: 0,
    fx: { kindleAura: 2 }, up: { kindleAura: 3 }, text: 'At the start of each turn, apply {kindleAura} Kindled to ALL enemies.', flavor: 'Signed in ash, sealed in wax.' },
  perfect_parry: { name: 'Perfect Parry', cost: 1, type: 'Skill', rarity: 'rare', target: 'self', icon: '🤺', hue: 185,
    fx: { block: 10, draw: 1 }, up: { block: 14 }, text: 'Gain {block} Block. Draw {draw} card.', flavor: 'The blow arrives. You are elsewhere.' },
  starfall: { name: 'Starfall', cost: 2, type: 'Attack', rarity: 'rare', target: 'random', icon: '🌠', hue: 245,
    fx: { dmg: 6, hits: 4 }, up: { dmg: 8 }, text: 'Deal {dmg} damage to a random enemy {hits} times.', flavor: 'The ceiling remembers the sky.' },
  // ---- curse / status ----
  damp_wick: { name: 'Damp Wick', cost: 1, type: 'Curse', rarity: 'curse', target: 'self', icon: '💦', hue: 215,
    fx: {}, up: {}, text: 'Unplayable. It only sputters.', flavor: 'Wet through. Useless. Heavy.', unplayable: true },
};

export const STARTER_DECK = ['ember_strike','ember_strike','ember_strike','ember_strike','wax_guard','wax_guard','wax_guard','wax_guard','spark_toss','spark_toss'];
export const DRAFT_POOL = Object.keys(CARDS).filter(id => ['common','uncommon','rare'].includes(CARDS[id].rarity));

/** Live numbers for a card instance ({id, up}) with upgrades folded in. */
export function cardValues(inst) {
  const def = CARDS[inst.id];
  const fx = { hits: 1, ...def.fx };
  let cost = def.cost;
  if (inst.up) { Object.assign(fx, def.up); if (def.up.cost !== undefined) cost = def.up.cost; }
  return { def, fx, cost };
}

/** Rules text with the live numbers substituted. */
export function cardText(inst) {
  const { def, fx } = cardValues(inst);
  return def.text.replace(/\{(\w+)\}/g, (_, k) => fx[k] ?? 0);
}
