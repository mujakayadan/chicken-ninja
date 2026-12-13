import type { Kind } from "../lib/game";

const calls: Record<Kind, number[]> = {
  chicken: [560, 460, 760],
  duck: [330, 300],
  goose: [245, 290],
  turkey: [360, 280, 390, 295, 380],
  bat: [1450, 1810],
};
export class Sound {
  context?: AudioContext;
  muted = false;
  unlock() {
    if (!window.AudioContext || this.muted) return;
    this.context ??= new AudioContext();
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
    if (!ctx || this.muted) return;
    const start = ctx.currentTime + delay;
    const wave = ctx.createOscillator(),
      gain = ctx.createGain();
    wave.type = type;
    wave.frequency.setValueAtTime(from, start);
    wave.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    wave.connect(gain).connect(ctx.destination);
    wave.start(start);
    wave.stop(start + length);
  }
  call(kind: Kind) {
    const step = kind === "turkey" ? 0.067 : kind === "goose" ? 0.21 : 0.115;
    calls[kind].forEach((f, i) => {
      this.tone(f, f * 0.52, step * 1.45, i * step, "triangle");
      this.tone(f * 1.8, f * 0.93, step, i * step, "sawtooth", 0.019);
    });
  }
  hit(combo: number) {
    if (!combo) {
      this.tone(164, 42, 0.38, 0, "sawtooth");
      return;
    }
    this.tone(1600, 100, 0.12, 0, "triangle");
    this.tone(660, 880 + combo * 80, 0.26, 0.04);
  }
}
