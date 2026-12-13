// Synthesised sound: no audio files, just Web Audio oscillators shaped into
// card snaps, hits, coin chimes and a slow ember-pad ambience.
let ctx = null, muted = false, padNodes = null;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  try {
    const a = ac(), t = a.currentTime + delay;
    const osc = a.createOscillator(), g = a.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(a.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* audio is decoration; never break the game for it */ }
}

function noise(dur, gain = 0.1, freq = 900) {
  if (muted) return;
  try {
    const a = ac(), len = Math.floor(a.sampleRate * dur);
    const buf = a.createBuffer(1, len, a.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = a.createBufferSource(); src.buffer = buf;
    const filter = a.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
    const g = a.createGain(); g.gain.value = gain;
    src.connect(filter).connect(g).connect(a.destination); src.start();
  } catch { /* see above */ }
}

export const sfx = {
  click: () => tone(660, 0.06, 'triangle', 0.06),
  card: () => { noise(0.12, 0.08, 2400); tone(520, 0.1, 'triangle', 0.07, 780); },
  hit: () => { noise(0.16, 0.16, 500); tone(150, 0.18, 'sawtooth', 0.1, 70); },
  block: () => tone(240, 0.14, 'square', 0.05, 180),
  hurt: () => tone(220, 0.25, 'sawtooth', 0.11, 110),
  coin: () => { tone(1320, 0.09, 'sine', 0.08); tone(1760, 0.16, 'sine', 0.08, null, 0.07); },
  heal: () => [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'sine', 0.07, null, i * 0.09)),
  fire: () => noise(0.35, 0.12, 700),
  turn: () => tone(392, 0.12, 'triangle', 0.08, 523),
  victory: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, null, i * 0.14)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'triangle', 0.1, null, i * 0.18)),
};

export function toggleMute() {
  muted = !muted;
  if (muted && padNodes) { padNodes.forEach(n => { try { n.stop(); } catch {} }); padNodes = null; }
  return muted;
}
export const isMuted = () => muted;

/** Slow two-oscillator pad in D minor; starts on first user gesture. */
export function startAmbience() {
  if (muted || padNodes) return;
  try {
    const a = ac(), g = a.createGain();
    g.gain.value = 0.028; g.connect(a.destination);
    padNodes = [146.83, 220, 293.66].map((f, i) => {
      const o = a.createOscillator(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f;
      const lfo = a.createOscillator(), lg = a.createGain();
      lfo.frequency.value = 0.07 + i * 0.05; lg.gain.value = 1.6;
      lfo.connect(lg).connect(o.frequency); lfo.start(); o.connect(g); o.start();
      return o;
    });
  } catch { /* decoration only */ }
}
