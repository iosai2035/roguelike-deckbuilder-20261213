// WebAudio synthesis only: stamp thuds, paper shuffles, coins and bells. No audio files.
let ctx = null;
let muted = false;
export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensure(); if (!ac || muted) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination); osc.start(t); osc.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.08, freq = 1800, delay = 0) {
  const ac = ensure(); if (!ac || muted) return;
  const t = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  const g = ac.createGain(); g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(ac.destination); src.start(t);
}
export const sfx = {
  stamp() { tone(120, 0.16, 'sine', 0.22, 45); noise(0.09, 0.10, 700); },
  paper() { noise(0.14, 0.05, 2600); },
  chain(n) { const step = Math.min(n, 8) * 80; tone(520 + step, 0.14, 'triangle', 0.10); tone(780 + step, 0.18, 'triangle', 0.07, null, 0.05); },
  breakChain() { tone(300, 0.22, 'sawtooth', 0.05, 140); },
  coin() { tone(1180, 0.09, 'square', 0.045); tone(1560, 0.16, 'square', 0.04, null, 0.07); },
  hurt() { tone(190, 0.18, 'sawtooth', 0.09, 90); noise(0.1, 0.06, 500); },
  block() { tone(340, 0.1, 'triangle', 0.09, 240); noise(0.06, 0.04, 1200); },
  bell() { tone(1320, 0.5, 'sine', 0.07); tone(1980, 0.35, 'sine', 0.035, null, 0.02); },
  reward() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'triangle', 0.08, null, i * 0.09)); },
  curse() { tone(220, 0.4, 'sine', 0.08, 110); tone(233, 0.4, 'sine', 0.06, 116, 0.03); },
};
