// The things that live in the Hollow Deep: stats, art keys and move patterns.
// A move is {kind, val, hits, label}; combat.js turns the next move into the
// intent badge the player plans around, so the label is what the badge says.
export const FOES = {
  soot_imp: { name: 'Soot Imp', hp: [24, 30], art: 'imp', scale: 0.9, tier: 1,
    moves: [ { kind: 'attack', val: 6, label: 'Scratch' }, { kind: 'attack', val: 4, hits: 2, label: 'Double Scratch' }, { kind: 'debuff', val: 1, label: 'Ash in Eyes' } ] },
  wax_golem: { name: 'Wax Golem', hp: [42, 50], art: 'golem', scale: 1.1, tier: 1,
    moves: [ { kind: 'attack', val: 9, label: 'Slam' }, { kind: 'defend', val: 10, label: 'Harden' }, { kind: 'attack', val: 12, label: 'Melt Fist' } ] },
  cave_moth: { name: 'Gloom Moth', hp: [20, 26], art: 'moth', scale: 0.95, tier: 1,
    moves: [ { kind: 'attack', val: 5, label: 'Wing Buffet' }, { kind: 'buff', val: 2, label: 'Drink Light' }, { kind: 'attack', val: 8, label: 'Dive' } ] },
  drowned_acolyte: { name: 'Drowned Acolyte', hp: [32, 40], art: 'acolyte', scale: 1.0, tier: 2,
    moves: [ { kind: 'attack', val: 8, label: 'Cold Grasp' }, { kind: 'debuff', val: 1, label: 'Sodden Curse' }, { kind: 'defend', val: 8, label: 'Prayer of Depths' }, { kind: 'attack', val: 6, hits: 2, label: 'Twin Currents' } ] },
  rust_hound: { name: 'Rust Hound', hp: [34, 42], art: 'hound', scale: 1.0, tier: 2,
    moves: [ { kind: 'attack', val: 7, hits: 2, label: 'Snap Snap' }, { kind: 'attack', val: 13, label: 'Lunge' }, { kind: 'buff', val: 2, label: 'Sharpen Teeth' } ] },
  bell_wraith: { name: 'Bell Wraith', hp: [44, 54], art: 'wraith', scale: 1.05, tier: 2,
    moves: [ { kind: 'attack', val: 11, label: 'Tolling Blow' }, { kind: 'debuff', val: 2, label: 'Funeral Chime' }, { kind: 'attack', val: 5, hits: 3, label: 'Peal of Pain' } ] },
  thorn_matron: { name: 'Thorn Matron', hp: [72, 84], art: 'matron', scale: 1.2, tier: 3, elite: true,
    moves: [ { kind: 'attack', val: 12, label: 'Vine Lash' }, { kind: 'defend', val: 14, label: 'Briar Shroud' }, { kind: 'attack', val: 7, hits: 3, label: 'Thousand Thorns' }, { kind: 'buff', val: 3, label: 'Bloom' } ] },
  furnace_knight: { name: 'Furnace Knight', hp: [86, 98], art: 'knight', scale: 1.2, tier: 3, elite: true,
    moves: [ { kind: 'attack', val: 16, label: 'Cinderbrand' }, { kind: 'defend', val: 16, label: 'Slag Plate' }, { kind: 'attack', val: 9, hits: 2, label: 'Twin Furnaces' }, { kind: 'buff', val: 3, label: 'Stoke Heart' } ] },
  hollow_warden: { name: 'THE HOLLOW WARDEN', hp: [155, 155], art: 'warden', scale: 1.45, tier: 4, boss: true,
    moves: [ { kind: 'attack', val: 14, label: 'Gatekeeper’s Blow' }, { kind: 'debuff', val: 2, label: 'Extinguish' }, { kind: 'attack', val: 8, hits: 3, label: 'Chains of the Deep' }, { kind: 'defend', val: 20, label: 'Seal the Door' }, { kind: 'buff', val: 3, label: 'The Dark Grows' }, { kind: 'attack', val: 20, label: 'Final Toll' } ] },
};

/** Encounter table by floor band; each entry is a list of foe ids. */
export function encounterFor(floor, kind, rng) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  if (kind === 'boss') return ['hollow_warden'];
  if (kind === 'elite') return [pick(floor < 10 ? ['thorn_matron'] : ['thorn_matron', 'furnace_knight'])];
  if (floor <= 3) return pick([['soot_imp'], ['cave_moth', 'soot_imp'], ['wax_golem']]);
  if (floor <= 7) return pick([['soot_imp', 'soot_imp'], ['rust_hound'], ['drowned_acolyte', 'cave_moth'], ['wax_golem', 'soot_imp']]);
  if (floor <= 11) return pick([['bell_wraith'], ['rust_hound', 'drowned_acolyte'], ['wax_golem', 'wax_golem'], ['bell_wraith', 'soot_imp']]);
  return pick([['bell_wraith', 'rust_hound'], ['drowned_acolyte', 'drowned_acolyte'], ['rust_hound', 'rust_hound', 'cave_moth']]);
}

export const RELICS = {
  brass_key: { name: 'Brass Key', icon: '🗝', text: 'Start each combat with 6 Block.' },
  everfull_flask: { name: 'Everfull Flask', icon: '🍶', text: 'Heal 4 HP after every combat.' },
  moth_amulet: { name: 'Moth Amulet', icon: '🦋', text: 'Draw 1 extra card on the first turn of combat.' },
  coin_purse: { name: 'Coin Purse', icon: '👛', text: 'Gain 30% more gold from battles.' },
  ember_heart: { name: 'Ember Heart', icon: '🧡', text: 'Kindled deals +1 damage per stack.' },
  iron_wick: { name: 'Iron Wick', icon: '🔩', text: 'Your first Attack each combat deals +4 damage.' },
  deep_pockets: { name: 'Deep Pockets', icon: '🎒', text: '+1 potion slot. Gain a random potion now.' },
  haggle_charm: { name: 'Haggle Charm', icon: '🏷', text: 'Shop prices are 25% lower.' },
  warm_blanket: { name: 'Warm Blanket', icon: '🧣', text: 'Resting heals 50% more.' },
  tall_candle: { name: 'Tall Candle', icon: '🕯', text: '+12 Max HP. Heal 12 HP now.' },
  second_wind: { name: 'Second Wind', icon: '🌪', text: 'The first time you would die, survive at 10 HP instead.' },
  lucky_match: { name: 'Lucky Match', icon: '🔥', text: 'Start each combat with 1 extra Energy.' },
};

export const POTIONS = {
  fire_flask: { name: 'Fire Flask', icon: '🧪', text: 'Deal 14 damage to a random enemy.' },
  wax_tonic: { name: 'Wax Tonic', icon: '🥛', text: 'Gain 12 Block.' },
  bright_draught: { name: 'Bright Draught', icon: '✨', text: 'Gain 2 Energy and draw 2 cards.' },
  mending_salve: { name: 'Mending Salve', icon: '🌿', text: 'Heal 10 HP.' },
  oil_bomb: { name: 'Oil Bomb', icon: '💣', text: 'Apply 6 Kindled to ALL enemies.' },
  giant_brew: { name: 'Giant Brew', icon: '🍺', text: 'Gain 2 Might this combat.' },
};

export const EVENTS = [
  { id: 'shrine', title: 'A Shrine of Cold Candles', icon: '🕯',
    body: 'Hundreds of candles stand unlit in a ring of salt. A space in the middle is exactly lantern-sized.',
    choices: [
      { label: 'Light them all', sub: 'Lose 6 HP. Gain a random relic.', fx: 'shrine_light' },
      { label: 'Take the wax', sub: 'Gain 60 gold. Add a Damp Wick curse to your deck.', fx: 'shrine_wax' },
      { label: 'Walk away', sub: 'Nothing happens.', fx: 'leave' } ] },
  { id: 'moth', title: 'The Moth Who Knows', icon: '🦋',
    body: 'A moth the size of a cat lands on your lantern and speaks in a voice like turning pages: “Trade me a memory, keeper.”',
    choices: [
      { label: 'Trade a memory', sub: 'Remove a random card from your deck. Upgrade a random card.', fx: 'moth_trade' },
      { label: 'Ask about the Warden', sub: 'Heal 8 HP. Forewarned is forearmed.', fx: 'moth_ask' },
      { label: 'Shoo it away', sub: 'Nothing happens.', fx: 'leave' } ] },
  { id: 'fountain', title: 'The Upside-Down Fountain', icon: '⛲',
    body: 'Water falls upward into a basin carved with suns. It smells of rain that has not fallen yet.',
    choices: [
      { label: 'Drink deep', sub: 'Heal 18 HP.', fx: 'fountain_drink' },
      { label: 'Fill every flask', sub: 'Gain 2 random potions.', fx: 'fountain_fill' },
      { label: 'Toss in a coin', sub: 'Pay 30 gold. Upgrade a random card.', fx: 'fountain_coin' } ] },
  { id: 'forge', title: 'Abandoned Forge', icon: '⚒',
    body: 'The coals are still warm. Someone left in a hurry — or was taken mid-swing.',
    choices: [
      { label: 'Reforge a card', sub: 'Upgrade a random card in your deck.', fx: 'forge_up' },
      { label: 'Search the ash', sub: 'Gain 45 gold and a random potion.', fx: 'forge_search' },
      { label: 'Rest by the coals', sub: 'Heal 10 HP.', fx: 'forge_rest' } ] },
  { id: 'gambler', title: 'The Smiling Gambler', icon: '🎲',
    body: 'A figure with too many teeth rattles a cup of bone dice. “Double or damp, keeper?”',
    choices: [
      { label: 'Bet 50 gold', sub: '50% chance to win 110 gold.', fx: 'gamble' },
      { label: 'Refuse politely', sub: 'Nothing happens.', fx: 'leave' } ] },
];
