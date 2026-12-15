import { Round } from "../lib/game";
import { effect, reaction } from "./art";
import { Sound } from "./audio";

function sliceBat() {
  const round = new Round();
  round.birds = [{ kind: "bat", x: 70, y: 80, origin: 70, phase: 0, speed: 1, radius: 20 }];
  const [hit] = round.slice({ x: 30, y: 80 }, { x: 110, y: 80 });
  if (!hit) throw new Error("Expected the swipe to hit the bat");
  return hit;
}

function canvas() {
  const addColorStop = vi.fn();
  const pen = {
    arc: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    createRadialGradient: vi.fn(() => ({ addColorStop })),
    fill: vi.fn(),
    fillRect: vi.fn(),
    fillText: vi.fn(),
    lineTo: vi.fn(),
    moveTo: vi.fn(),
    restore: vi.fn(),
    rotate: vi.fn(),
    save: vi.fn(),
    scale: vi.fn(),
    stroke: vi.fn(),
    strokeText: vi.fn(),
    translate: vi.fn(),
  };
  return { pen, c: pen as unknown as CanvasRenderingContext2D };
}

describe("Bat impact", () => {
  it("draws the violet impact and shows the actual loss", () => {
    const hit = sliceBat();
    const { pen, c } = canvas();
    effect(c, hit, false);
    reaction(c, hit, 390, 844, false);
    expect(pen.arc).toHaveBeenCalledTimes(2);
    expect(pen.fill).toHaveBeenCalled();
    expect(pen.fillRect).toHaveBeenCalledWith(0, 0, 390, 844);
    expect(pen.fillText).toHaveBeenCalledWith("BAT HIT  −50", 0, 0);
  });

  it("keeps the warning without moving shards or a screen pulse in reduced-motion mode", () => {
    const { pen, c } = canvas();
    const hit = sliceBat();
    effect(c, hit, true);
    reaction(c, hit, 390, 844, true);
    expect(pen.arc).toHaveBeenCalledTimes(2);
    expect(pen.fill).not.toHaveBeenCalled();
    expect(pen.fillRect).not.toHaveBeenCalled();
    expect(pen.fillText).toHaveBeenCalledWith("BAT HIT  −50", 0, 0);
  });
  it("plays a falling bass hit and stays silent when muted", () => {
    const sound = new Sound();
    sound.context = { currentTime: 1 } as AudioContext;
    const tone = vi.spyOn(sound, "tone");

    sound.react([sliceBat()]);
    expect(tone).toHaveBeenNthCalledWith(1, 145, 47, 0.28, 0, "triangle", 0.19);
    expect(tone).toHaveBeenCalledTimes(3);

    tone.mockClear();
    sound.muted = true;
    sound.react([sliceBat()]);
    expect(tone).not.toHaveBeenCalled();
  });
});
