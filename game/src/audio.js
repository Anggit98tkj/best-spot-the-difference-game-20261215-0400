// Synthesized sound for Lantern Twins: no audio files, every cue is a few
// WebAudio oscillators shaped by an envelope. A find chimes higher as the
// combo grows, a miss thuds, a hint sparkles, and clearing a scene plays a
// short lantern-lit arpeggio.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type, gain, slideTo) {
  const ac = audio();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export function playFind(combo) {
  const base = PENTA[Math.min(combo, PENTA.length - 1)];
  tone(base, 0, 0.34, "sine", 0.16);
  tone(base * 2, 0.02, 0.22, "triangle", 0.05);
  tone(base * 1.5, 0.07, 0.3, "sine", 0.09);
}

export function playMiss() {
  tone(150, 0, 0.22, "triangle", 0.14, 92);
  tone(75, 0, 0.26, "sine", 0.12, 55);
}

export function playHint() {
  [1567.98, 2093.0, 2637.02].forEach((f, i) => tone(f, i * 0.07, 0.28, "sine", 0.07));
}

export function playClick() {
  tone(880, 0, 0.07, "triangle", 0.06);
}

export function playTick() {
  tone(1174.66, 0, 0.05, "square", 0.025);
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51].forEach((f, i) =>
    tone(f, i * 0.11, 0.5, "triangle", 0.12));
  tone(261.63, 0, 1.1, "sine", 0.08);
  tone(392.0, 0.22, 0.9, "sine", 0.06);
}

export function playLose() {
  [392.0, 329.63, 261.63, 196.0].forEach((f, i) => tone(f, i * 0.16, 0.42, "triangle", 0.11));
}
