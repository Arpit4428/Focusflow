import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../public/audio');
const OUT_FILE = path.join(OUT_DIR, 'soundtrack.wav');

const SAMPLE_RATE = 44100;
const DURATION_SEC = 68.0;
const NUM_SAMPLES = Math.floor(SAMPLE_RATE * DURATION_SEC);

// Warm editorial ambient progression (Dm9 -> Bbmaj7 -> Gm9 -> C6/9)
const CHORDS = [
  [146.83, 220.0, 261.63, 329.63], // Dm9 (D3, A3, C4, E4)
  [116.54, 174.61, 220.0, 261.63], // Bbmaj7 (Bb2, F3, A3, C4)
  [98.0, 174.61, 233.08, 293.66],  // Gm9 (G2, F3, Bb3, D4)
  [130.81, 196.0, 220.0, 293.66],  // C6/9 (C3, G3, A3, D4)
];

const left = new Float32Array(NUM_SAMPLES);
const right = new Float32Array(NUM_SAMPLES);

// Deterministic pseudo-random generator for clean airy texture
let seed = 42197;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 0xffffffff) * 2 - 1;
}

function addTone(startSec, durSec, freq, amp, pan = 0, harmonic = 0.14) {
  const startIdx = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const endIdx = Math.min(NUM_SAMPLES, Math.floor((startSec + durSec) * SAMPLE_RATE));
  const gainL = amp * Math.cos(((pan + 1) * Math.PI) / 4);
  const gainR = amp * Math.sin(((pan + 1) * Math.PI) / 4);
  const attack = Math.min(0.65, durSec * 0.25);

  for (let i = startIdx; i < endIdx; i++) {
    const t = (i - startIdx) / SAMPLE_RATE;
    const norm = t / durSec;
    const env =
      t < attack
        ? Math.sin((t / attack) * (Math.PI / 2))
        : Math.pow(1 - (t - attack) / Math.max(0.001, durSec - attack), 1.6);

    const w = 2 * Math.PI * freq * t;
    const sample =
      (Math.sin(w) + harmonic * Math.sin(w * 2) * Math.exp(-t * 0.9)) * env;
    left[i] += sample * gainL;
    right[i] += sample * gainR;
  }
}

function addBellChime(startSec, freq, amp = 0.085, pan = 0, decay = 2.4) {
  const startIdx = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const endIdx = Math.min(NUM_SAMPLES, Math.floor((startSec + decay + 0.5) * SAMPLE_RATE));
  const gainL = amp * Math.cos(((pan + 1) * Math.PI) / 4);
  const gainR = amp * Math.sin(((pan + 1) * Math.PI) / 4);

  for (let i = startIdx; i < endIdx; i++) {
    const t = (i - startIdx) / SAMPLE_RATE;
    const atk = Math.min(1, t / 0.012);
    const env = atk * Math.exp(-t * (4.2 / decay));
    const sig =
      Math.sin(2 * Math.PI * freq * t) * 0.78 +
      Math.sin(2 * Math.PI * freq * 2 * t) * 0.18 * Math.exp(-t * 3.0) +
      Math.sin(2 * Math.PI * freq * 3 * t) * 0.04 * Math.exp(-t * 6.0);
    left[i] += sig * env * gainL;
    right[i] += sig * env * gainR;
  }
}

function addSoftClick(startSec, amp = 0.06, pan = 0) {
  const startIdx = Math.max(0, Math.floor(startSec * SAMPLE_RATE));
  const len = Math.floor(0.03 * SAMPLE_RATE);
  const endIdx = Math.min(NUM_SAMPLES, startIdx + len);
  const gainL = amp * Math.cos(((pan + 1) * Math.PI) / 4);
  const gainR = amp * Math.sin(((pan + 1) * Math.PI) / 4);

  for (let i = startIdx; i < endIdx; i++) {
    const t = (i - startIdx) / SAMPLE_RATE;
    const f = 920 * Math.exp(-t * 75) + 180;
    const env = Math.exp(-t * 140);
    const sig = Math.sin(2 * Math.PI * f * t) * env;
    left[i] += sig * gainL;
    right[i] += sig * gainR;
  }
}

function addSilkSwell(centerSec, halfWidthSec, amp = 0.045) {
  const startIdx = Math.max(0, Math.floor((centerSec - halfWidthSec) * SAMPLE_RATE));
  const endIdx = Math.min(NUM_SAMPLES, Math.floor((centerSec + halfWidthSec) * SAMPLE_RATE));
  let lp1 = 0;
  let lp2 = 0;

  for (let i = startIdx; i < endIdx; i++) {
    const u = (i - startIdx) / Math.max(1, endIdx - startIdx);
    const env = Math.pow(Math.sin(u * Math.PI), 2);
    const white = rand();
    lp1 = lp1 * 0.96 + white * 0.04;
    lp2 = lp2 * 0.92 + lp1 * 0.08;
    const hp = lp1 - lp2;
    left[i] += hp * env * amp * 4.2;
    right[i] += (lp2 * 0.6 + hp) * env * amp * 4.2;
  }
}

// 1. Lay down warm harmonic pad bed (6.4s bars overlapping slightly)
for (let bar = 0; bar < 11; bar++) {
  const start = bar * 6.0;
  const chord = CHORDS[bar % CHORDS.length];
  chord.forEach((freq, idx) => {
    const pan = (idx - 1.5) * 0.25;
    addTone(start, 6.6, freq, 0.055, pan, 0.12);
    // Warm suboctave support on root note during active showcase scenes
    if (idx === 0 && bar >= 1 && bar <= 9) {
      addTone(start, 6.4, freq * 0.5, 0.045, 0, 0.05);
    }
  });
}

// 2. Subtle organic plucks (minimalist pulse every 1.6s from 6.4s to 60s)
const ARPEGGIO = [523.25, 587.33, 659.25, 440.0, 523.25, 698.46, 659.25, 587.33];
for (let step = 0; step < 34; step++) {
  const t = 6.4 + step * 1.6;
  if (t > 61.5) break;
  const freq = ARPEGGIO[step % ARPEGGIO.length];
  const pan = ((step % 2 === 0 ? -1 : 1) * 0.22);
  addBellChime(t, freq, 0.026, pan, 1.8);
}

// 3. Synchronized Editorial Video Cues
// Scene transitions (10s, 22s, 35s, 49s, 60s)
addBellChime(0.4, 587.33, 0.05, 0, 3.0);
addSilkSwell(10.0, 0.55, 0.04);
addBellChime(10.05, 659.25, 0.045, 0.15, 2.2);

// Scene 2 UI clicks: Subject select (10.9s), Start Session (11.8s), PiP Popout (15.8s)
addSoftClick(10.9, 0.055, -0.15);
addSoftClick(11.8, 0.07, 0.1);
addBellChime(15.8, 880.0, 0.045, 0.35, 1.6);

// Scene 3: Transition + Goal Achieved golden ring completion (29.2s) + task ticks
addSilkSwell(22.0, 0.55, 0.04);
addSoftClick(25.0, 0.05, 0.25);
addSoftClick(27.2, 0.05, 0.25);
addBellChime(29.2, 523.25, 0.055, -0.2, 2.8);
addBellChime(29.26, 659.25, 0.05, 0.0, 2.8);
addBellChime(29.32, 783.99, 0.048, 0.2, 3.0);

// Scene 4: Graphs & Insights transition (35s) + peak bar reveal
addSilkSwell(35.0, 0.55, 0.04);
addBellChime(38.2, 783.99, 0.04, -0.15, 2.0);
addBellChime(43.5, 880.0, 0.038, 0.2, 2.0);

// Scene 5: Calendar & Dark->Light Theme sweep (49s + 54.1s)
addSilkSwell(49.0, 0.55, 0.04);
addSilkSwell(54.1, 0.75, 0.065);
addBellChime(54.15, 1046.5, 0.045, 0.0, 2.5);

// Scene 6: Outro Lockup (60s)
addSilkSwell(60.0, 0.6, 0.045);
addBellChime(60.3, 587.33, 0.055, -0.2, 3.4);
addBellChime(61.1, 880.0, 0.05, 0.2, 3.6);
addBellChime(62.0, 1174.66, 0.042, 0.0, 4.2);

// Master fade-in/fade-out and soft saturation
const fadeInSamples = Math.floor(1.2 * SAMPLE_RATE);
const fadeOutStart = Math.floor((DURATION_SEC - 2.8) * SAMPLE_RATE);
for (let i = 0; i < NUM_SAMPLES; i++) {
  let env = 1.0;
  if (i < fadeInSamples) {
    env = Math.sin((i / fadeInSamples) * (Math.PI / 2));
  } else if (i > fadeOutStart) {
    const r = (i - fadeOutStart) / Math.max(1, NUM_SAMPLES - fadeOutStart);
    env = Math.cos(r * (Math.PI / 2));
  }
  left[i] = Math.tanh(left[i] * env * 1.15) * 0.82;
  right[i] = Math.tanh(right[i] * env * 1.15) * 0.82;
}

// Write 16-bit Stereo PCM WAV
fs.mkdirSync(OUT_DIR, { recursive: true });
const dataByteLength = NUM_SAMPLES * 4;
const buffer = Buffer.alloc(44 + dataByteLength);

buffer.write('RIFF', 0);
buffer.writeUInt32LE(36 + dataByteLength, 4);
buffer.write('WAVE', 8);
buffer.write('fmt ', 12);
buffer.writeUInt32LE(16, 16); // PCM chunk size
buffer.writeUInt16LE(1, 20);  // PCM format
buffer.writeUInt16LE(2, 22);  // Stereo
buffer.writeUInt32LE(SAMPLE_RATE, 24);
buffer.writeUInt32LE(SAMPLE_RATE * 4, 28); // Byte rate
buffer.writeUInt16LE(4, 32);  // Block align
buffer.writeUInt16LE(16, 34); // Bits per sample
buffer.write('data', 36);
buffer.writeUInt32LE(dataByteLength, 40);

let offset = 44;
for (let i = 0; i < NUM_SAMPLES; i++) {
  const l = Math.max(-1, Math.min(1, left[i]));
  const r = Math.max(-1, Math.min(1, right[i]));
  buffer.writeInt16LE(Math.round(l * 32767), offset);
  buffer.writeInt16LE(Math.round(r * 32767), offset + 2);
  offset += 4;
}

fs.writeFileSync(OUT_FILE, buffer);
console.log(`Generated ${OUT_FILE} (${(buffer.length / 1024 / 1024).toFixed(2)} MB, ${DURATION_SEC}s @ ${SAMPLE_RATE}Hz)`);
