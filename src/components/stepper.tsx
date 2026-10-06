"use client";

import { Icon } from "./icons";
import { C } from "./ui";

/** 108 × 44 stepper: outline "Add" at zero, Ink − n + after the first tap (DS 05). */
export function Stepper({ n, name, onInc, onDec }: { n: number; name: string; onInc: () => void; onDec: () => void }) {
  if (n === 0)
    return (
      <button
        type="button"
        onClick={onInc}
        aria-label={`Add ${name}`}
        style={{ color: C.ink, flexShrink: 0, height: 44, width: 108, borderRadius: 999, border: `1.5px solid ${C.ink}`, background: C.white, fontSize: 14, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, cursor: "pointer" }}
      >
        <Icon name="add" size={16} stroke={2.6} />
        Add
      </button>
    );
  return (
    <span className="lm-settle" style={{ flexShrink: 0, width: 108, height: 44, borderRadius: 999, background: C.ink, color: C.white, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <button type="button" onClick={onDec} aria-label={`Remove one ${name}`} style={{ width: 40, height: 44, border: 0, padding: "0 0 0 4px", background: "transparent", color: C.white, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
        <Icon name="remove" size={16} stroke={2.6} />
      </button>
      <span aria-live="polite" style={{ fontSize: 16, fontWeight: 800 }}>
        <span key={n} className="lm-bump">
          {n}
        </span>
      </span>
      <button type="button" onClick={onInc} aria-label={`Add one more ${name}`} disabled={n >= 99} style={{ width: 40, height: 44, border: 0, padding: "0 4px 0 0", background: "transparent", color: C.white, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
        <Icon name="add" size={16} stroke={2.6} />
      </button>
    </span>
  );
}
