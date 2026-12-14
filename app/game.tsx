"use client";
import { useEffect, useRef, useState } from "react";
import { difficulty, duration, type Kind, points, Round } from "../lib/game";
import { type Entry, personalScores, savePersonal } from "../lib/ranks";
import { bird } from "./art";
import { Sound } from "./audio";
import { Board, Publish } from "./board";
import { Dojo } from "./dojo";
import { play } from "./play";

type Mode = "board" | "menu" | "playing" | "paused" | "guide" | "finished";

const icons = {
  trophy: (
    <>
      <path
        fill="#ffd22a"
        stroke="#fe9c13"
        d="M6 4H2q0 8 7 8m9-8h4q0 8-7 8M5 2h14q0 12-6 13v3h4v3H7v-3h4v-3Q5 14 5 2Z"
      />
      <path fill="#fff6ae" d="m12 4 1 2 2 .5-1.5 1.6.5 2.4-2-1.2-2 1.2.5-2.4L9 6.5l2-.5Z" />
    </>
  ),
  sound: (
    <>
      <path d="M2 9H6L12 4V20L6 15H2Z" />
      <path
        d="M16 8Q20 12 16 16M19 5Q26 12 19 19"
        stroke="currentColor"
        strokeWidth="2.2"
        fill="none"
      />
    </>
  ),
  mute: (
    <>
      <path d="M2 9H6L12 4V20L6 15H2Z" />
      <path d="m16 9 6 6m0-6-6 6" stroke="currentColor" strokeWidth="2.5" />
    </>
  ),
  expand: (
    <path
      d="M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14"
      stroke="currentColor"
      strokeWidth="3"
      fill="none"
    />
  ),
  shrink: (
    <path
      d="M9 3V9H3M21 9H15V3M15 21V15H21M3 15H9V21"
      stroke="currentColor"
      strokeWidth="3"
      fill="none"
    />
  ),
  play: <path d="M5 3Q5 0 8 2L22 11Q24 12 22 14L8 22Q5 24 5 21Z" />,
  pause: <path d="M5 3H10V21H5ZM14 3H19V21H14Z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" stroke="currentColor" fill="none" strokeWidth="2.5" />
      <path d="M12 6V12L16 14" stroke="currentColor" fill="none" strokeWidth="2.5" />
    </>
  ),
};
function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[name]}
    </svg>
  );
}

function Guide() {
  return (
    <>
      <h2>How to play</h2>
      <p>
        60 seconds. Drag through birds to roast them. Keep your finger down between strikes. Dodge
        the bats!
      </p>
      <div className="list">
        {Object.entries(points).map(([kind, value]) => (
          <div key={kind}>
            <canvas
              width="160"
              height="120"
              ref={(el) => {
                const c = el?.getContext("2d");
                if (c) {
                  c.resetTransform();
                  c.clearRect(0, 0, 160, 120);
                  c.translate(80, 65);
                  bird(c, kind as Kind, 0);
                }
              }}
            />
            {kind}
            <span className={value < 0 ? "bad" : ""}>
              {value > 0 ? "+" : ""}
              {value}
            </span>
          </div>
        ))}
      </div>
      <p>
        Slice a flock in one quick stroke for a combo. The pace picks up until the final 10-second
        rush!
      </p>
    </>
  );
}

function loadBest() {
  try {
    const value = Number(localStorage.getItem("chicken-best"));
    return Number.isSafeInteger(value) && value > 0 && value < 1000000 ? value : 0;
  } catch {
    return 0;
  }
}

export function Game({ globalLeaderboard = false }: { globalLeaderboard?: boolean }) {
  const [mode, setMode] = useState<Mode>("menu");
  const [local, setLocal] = useState<Entry[]>([]);
  const [shared, setShared] = useState<Entry[] | null>(null);
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState<Entry | null>(null);
  const [sound] = useState(() => new Sound());
  const [muted, mute] = useState(false);
  const [best, setBest] = useState(0);
  const [full, setFull] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const [round, setRound] = useState(() => new Round());
  const [hud, setHud] = useState({ score: 0, time: duration });
  const surface = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    setBest(loadBest());
    setLocal(personalScores());
    setCanExpand(document.fullscreenEnabled);
    function update() {
      setFull(!!document.fullscreenElement);
    }
    document.addEventListener("fullscreenchange", update);
    return () => {
      document.removeEventListener("fullscreenchange", update);
      void sound.context?.close();
    };
  }, [sound]);
  useEffect(() => {
    if (mode !== "playing" || !surface.current) return;
    return play(
      surface.current,
      round,
      sound,
      () => {
        setHud({ time: Math.ceil(round.time), score: round.score });
        if (round.time === 0) {
          if (round.score > 0) {
            const entry = {
              name: "YOU",
              score: round.score,
              combo: round.longest,
              birds: round.sliced,
            };
            setResult(entry);
            setLocal(savePersonal(entry));
          }
          const record = Math.max(best, round.score, loadBest());
          setBest(record);
          try {
            localStorage.setItem("chicken-best", String(record));
          } catch {
            /* Session record remains in React state. */
          }
          sound.tone(520, 1040, 0.5);
          setMode("finished");
        }
      },
      () => setMode("paused"),
    );
  }, [mode, round, sound, best]);
  function begin() {
    sound.unlock();
    sound.tone(410, 820, 0.25);
    if (mode !== "paused") {
      setRound(new Round());
      setResult(null);
      setShared(null);
      setNotice("");
      setHud({ score: 0, time: duration });
    }
    setMode("playing");
  }
  const playing = mode === "playing";
  const pace = difficulty(hud.time);
  const home = mode === "menu";
  return (
    <main>
      <Dojo />
      <div className="petals" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => (
          <i
            key={String(i * 37)}
            style={{
              left: `${(i * 37) % 97}%`,
              animationDelay: `${-i * 3.7}s`,
              animationDuration: `${8 + (i % 7)}s`,
            }}
          />
        ))}
      </div>
      {playing && (
        <canvas className="field" ref={surface} aria-label="Swipe through birds and avoid bats" />
      )}
      {(home || playing) && (
        <header>
          <div className="badge">
            {!playing && <Icon name="trophy" />}
            <div>
              <small>{playing ? "SCORE" : "BEST"}</small>
              {playing ? hud.score : best}
            </div>
          </div>
          {playing && (
            <div className={pace.stage === 3 ? "timer urgent" : "timer"}>
              <Icon name="clock" />
              {hud.time}
              <span key={pace.label} className="pace" data-stage={pace.stage} aria-live="polite">
                {pace.label}
              </span>
            </div>
          )}
          <nav>
            <button
              type="button"
              className="circle"
              aria-label={muted ? "Enable sound" : "Mute sound"}
              onClick={() => {
                sound.muted = !muted;
                mute(!muted);
                sound.unlock();
                sound.tone(600, 850, 0.15);
              }}
            >
              <Icon name={muted ? "mute" : "sound"} />
            </button>
            {playing ? (
              <button
                type="button"
                className="circle"
                aria-label="Pause"
                onPointerDown={(e) => {
                  if (e.pointerType === "touch") {
                    e.preventDefault();
                    setMode("paused");
                  }
                }}
                onClick={() => setMode("paused")}
              >
                <Icon name="pause" />
              </button>
            ) : (
              canExpand && (
                <button
                  type="button"
                  className="circle"
                  aria-label={full ? "Exit fullscreen" : "Fullscreen"}
                  onClick={async () => {
                    try {
                      if (full) await document.exitFullscreen();
                      else await document.documentElement.requestFullscreen();
                    } catch {
                      setCanExpand(false);
                    }
                  }}
                >
                  <Icon name={full ? "shrink" : "expand"} />
                </button>
              )
            )}
          </nav>
        </header>
      )}
      {home && (
        <section className="menu">
          <h1>Chicken Ninja</h1>
          <button type="button" className="action" onClick={begin}>
            <Icon name="play" />
            Play
          </button>
          <div className="links">
            <button type="button" className="help" onClick={() => setMode("board")}>
              <Icon name="trophy" />
              Leaderboard
            </button>
            <button type="button" className="help" onClick={() => setMode("guide")}>
              <span>?</span>How to play
            </button>
          </div>
        </section>
      )}
      {!home && !playing && (
        <section className="shade">
          <div className="card">
            {mode === "board" ? (
              <>
                {notice && <p>{notice}</p>}
                <Board local={local} shared={shared} globalLeaderboard={globalLeaderboard} />
              </>
            ) : mode === "guide" ? (
              <Guide />
            ) : (
              <>
                <h2>{mode === "paused" ? "Paused" : "Time’s up!"}</h2>
                <div className="total">{hud.score}</div>
                <p>
                  {round.sliced} roasted · {round.longest}× best combo
                </p>
                {mode === "finished" && (
                  <>
                    <p>Best score &nbsp; {best}</p>
                    {globalLeaderboard && result && (
                      <Publish
                        result={result}
                        posted={(rows, placed) => {
                          setShared(rows);
                          setNotice(
                            placed ? "You made the top 10!" : "Outside the top 10 this time.",
                          );
                          setMode("board");
                        }}
                      />
                    )}
                    <button className="back" type="button" onClick={() => setMode("board")}>
                      <Icon name="trophy" /> Leaderboard
                    </button>
                  </>
                )}
              </>
            )}
            <button type="button" className="action" onClick={begin}>
              <Icon name="play" />
              {mode === "paused" ? "Resume" : mode === "finished" ? "Play again" : "Play"}
            </button>
            <button
              type="button"
              className="back"
              onClick={() => {
                setMode("menu");
                setNotice("");
                setShared(null);
              }}
            >
              Main menu
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
