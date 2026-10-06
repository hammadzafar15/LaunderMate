"use client";

/**
 * Tiny UI sounds, synthesised with Web Audio (no audio files).
 * Browsers only allow audio after a tap, so `unlockSound()` is called from the tap that
 * places an order; if audio was never unlocked, every sound here is silently skipped.
 */
let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

/** Call from a tap handler so later sounds are allowed to play. */
export function unlockSound() {
  const a = audio();
  if (!a) return;
  if (a.state === "suspended") void a.resume();
  // A silent blip completes the unlock on iOS Safari.
  const o = a.createOscillator();
  const g = a.createGain();
  g.gain.value = 0;
  o.connect(g).connect(a.destination);
  o.start();
  o.stop(a.currentTime + 0.01);
}

function ready(): AudioContext | null {
  const a = ctx; // never create a context here: without a tap it could not play anyway
  return a && a.state === "running" ? a : null;
}

/** One soft, rounded note: quick attack, gentle exponential decay. */
function note(a: AudioContext, freq: number, at: number, { gain = 0.05, decay = 0.5, type = "sine" as OscillatorType } = {}) {
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  o.connect(g).connect(a.destination);
  o.start(at);
  o.stop(at + decay + 0.05);
}

/** The hanger catching the string: a muted wooden "tock". */
export function playTagCatch() {
  const a = ready();
  if (!a) return;
  const t = a.currentTime;
  // Body: a low pluck that drops slightly in pitch.
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = "triangle";
  o.frequency.setValueAtTime(320, t);
  o.frequency.exponentialRampToValueAtTime(190, t + 0.09);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.09, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + 0.2);
  // Tap: a very short band of noise for the contact.
  const len = Math.floor(a.sampleRate * 0.03);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
  const n = a.createBufferSource();
  const f = a.createBiquadFilter();
  const ng = a.createGain();
  n.buffer = buf;
  f.type = "bandpass";
  f.frequency.value = 1800;
  f.Q.value = 1.2;
  ng.gain.value = 0.05;
  n.connect(f).connect(ng).connect(a.destination);
  n.start(t);
}

/** "Pickup scheduled": two soft bell notes, a major third apart. */
export function playScheduled() {
  const a = ready();
  if (!a) return;
  const t = a.currentTime + 0.01;
  note(a, 1046.5, t, { gain: 0.045, decay: 0.55 }); // C6
  note(a, 2093, t, { gain: 0.008, decay: 0.3 }); // its octave, for a little shine
  note(a, 1318.5, t + 0.11, { gain: 0.05, decay: 0.9 }); // E6
  note(a, 2637, t + 0.11, { gain: 0.008, decay: 0.4 });
}
