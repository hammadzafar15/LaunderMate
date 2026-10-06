"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HomeDescription } from "@/components/home-description";
import { Icon, Logo, ServiceIcon } from "@/components/icons";
import { C, DockArea, Screen, Skeleton, shadowInk } from "@/components/ui";
import { useCatalog, useHydrated } from "@/lib/data";
import { rs } from "@/lib/format";
import { useStore } from "@/lib/store";

// Set after Home first shows, so the cards rise in when the app opens but not on every return to Home.
let introPlayed = false;

export default function HomePage() {
  const [intro] = useState(() => !introPlayed);
  useEffect(() => {
    introPlayed = true;
  }, []);
  const { catalog, error, refetch } = useCatalog();
  const hydrated = useHydrated();
  const picked = useStore((s) => s.services);
  const toggle = useStore((s) => s.toggleService);

  const services = catalog?.services ?? [];
  const chosen = services.filter((s) => picked.includes(s.id));
  const canGo = hydrated && chosen.length > 0;
  const selectedCount = hydrated ? chosen.length : 0;
  const description = selectedCount <= 1
    ? "Pick one or more. You'll add clothes next."
    : `${selectedCount} selected. Next, add clothes separately for each service.`;

  return (
    <Screen>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 12px 6px", flexShrink: 0 }}>
        <Logo />
      </header>
      <main className="lm-home-main" style={{ flexGrow: 1, minHeight: 0, overflow: "hidden", padding: "var(--lm-home-top-space) 12px 16px", display: "flex", flexDirection: "column", gap: "calc(var(--lm-home-top-space) + 6px)" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h1 className="lm-home-title" style={{ margin: 0, fontSize: 34, lineHeight: 1.05, fontWeight: 800, letterSpacing: "-0.035em", textWrap: "balance" }}>
            What&nbsp;
            <br />
            <em className="lm-serif" style={{ fontSize: 40, letterSpacing: "-0.4px" }}>
              Services
            </em>
            &nbsp;do you need?
          </h1>
          <HomeDescription text={description} />
        </div>
        <div role="group" aria-label="Services" className={intro ? "lm-home-grid lm-home-intro" : "lm-home-grid"}>
          {!catalog &&
            !error &&
            [0, 1, 2, 3].map((i) => <Skeleton key={i} h={190} r={28} style={{ height: "100%" }} />)}
          {error && (
            <button type="button" onClick={() => refetch()} style={{ gridColumn: "1 / -1", height: 120, borderRadius: 28, border: 0, background: C.white, fontSize: 15, fontWeight: 700, color: C.graphite, cursor: "pointer" }}>
              Couldn&apos;t load services. Tap to try again.
            </button>
          )}
          {services.map((s) => {
            const on = hydrated && picked.includes(s.id);
            const from = catalog?.fromPrice(s.id);
            return (
              <button
                key={s.id}
                type="button"
                className="lm-home-card"
                onClick={() => toggle(s.id)}
                aria-pressed={on}
                style={{
                  color: C.ink,
                  textAlign: "left",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  minHeight: 190,
                  padding: "14px 14px 16px 16px",
                  boxSizing: "border-box",
                  border: 0,
                  borderRadius: 28,
                  background: on ? s.colour : C.white,
                  cursor: "pointer",
                  transition: "background-color 0.2s ease, scale 0.16s cubic-bezier(0.2, 0.8, 0.2, 1)",
                }}
              >
                <span style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", width: "100%" }}>
                  <ServiceIcon id={s.id} layer={on ? "#FFFFFF" : s.colour} style={{ margin: "4px 0 0 -4px" }} />
                  {on ? (
                    <span className="lm-pop" style={{ width: 28, height: 28, flexShrink: 0, borderRadius: 14, background: C.ink, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Icon name="check" size={14} stroke={3.2} color="#FFFFFF" />
                    </span>
                  ) : (
                    <span style={{ width: 28, height: 28, flexShrink: 0, boxSizing: "border-box", borderRadius: 14, border: "2px solid #C9C5BE" }} />
                  )}
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  <span style={{ fontSize: 19, lineHeight: 1.1, fontWeight: 800, letterSpacing: "-0.02em" }}>{s.name}</span>
                  {from !== undefined && (
                    <span style={{ fontSize: 13, fontWeight: 600, color: C.graphite }}>
                      from <span style={{ fontWeight: 800, color: C.ink }}>{rs(from)}</span>
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </main>
      <DockArea active="home">
        {canGo ? (
          <Link
            href="/order/clothes"
            className="lm-cta lm-rise"
            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, height: 68, padding: "0 8px 0 18px", borderRadius: 999, background: C.ink, color: C.white, textDecoration: "none", boxShadow: shadowInk }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
              <span aria-hidden="true" style={{ display: "flex", paddingLeft: 8 }}>
                {chosen.map((s) => (
                  <span key={s.id} className="lm-pop" style={{ width: 24, height: 24, marginLeft: -8, boxSizing: "border-box", borderRadius: 12, border: "2px solid #141414", background: s.colour }} />
                ))}
              </span>
              <span style={{ display: "flex", flexDirection: "column", gap: 1, minWidth: 0 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>Selected</span>
                <span style={{ fontSize: 17, fontWeight: 800, letterSpacing: "-0.01em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {chosen.length === 1 ? chosen[0].name : `${chosen.length} services`}
                </span>
              </span>
            </span>
            <span style={pillStyle(C.ink)}>
              <span>Choose clothes</span>
              <Icon name="next" size={18} stroke={2.4} />
            </span>
          </Link>
        ) : (
          <button
            type="button"
            disabled
            style={{ width: "100%", textAlign: "left", border: 0, cursor: "not-allowed", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, height: 68, padding: "0 8px 0 22px", borderRadius: 999, background: C.disabled, color: C.ink }}
          >
            <span style={{ display: "flex", flexDirection: "column", gap: 1, minWidth: 0 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: C.graphite }}>Nothing selected</span>
              <span style={{ fontSize: 17, fontWeight: 800, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>Pick a service</span>
            </span>
            <span style={pillStyle(C.pebble)}>
              <span>Choose clothes</span>
              <Icon name="next" size={18} stroke={2.4} />
            </span>
          </button>
        )}
      </DockArea>
    </Screen>
  );
}

const pillStyle = (color: string): React.CSSProperties => ({
  width: 187,
  height: 52,
  flexShrink: 0,
  borderRadius: 999,
  background: "#FFFFFF",
  color,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  fontSize: 15,
  fontWeight: 800,
});
