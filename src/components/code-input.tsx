"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import { C } from "./ui";

export type CodeState = "idle" | "error" | "expired";

/** Six code boxes backed by one real input (so paste and SMS/email autofill work). */
export function CodeInput({ value, onChange, state = "idle", variant = "page", autoFocus = true, onComplete }: {
  value: string;
  onChange: (v: string) => void;
  state?: CodeState;
  variant?: "page" | "sheet";
  autoFocus?: boolean;
  onComplete?: (code: string) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);

  return (
    <div style={{ position: "relative" }}>
      <div role="group" aria-label="6-digit code" className={state === "error" ? "lm-shake" : undefined} style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: 8 }} onClick={() => ref.current?.focus()}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const d = value[i] ?? "";
          const active = focused && state === "idle" && i === Math.min(value.length, 5) && value.length < 6;
          let border: string, bg: string, color: string = C.ink;
          if (state === "error") {
            border = `2px solid ${C.danger}`;
            bg = C.white;
          } else if (state === "expired") {
            border = "1.5px dashed #CFCBC4";
            bg = "transparent";
            color = "#A9A6A0";
          } else if (active) {
            border = `2px solid ${C.ink}`;
            bg = C.white;
          } else if (d) {
            border = variant === "sheet" ? `1.5px solid ${C.soap}` : `1.5px solid ${C.white}`;
            bg = variant === "sheet" ? C.soap : C.white;
          } else {
            border = "1.5px dashed #CFCBC4";
            bg = variant === "sheet" ? C.soap : "transparent";
          }
          return (
            <span key={i} aria-hidden="true" style={{ height: 64, boxSizing: "border-box", borderRadius: 18, border, background: bg, color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, transition: "background-color 0.2s ease, scale 0.16s cubic-bezier(0.2, 0.8, 0.2, 1)" }}>
              {d}
              {active && !d && <span style={{ width: 2, height: 26, borderRadius: 1, background: C.ink, animation: "lmBlink 1s steps(1) infinite" }} />}
            </span>
          );
        })}
      </div>
      <input
        ref={ref}
        aria-label="6-digit code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        maxLength={6}
        value={value}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => {
          const v = e.target.value.replace(/\D/g, "").slice(0, 6);
          onChange(v);
          if (v.length === 6) onComplete?.(v);
        }}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0, border: 0, padding: 0, fontSize: 16, caretColor: "transparent", cursor: "pointer" }}
      />
    </div>
  );
}

/** Seconds left before another code can be sent. */
export function useCountdown(sentAt: number | null, seconds = 60) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  if (!sentAt) return 0;
  return Math.max(0, Math.ceil((sentAt + seconds * 1000 - now) / 1000));
}

export function ResendChip({ left, onResend, sending }: { left: number; onResend: () => void; sending?: boolean }) {
  const base: React.CSSProperties = { display: "flex", alignItems: "center", gap: 6, height: 32, padding: "0 12px", borderRadius: 999, background: "#ECEAE4", fontSize: 13, fontWeight: 700, color: C.graphite, border: 0, fontFamily: "inherit" };
  if (left > 0)
    return (
      <span style={base} aria-live="polite">
        <Icon name="time" size={15} stroke={2} />
        Resend code in 0:{String(left).padStart(2, "0")}
      </span>
    );
  return (
    <button type="button" onClick={onResend} disabled={sending} style={{ ...base, background: C.white, boxShadow: `inset 0 0 0 1.5px ${C.ink}`, color: C.ink, fontWeight: 800, cursor: "pointer" }}>
      <Icon name="time" size={15} stroke={2} />
      {sending ? "Sending…" : "Resend code"}
    </button>
  );
}

/** Opens the most likely email app for the address. */
export function emailAppLink(email: string): string {
  const d = email.split("@")[1]?.toLowerCase() ?? "";
  if (d.includes("gmail")) return "https://mail.google.com/mail/u/0/#inbox";
  if (d.includes("yahoo")) return "https://mail.yahoo.com";
  if (d.includes("outlook") || d.includes("hotmail") || d.includes("live")) return "https://outlook.live.com/mail/";
  if (d.includes("icloud") || d.includes("me.com")) return "https://www.icloud.com/mail";
  return "mailto:";
}
