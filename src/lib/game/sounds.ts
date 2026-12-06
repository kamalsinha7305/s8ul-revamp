/**
 * Tiny synthesized UI sounds (no audio files). Muted unless the visitor turns sound on.
 */
export type Sfx = "hover" | "click" | "unlock" | "live" | "error" | "godmode" | "launch";

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number, slideTo?: number) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + start;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** Filtered white noise: the roar of an engine. */
function rumble(start: number, dur: number, vol: number) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + start;
  const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(300, t);
  filter.frequency.exponentialRampToValueAtTime(1800, t + dur * 0.6);
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + dur * 0.35);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t);
  src.stop(t + dur);
}

export function playSfx(kind: Sfx) {
  switch (kind) {
    case "hover":
      tone(1900, 0, 0.035, "square", 0.012);
      break;
    case "click":
      tone(700, 0, 0.07, "square", 0.03, 1400);
      break;
    case "unlock":
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.075, 0.16, "triangle", 0.06));
      break;
    case "live":
      tone(880, 0, 0.12, "sine", 0.05);
      tone(1320, 0.13, 0.18, "sine", 0.05);
      break;
    case "error":
      tone(220, 0, 0.18, "sawtooth", 0.03, 110);
      break;
    case "godmode":
      [392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, i * 0.06, 0.22, "square", 0.035));
      break;
    case "launch":
      // Countdown blips, then ignition and a rising whoosh.
      [0, 0.4, 0.8].forEach((s) => tone(660, s, 0.09, "square", 0.025));
      tone(1320, 1.2, 0.16, "square", 0.03);
      rumble(1.15, 2.2, 0.09);
      tone(90, 1.2, 1.8, "sawtooth", 0.025, 520);
      break;
  }
}
