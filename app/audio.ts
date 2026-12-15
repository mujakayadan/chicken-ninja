import type { Hit, Kind } from "../lib/game";

// Each syllable specifies onset, duration, pitch contour and vocal resonance.
type Syllable = [number, number, number[], number];
const calls: Record<Kind, Syllable[]> = {
  chicken: [
    [0, 0.1, [430, 760, 300], 1500],
    [0.13, 0.09, [420, 680, 260], 1600],
    [0.27, 0.27, [400, 870, 740, 320], 1450],
  ],
  duck: [
    [0, 0.2, [250, 370, 190, 158], 1030],
    [0.23, 0.24, [250, 335, 188, 128], 930],
  ],
  goose: [
    [0, 0.36, [190, 340, 305, 310, 175], 810],
    [0.39, 0.18, [230, 276, 168], 850],
  ],
  turkey: Array.from({ length: 6 }, (_, i) => [i * 0.082, 0.115, [185, 420 - i * 19, 180], 1120]),
  parrot: [
    [0, 0.19, [620, 940, 1460], 2300],
    [0.22, 0.26, [1330, 820, 1110, 480], 1940],
  ],
  puffin: [
    [0, 0.15, [280, 510, 285], 800],
    [0.16, 0.2, [280, 450, 220], 760],
  ],
  owl: [
    [0, 0.32, [340, 440, 386, 349], 410],
    [0.39, 0.29, [295, 365, 327], 360],
  ],
  bat: [
    [0, 0.09, [1660, 2100, 870], 2800],
    [0.12, 0.1, [1800, 1210], 2400],
  ],
};
export class Sound {
  context?: AudioContext;
  private output?: GainNode;
  private silent = false;
  private nextCall = 0;
  private nextCheer = 0;
  get muted() {
    return this.silent;
  }
  set muted(value: boolean) {
    this.silent = value;
    if (this.output) this.output.gain.value = value ? 0 : 1;
  }
  unlock() {
    if (!window.AudioContext || this.muted) return;
    this.context ??= new AudioContext();
    if (!this.output) {
      this.output = this.context.createGain();
      this.output.connect(this.context.destination);
    }
    if (this.context.state === "suspended") void this.context.resume();
  }
  tone(
    from: number,
    to: number,
    length: number,
    delay = 0,
    type: OscillatorType = "sine",
    volume = 0.09,
  ) {
    const ctx = this.context;
    if (!ctx || !this.output || this.muted) return;
    const start = ctx.currentTime + delay;
    const wave = ctx.createOscillator(),
      gain = ctx.createGain();
    wave.type = type;
    wave.frequency.setValueAtTime(from, start);
    wave.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    wave.connect(gain).connect(this.output);
    wave.start(start);
    wave.stop(start + length);
  }

  private voice([delay, length, pitches, resonance]: Syllable, volume = 0.13) {
    const ctx = this.context;
    if (!ctx || !this.output || this.muted) return;
    const wave = ctx.createOscillator(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    const start = ctx.currentTime + delay;
    wave.type = resonance < 500 ? "sine" : "sawtooth";
    pitches.forEach((pitch, i) => {
      const time = start + (length * i) / (pitches.length - 1);
      if (i === 0) wave.frequency.setValueAtTime(pitch, time);
      else wave.frequency.exponentialRampToValueAtTime(pitch, time);
    });
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(resonance, start);
    filter.frequency.exponentialRampToValueAtTime(resonance * 0.81, start + length);
    filter.Q.value = 2;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + length * 0.16);
    gain.gain.linearRampToValueAtTime(volume * 0.68, start + length * 0.65);
    gain.gain.linearRampToValueAtTime(0, start + length);
    wave.connect(filter).connect(gain).connect(this.output);
    wave.start(start);
    wave.stop(start + length);
  }
  call(kind: Kind) {
    const ctx = this.context;
    if (!ctx || this.muted || ctx.currentTime < this.nextCall) return;
    this.nextCall = ctx.currentTime + 1.25 + Math.random() * 1.35;
    for (const syllable of calls[kind]) this.voice(syllable, kind === "owl" ? 0.045 : 0.15);
  }
  react(hits: Hit[]) {
    const ctx = this.context;
    if (!ctx || this.muted) return;
    const last = hits.at(-1);
    if (!last) return;
    const now = ctx.currentTime;
    if (hits.some((hit) => hit.kind === "bat")) {
      this.nextCall = now + 1;
      this.nextCheer = now + 0.75;
      this.tone(145, 47, 0.28, 0, "triangle", 0.19);
      this.voice([0.02, 0.2, [1750, 2100, 820, 320], 2250], 0.14);
      this.tone(210, 77, 0.36, 0.14, "sawtooth", 0.075);
      this.tone(83, 42, 0.27, 0.32, "sine", 0.1);
      return;
    }
    this.tone(1600, 100, 0.12, 0, "triangle");
    const pitch = Math.min(1600, 620 * 1.122 ** (last.combo - 1));
    this.tone(pitch, pitch * 1.18, 0.24, 0.02);
    if (last.combo < 3 || now < this.nextCheer) return;
    this.nextCheer = now + 1.25;
    this.nextCall = now + 1.35;
    const base = Math.random() < 0.5 ? 330 : 390;
    for (const ratio of [1, 1.25, 1.5]) {
      const f = ratio * base;
      this.voice([0.05 * ratio, 0.25, [f * 0.7, f * 1.6, f * 1.35], f * 1.5], 0.086);
      this.voice([0.2 * ratio, 0.45, [f, f * 1.85, f * 1.72, f * 0.96], f * 1.78], 0.098);
    }
  }
}
