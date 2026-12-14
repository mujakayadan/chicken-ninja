import { useEffect, useRef, useState } from "react";
import { type Entry, readEntries } from "../lib/ranks";

export function Board({
  local,
  shared,
  globalLeaderboard,
}: {
  local: Entry[];
  shared: Entry[] | null;
  globalLeaderboard: boolean;
}) {
  const [global, setGlobal] = useState(shared);
  const [online, setOnline] = useState(globalLeaderboard && !!shared);
  const [status, setStatus] = useState("Loading scores…");
  useEffect(() => {
    if (!online || global) return;
    const controller = new AbortController();
    fetch("/api/leaderboard", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw Error("offline");
        setGlobal(readEntries(await response.json()));
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setStatus("Global scores are unavailable. Try the device board.");
      });
    return () => controller.abort();
  }, [online, global]);
  const entries = online ? global : local;
  const slots = entries?.map((entry, i) => ({ ...entry, rank: i + 1 }));
  return (
    <>
      <h2>Leaderboard</h2>
      <div className="tabs">
        <button type="button" aria-pressed={!online} onClick={() => setOnline(false)}>
          This device
        </button>
        {globalLeaderboard && (
          <button type="button" aria-pressed={online} onClick={() => setOnline(true)}>
            Global
          </button>
        )}
      </div>
      {!entries ? (
        <p>{status}</p>
      ) : !entries.length ? (
        <p>No scores yet. Finish a round with a positive score to get on the board!</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Player</th>
              <th>Combo</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {slots?.map((row) => (
              <tr key={row.rank}>
                <td>{row.rank}</td>
                <td>{row.name}</td>
                <td>{row.combo}×</td>
                <td>{row.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

export function Publish({
  result,
  posted,
}: {
  result: Entry;
  posted: (rows: Entry[], placed: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "failed">("idle");
  const pending = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      pending.current?.abort();
    },
    [],
  );
  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        if (state === "sending") return;
        setState("sending");
        const controller = new AbortController();
        pending.current = controller;
        try {
          const response = await fetch("/api/leaderboard", {
            method: "POST",
            signal: controller.signal,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...result, name }),
          });
          if (!response.ok) throw Error("offline");
          const data = await response.json();
          if (!controller.signal.aborted) posted(readEntries(data.entries), data.placed);
        } catch {
          if (!controller.signal.aborted) setState("failed");
        }
      }}
    >
      <label htmlFor="initials">Post initials and score to the global top 10</label>
      <div>
        <input
          id="initials"
          autoComplete="off"
          placeholder="AAA"
          value={name}
          onChange={(e) =>
            setName(
              e.target.value
                .toUpperCase()
                .replace(/[^A-Z0-9]/g, "")
                .slice(0, 3),
            )
          }
          required
          pattern="[A-Z0-9]{3}"
          maxLength={3}
        />
        <button type="submit" disabled={name.length !== 3 || state === "sending"}>
          {state === "sending" ? "Posting…" : "Post score"}
        </button>
      </div>
      {state === "failed" && <p role="alert">Couldn’t post. Your local result is still here.</p>}
    </form>
  );
}
