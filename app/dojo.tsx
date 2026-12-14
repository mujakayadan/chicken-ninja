import { useEffect, useState } from "react";

function Door({ right = false }: { right?: boolean }) {
  return (
    <div className={right ? "door right" : "door"}>
      <div className="crest">
        <svg viewBox="0 0 200 200" fill="currentColor" aria-hidden="true">
          <circle cx="100" cy="100" r="94" fill="#201733" stroke="currentColor" strokeWidth="6" />
          <circle
            cx="100"
            cy="100"
            r="85"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="2 5"
          />
          <path
            d="M93 65C55 37 84 31 92 49C97 12 131 22 112 51C144 33 140 65 111 66Z"
            fill="#ff4a2d"
          />
          <path d="M22 93L54 108Q63 64 100 68Q137 64 146 108L178 93L151 133L138 127Q103 185 62 127L49 133Z" />
          <path fill="#24152c" d="M49 90Q100 105 151 90L144 121Q100 138 56 121Z" />
          <path d="M66 100L92 108Q70 126 66 100M134 100L108 108Q130 126 134 100" />
          <path d="M100 115L115 126L100 140L85 126Z" fill="#ff592e" />
        </svg>
      </div>
    </div>
  );
}
export function Dojo() {
  const [visible, show] = useState(true);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) show(false);
    const timer = setTimeout(() => show(false), 2350);
    return () => clearTimeout(timer);
  }, []);
  if (!visible) return null;
  return (
    <button
      type="button"
      aria-label="Skip dojo opening"
      className="dojo"
      onClick={() => show(false)}
    >
      <Door />
      <Door right />
      <span className="flash" />
      <span className="skip">Skip opening ›</span>
    </button>
  );
}
