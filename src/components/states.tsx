"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Em, Screen } from "./ui";

/** Blob illustration shared by the offline / error / 404 / empty screens. */
export function StateArt({ colors, children }: { colors: [string, string, string, string]; children: ReactNode }) {
  const [big, pill, small, bead] = colors;
  return (
    <div aria-hidden="true" style={{ position: "relative", width: 240, height: 210, flexShrink: 0 }}>
      <span style={{ position: "absolute", left: 30, top: 10, width: 180, height: 180, borderRadius: 90, background: big }} />
      <span style={{ position: "absolute", left: 0, top: 128, width: 96, height: 44, borderRadius: 999, background: pill, transform: "rotate(-10deg)" }} />
      <span style={{ position: "absolute", left: 172, top: 22, width: 54, height: 54, borderRadius: 27, background: small }} />
      <span style={{ position: "absolute", left: 20, top: 28, width: 22, height: 22, boxSizing: "border-box", borderRadius: 11, border: "1.8px solid #141414", background: "#FFFFFF", animation: "lmFloat 4.6s ease-in-out infinite" }} />
      <span style={{ position: "absolute", left: 196, top: 120, width: 16, height: 16, boxSizing: "border-box", borderRadius: 8, border: "1.6px solid #141414", background: bead, animation: "lmFloat 4s ease-in-out -1.6s infinite" }} />
      {children}
    </div>
  );
}

/** White tile with a 52 px line icon (offline, empty states). */
export function ArtTile({ d, stroke = 1.6 }: { d: string; stroke?: number }) {
  return (
    <span style={{ position: "absolute", left: 70, top: 50, width: 100, height: 100, borderRadius: 32, background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 18px 30px -18px rgba(20, 20, 20, 0.45)" }}>
      <svg width="52" height="52" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d={d} stroke="#141414" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function StatePage({ art, plain, accent, text, extra, actions, topSpace = 62 }: {
  art: ReactNode;
  plain: string;
  accent: string;
  text: ReactNode;
  extra?: ReactNode;
  actions?: ReactNode;
  topSpace?: number;
}) {
  return (
    <Screen>
      <div style={{ height: topSpace, flexShrink: 0 }} />
      <main className="lm-scroll" style={{ flexGrow: 1, padding: "0 24px 16px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, textAlign: "center" }}>
        {art}
        <h1 style={{ margin: "8px 0 0", fontSize: 34, lineHeight: 1.05, fontWeight: 800, letterSpacing: "-0.035em" }}>
          {plain} <Em size={40}>{accent}</Em>
        </h1>
        <p style={{ margin: 0, maxWidth: 300, fontSize: 15.5, lineHeight: 1.45, fontWeight: 500, color: "#55534E" }}>{text}</p>
        {extra}
      </main>
      {actions && <div style={{ padding: "8px 12px max(16px, env(safe-area-inset-bottom))", display: "flex", flexDirection: "column", gap: 8, flexShrink: 0 }}>{actions}</div>}
    </Screen>
  );
}

export const bigBtn = (solid: boolean): React.CSSProperties =>
  solid
    ? { height: 60, borderRadius: 999, background: "#141414", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 16, fontWeight: 800, textDecoration: "none", boxShadow: "0 18px 36px -18px rgba(20, 20, 20, 0.6)", border: 0, cursor: "pointer", fontFamily: "inherit", width: "100%" }
    : { height: 56, boxSizing: "border-box", borderRadius: 999, border: "1.5px solid #141414", background: "transparent", color: "#141414", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15, fontWeight: 800, textDecoration: "none", cursor: "pointer", fontFamily: "inherit", width: "100%" };

export const RETRY_D = "M19 12 a7 7 0 1 1 -2.05 -4.95 M19 4.5 V8.5 H15";
export const NO_WIFI_D = "M3.5 3.5 L20.5 20.5 M8.6 16.4 Q12 14 15.4 16.4 M5 12.8 Q7.2 11 9.8 10.4 M14.6 10.6 Q17 11.2 19 12.8 M2 9.2 Q4 7.4 6.6 6.4 M10.6 5.6 Q17 5.2 22 9.2 M11.99 19.5 H12.01";

export function RetryIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={RETRY_D} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Browser window with a wave (Something went wrong). */
export function BrokenArt() {
  return (
    <StateArt colors={["#F1F1A1", "#C7E6FD", "#E1D6F9", "#CBEBD0"]}>
      <svg width="132" height="132" viewBox="0 0 64 64" fill="none" style={{ position: "absolute", left: 54, top: 34 }}>
        <rect x="12.5" y="8.5" width="40" height="48" rx="7" fill="#FFFFFF" transform="translate(2.5 2.5)" />
        <rect x="12.5" y="8.5" width="40" height="48" rx="7" fill="#FFFFFF" stroke="#141414" strokeWidth="2.6" />
        <path d="M12.5 18.5 H52.5" stroke="#141414" strokeWidth="2.6" />
        <circle cx="19" cy="13.5" r="1.6" fill="#141414" />
        <circle cx="24.5" cy="13.5" r="1.6" fill="#141414" />
        <rect x="38" y="11.8" width="10" height="3.4" rx="1.7" fill="#FDD9C2" stroke="#141414" strokeWidth="1.6" />
        <circle cx="32.5" cy="36.5" r="12" fill="#C7E6FD" stroke="#141414" strokeWidth="2.6" />
        <path d="M22.5 39 Q26 35.8 29.5 39 Q33 42.2 36.5 39 Q40 35.8 42.5 38.6" stroke="#141414" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <span style={{ position: "absolute", left: 158, top: 26, width: 40, height: 40, boxSizing: "border-box", borderRadius: 20, background: "#B42318", border: "3px solid #F5F3EF", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 6.5 V13 M11.99 17.2 H12.01" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </StateArt>
  );
}

/** Lost sock (404). */
export function SockArt() {
  const sock = "M23 5 H39 V30 Q39 34 42.5 36.2 L51 41.5 Q57.5 45.5 54.6 51.8 Q51.6 57.6 45 54.4 L28.5 46 Q23 43.2 23 36.5 Z";
  return (
    <StateArt colors={["#E1D6F9", "#F1F1A1", "#C7E6FD", "#FDD9C2"]}>
      <svg width="132" height="132" viewBox="0 0 64 64" fill="none" style={{ position: "absolute", left: 54, top: 34, transform: "rotate(-12deg)" }}>
        <path d={sock} fill="#E1D6F9" transform="translate(2.5 2.5)" />
        <path d={sock} fill="#FFFFFF" stroke="#141414" strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M23 12 H39" stroke="#141414" strokeWidth="2.6" />
        <path d="M27 8.5 H35" stroke="#141414" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        <path d="M47.5 43.6 Q45 48.5 49 53.8" stroke="#141414" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M23 34 Q29 34.5 30.5 40.5" stroke="#141414" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <span className="lm-serif" style={{ position: "absolute", left: 150, top: 150, fontSize: 44, lineHeight: 1, color: "#141414" }}>
        404
      </span>
    </StateArt>
  );
}

export function NotFoundView() {
  return (
    <StatePage
      art={<SockArt />}
      plain="This page went"
      accent="missing"
      text="Like a lost sock, it happens. The link may be old or typed wrong."
      actions={
        <>
          <Link href="/" style={bigBtn(true)}>
            Go to home
          </Link>
          <Link href="/contact" style={bigBtn(false)}>
            Help &amp; contact
          </Link>
        </>
      }
    />
  );
}
