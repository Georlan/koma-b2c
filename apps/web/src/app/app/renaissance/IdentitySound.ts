// Original procedural signal. The three gestures share a mallet timbre in the same A-major palette as the feed.
export const CUE_RATE = 48000;
const CUES = {
  save: [[0, 659.26, .07, .12], [.054, 880, .09, .18]],
  cart: [[0, 440, .085, .095], [.065, 554.37, .075, .115], [.119, 659.26, .075, .15]],
  award: [[0, 554.37, .069, .15], [.105, 659.26, .084, .20], [.27, 880, .103, .42]],
} as const;
export type Cue = keyof typeof CUES;

export function renderCue(key: Cue) {
  const notes = CUES[key];
  const length = Math.ceil(CUE_RATE * Math.max(...notes.map(([start, , , duration]) => start + duration)));
  const chime = new Float32Array(length);
  const contact = new Float32Array(length);
  for (const [start, hz, level, duration] of notes) {
    const offset = Math.round(start * CUE_RATE);
    const n = Math.round(duration * CUE_RATE);
    for (let i = 0; i < n; i++) {
      const t = i / CUE_RATE;
      const phase = t * hz * 2 * Math.PI;
      const envelope = level * Math.min(1, t / .003, (duration - t) / .01) * Math.exp(-5.6 * t / duration);
      chime[offset + i] += envelope * (Math.sin(phase) + .18 * Math.sin(2 * phase) + .08 * Math.sin(3.01 * phase));
    }
  }
  // A short wooden contact: the basket settles or the stamp lands (52% of the 520ms keyframe).
  const landing = key === 'award' ? .270 : key === 'cart' ? .119 : .054;
  const offset = Math.round(landing * CUE_RATE);
  for (let i = 0; i < CUE_RATE * .075; i++) {
    const t = i / CUE_RATE;
    const phase = 2 * Math.PI * t * (key === 'cart' ? 260 : 329.63);
    contact[offset + i] = .076 * Math.min(1, t / .001) * Math.exp(-95 * t) * (Math.sin(phase) + .3 * Math.sin(2.6 * phase));
  }
  const mix = chime.map((sample, i) => sample + contact[i]);
  return { chime, contact, mix };
}

let active: AudioBufferSourceNode | null = null;
let context: AudioContext | undefined;
const cache = new Map<Cue, AudioBuffer>();

/** Call only on an opted-in, confirmed interaction. No timers or remote requests can replay a missed cue. */
export function playCue(key: Cue) {
  if (typeof AudioContext === 'undefined' || document.hidden) return;
  try {
    const engine = context ??= new AudioContext();
    if (engine.state === 'suspended') void engine.resume().catch(() => undefined);
    if (!cache.has(key)) {
      const samples = renderCue(key).mix;
      const buffer = engine.createBuffer(1, samples.length, CUE_RATE);
      buffer.copyToChannel(samples, 0);
      cache.set(key, buffer);
    }
    active?.stop();
    const voice = engine.createBufferSource();
    voice.buffer = cache.get(key)!;
    voice.connect(engine.destination);
    active = voice;
    voice.onended = () => {
      voice.disconnect();
      if (active === voice) {
        active = null;
        void engine.suspend().catch(() => undefined);
      }
    };
    voice.start();
  } catch {
    // Optional audio must not block a visit, order or accessibility feedback.
  }
}
