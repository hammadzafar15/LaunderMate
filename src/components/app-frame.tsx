"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, Logo } from "./icons";
import { Toaster } from "./ui";
import { OfflineOverlay } from "./offline";
import { useSession } from "@/lib/data";

const deco = (s: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...s });

/** Phones: the app fills the screen. Desktop (≥1024 px): brand panel + the app in a phone frame (Desktop · 1440). */
export function AppFrame({ children }: { children: ReactNode }) {
  return (
    <div className="lm-shell">
      <DesktopSide />
      <section className="lm-stage" aria-label="LaunderMate app">
        <span aria-hidden="true" className="lm-stage-deco" style={deco({ right: -80, top: -80, width: 260, height: 260, borderRadius: 130, background: "#FFFFFF", opacity: 0.5 })} />
        <span aria-hidden="true" className="lm-stage-deco" style={deco({ left: -60, bottom: 90, width: 220, height: 80, borderRadius: 999, background: "#F1F1A1", transform: "rotate(14deg)" })} />
        <div className="lm-phone">
          {children}
          <Toaster />
          <OfflineOverlay />
        </div>
      </section>
    </div>
  );
}

function DesktopSide() {
  const session = useSession();
  return (
    <section className="lm-desk-side" aria-label="About LaunderMate">
      <span aria-hidden="true" style={deco({ left: -90, bottom: -120, width: 320, height: 320, borderRadius: 160, background: "#F1F1A1" })} />
      <span aria-hidden="true" style={deco({ left: 220, bottom: 40, width: 210, height: 84, borderRadius: 999, background: "#CBEBD0", transform: "rotate(-12deg)" })} />
      <span aria-hidden="true" style={deco({ left: 470, bottom: -40, width: 120, height: 120, borderRadius: 60, background: "#E1D6F9" })} />
      <span aria-hidden="true" style={deco({ left: 640, top: 120, width: 26, height: 26, boxSizing: "border-box", borderRadius: 13, border: "1.8px solid #141414", background: "#FFFFFF", animation: "lmFloat 4.6s ease-in-out infinite" })} />
      <span aria-hidden="true" style={deco({ left: 600, top: 520, width: 16, height: 16, boxSizing: "border-box", borderRadius: 8, border: "1.6px solid #141414", background: "#FDD9C2", animation: "lmFloat 4s ease-in-out -1.4s infinite" })} />
      <header style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Link href="/" style={{ color: "#141414", textDecoration: "none" }}>
          <Logo size="lg" />
        </Link>
        <nav aria-label="Site" style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Link href="/prices" style={navLink}>
            Prices
          </Link>
          <Link href="/contact" style={navLink}>
            Help
          </Link>
          <Link href={session ? "/profile" : "/login"} style={{ ...navLink, padding: "0 18px", boxSizing: "border-box", borderRadius: 999, border: "1.5px solid #141414" }}>
            {session ? "Your profile" : "Log in"}
          </Link>
        </nav>
      </header>
      <div style={{ position: "relative", margin: "auto 0", display: "flex", flexDirection: "column", gap: 26, maxWidth: 620 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span style={chip("#F1F1A1")}>
            <Icon name="scooter" size={20} />
            Free pickup &amp; delivery
          </span>
          <span style={chip("#CBEBD0")}>
            <Icon name="cash" size={20} />
            Cash on delivery
          </span>
        </div>
        <h1 className="lm-desk-title" style={{ margin: 0, fontSize: 76, lineHeight: 0.95, fontWeight: 800, letterSpacing: "-0.05em" }}>
          Laundry, picked up
          <br />
          from your{" "}
          <em className="lm-serif" style={{ fontSize: 92, letterSpacing: "-0.01em" }}>
            door.
          </em>
        </h1>
        <p style={{ margin: 0, maxWidth: 520, fontSize: 20, lineHeight: 1.45, fontWeight: 500, color: "#55534E" }}>
          Choose your clothes, pick a time, and our rider does the rest. Pay cash when your clothes come back.
        </p>
        <ol style={{ margin: "6px 0 0", padding: 0, listStyle: "none", display: "flex", gap: 28, flexWrap: "wrap" }}>
          {[
            ["#C7E6FD", "Choose clothes"],
            ["#F1F1A1", "Pick a time"],
            ["#CBEBD0", "We pick up & deliver"],
          ].map(([c, t], i) => (
            <li key={t} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 20, background: c, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 800 }}>{i + 1}</span>
              <span style={{ fontSize: 16, fontWeight: 800 }}>{t}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const navLink: React.CSSProperties = { height: 44, padding: "0 14px", display: "flex", alignItems: "center", color: "#141414", fontSize: 15, fontWeight: 800, textDecoration: "none" };
const chip = (bg: string): React.CSSProperties => ({ height: 40, padding: "0 16px 0 12px", borderRadius: 999, background: bg, display: "flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 800 });
