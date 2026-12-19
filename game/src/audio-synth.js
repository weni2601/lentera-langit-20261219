// LENTERA LANGIT audio: WebAudio synthesis only, no assets. Engine hum
// tracks throttle, chimes for rings and deliveries, thud for impacts.
let ctx = null, engine = null, engineGain = null, muted = false;

export function initAudio() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    engine = ctx.createOscillator(); engine.type = 'sawtooth'; engine.frequency.value = 62;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    engineGain = ctx.createGain(); engineGain.gain.value = 0.0;
    engine.connect(filter).connect(engineGain).connect(ctx.destination);
    engine.start();
  } catch { ctx = null; }
}

export function setEngine(throttle, flying) {
  if (!ctx || !engine) return;
  engine.frequency.value = 52 + throttle * 74;
  engineGain.gain.value = muted || !flying ? 0 : 0.028 + throttle * 0.03;
}

function tone(freq, dur, type = 'sine', gain = 0.09, when = 0) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), gn = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  gn.gain.setValueAtTime(gain, ctx.currentTime + when);
  gn.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + dur);
  o.connect(gn).connect(ctx.destination);
  o.start(ctx.currentTime + when); o.stop(ctx.currentTime + when + dur + 0.02);
}

export const sfx = {
  ring: () => { tone(880, 0.16); tone(1318, 0.22, 'sine', 0.08, 0.08); },
  deliver: () => { tone(659, 0.18); tone(880, 0.18, 'sine', 0.09, 0.1); tone(1174, 0.3, 'sine', 0.09, 0.2); },
  drop: () => tone(392, 0.25, 'triangle', 0.07),
  thud: () => tone(72, 0.32, 'square', 0.12),
  land: () => { tone(523, 0.2); tone(659, 0.2, 'sine', 0.09, 0.14); tone(784, 0.42, 'sine', 0.1, 0.28); },
  click: () => tone(700, 0.06, 'triangle', 0.05),
};

export function toggleMute() { muted = !muted; return muted; }
