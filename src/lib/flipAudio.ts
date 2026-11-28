/**
 * Synthesised card-flip sound (no audio file): a short band-passed noise swish
 * for the card stock moving through air, plus a soft low thump as it settles.
 */

type WebAudioWindow = Window & { webkitAudioContext?: typeof AudioContext };

const SWISH_GAIN = 0.2;
const THUMP_GAIN = 0.12;
const RETRIGGER_MS = 140;

let ctx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let lastPlayMs = 0;

function getContext(): AudioContext | null {
  if (ctx) return ctx;
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext ?? (window as WebAudioWindow).webkitAudioContext;
  if (!Ctor) return null;
  ctx = new Ctor();
  return ctx;
}

function getNoise(audio: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === audio.sampleRate) return noiseBuffer;
  const length = Math.floor(audio.sampleRate * 0.3);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  noiseBuffer = buffer;
  return buffer;
}

export function playFlipSound(): void {
  const nowMs = performance.now();
  if (nowMs - lastPlayMs < RETRIGGER_MS) return;

  // Browsers block audio until the visitor has interacted with the page
  if (!ctx && "userActivation" in navigator && !navigator.userActivation.hasBeenActive) {
    return;
  }

  const audio = getContext();
  if (!audio) return;
  if (audio.state === "suspended") void audio.resume().catch(() => {});
  if (audio.state === "closed") return;
  lastPlayMs = nowMs;

  const t = audio.currentTime + 0.01;
  // Slight random variation so repeated flips don't sound mechanical
  const pitch = 0.9 + Math.random() * 0.2;

  // Swish: noise through a band-pass that sweeps down as the card falls away
  const noise = audio.createBufferSource();
  noise.buffer = getNoise(audio);
  const band = audio.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 0.9;
  band.frequency.setValueAtTime(3200 * pitch, t);
  band.frequency.exponentialRampToValueAtTime(700 * pitch, t + 0.2);
  const swish = audio.createGain();
  swish.gain.setValueAtTime(0.0001, t);
  swish.gain.exponentialRampToValueAtTime(SWISH_GAIN, t + 0.025);
  swish.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  noise.connect(band).connect(swish).connect(audio.destination);
  noise.start(t);
  noise.stop(t + 0.25);

  // Thump: short falling sine as the card slaps into place
  const osc = audio.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(150 * pitch, t + 0.05);
  osc.frequency.exponentialRampToValueAtTime(65 * pitch, t + 0.14);
  const thump = audio.createGain();
  thump.gain.setValueAtTime(0.0001, t + 0.05);
  thump.gain.exponentialRampToValueAtTime(THUMP_GAIN, t + 0.06);
  thump.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
  osc.connect(thump).connect(audio.destination);
  osc.start(t + 0.05);
  osc.stop(t + 0.2);
}
