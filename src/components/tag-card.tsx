"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { Icon } from "./icons";
import { C } from "./ui";
import { orderNo, relativeDay, shortDate } from "@/lib/format";
import { playScheduled, playTagCatch } from "@/lib/sound";
import type { Order } from "@/lib/types";

// The hanger string, in its SVG's coordinates: from the tag's hole (bottom) up to the hook (top).
const ROPE: [number, number][] = [[35, 75], [35, 52], [28, 42], [31, 29], [34, 16], [46, 10], [52, 0]];
const ropePath = (p: [number, number][]) => `M${p[0]} C${p[1]} ${p[2]} ${p[3]} C${p[4]} ${p[5]} ${p[6]}`;
const REST_ROPE = ropePath(ROPE);

/**
 * Drops the tag onto its string with a small physics simulation: it falls, the string catches
 * and stretches like elastic so the tag bounces, and it swings side to side as a pendulum.
 * The string is redrawn each frame so it stays attached to the hole and stretches with the tag.
 */
function useTagDrop(orderNumber: number) {
  const tag = useRef<HTMLDivElement>(null);
  const rope = useRef<SVGPathElement>(null);
  const ropeSvg = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const el = tag.current, path = rope.current, svg = ropeSvg.current;
    if (!el || !path || !svg) return;
    // Sounds play once per order, and only if a tap earlier unlocked audio (see lib/sound).
    const soundKey = `lm-tag-sound-${orderNumber}`;
    let sound = true;
    try {
      sound = !sessionStorage.getItem(soundKey);
      sessionStorage.setItem(soundKey, "1");
    } catch {}
    const chime = sound ? window.setTimeout(playScheduled, 1000) : 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => window.clearTimeout(chime);

    const G = 2400, K = 420, DAMP = 11, REST = G / K; // px/s², spring stiffness, damping, rest stretch
    const W = (2 * Math.PI) / 1.15, ZETA = 0.2, ARM = 90; // swing frequency, damping, pendulum length (px)
    let y = -46, vy = 0, phi = (-5.5 * Math.PI) / 180, vphi = 0, t = 0, caught = false;
    let last = 0, raf = 0;

    const draw = () => {
      const dx = ARM * Math.sin(phi);
      const op = String(Math.min(1, t / 0.15));
      el.style.transform = `translate(${dx.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${((phi * 180) / Math.PI).toFixed(3)}deg)`;
      el.style.opacity = op;
      svg.style.opacity = op;
      // Each point of the string follows the hole in proportion to how far down the string it sits;
      // when stretched, the string also pulls straighter.
      const pull = Math.max(0, Math.min(0.6, (y + REST) / 22));
      const [ax, ay] = ROPE[6];
      const bx = ROPE[0][0] + dx, by = ROPE[0][1] + y;
      path.setAttribute("d", ropePath(ROPE.map(([px, py]) => {
        const w = py / 75;
        const cx = px + w * dx, cy = py + w * y;
        const lx = ax + (bx - ax) * w, ly = ay + (by - ay) * w;
        return [+(cx + (lx - cx) * pull).toFixed(2), +(cy + (ly - cy) * pull).toFixed(2)];
      })));
    };
    const frame = (now: number) => {
      const step = Math.min(0.05, last ? (now - last) / 1000 : 0);
      last = now;
      for (let s = 0; s < step; s += 1 / 240) {
        const dt = Math.min(1 / 240, step - s);
        const taut = y > -REST; // slack above the rest point: the tag is in free fall
        vy += (taut ? -K * y - DAMP * vy : G) * dt;
        y += vy * dt;
        vphi += (-W * W * phi - 2 * ZETA * W * vphi) * dt;
        phi += vphi * dt;
        t += dt;
        if (!caught && taut) {
          caught = true;
          if (sound) playTagCatch();
        }
      }
      if (t > 2.6) {
        el.style.transform = el.style.opacity = svg.style.opacity = "";
        path.setAttribute("d", REST_ROPE);
        return;
      }
      draw();
      raf = requestAnimationFrame(frame);
    };
    draw();
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(chime);
    };
  }, [orderNumber]);
  return { tag, rope, ropeSvg };
}

const fullWeekday = (key: string) => new Date(key + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });

/** The dry-cleaning tag: service-colour card with punched hole, tear line and hanger hook (DS 05 · The tag). */
export function TagCard({ order, colour, changeHref, returnWindow }: { order: Order; colour: string; changeHref?: string; returnWindow: string }) {
  const rel = relativeDay(order.pickup_date);
  const big = rel.isNear ? rel.word : fullWeekday(order.pickup_date);
  const { tag: tagRef, rope: ropeRef, ropeSvg: ropeSvgRef } = useTagDrop(order.number);
  return (
    <div className="lm-tag" style={{ position: "relative", marginTop: 42 }}>
      <span aria-hidden="true" style={{ position: "absolute", right: 18, top: -30, width: 30, height: 30, borderRadius: 15, border: "1.8px solid #141414", background: "#FFFFFF", boxSizing: "border-box", animation: "lmFloat 5s ease-in-out infinite" }} />
      <span aria-hidden="true" style={{ position: "absolute", right: 58, top: -12, width: 14, height: 14, borderRadius: 7, border: "1.6px solid #141414", background: C.lilac, boxSizing: "border-box", animation: "lmFloat 4s ease-in-out -1.5s infinite" }} />
      <span aria-hidden="true" style={{ position: "absolute", left: 22, top: -22, width: 18, height: 18, borderRadius: 9, border: "1.6px solid #141414", background: C.lemon, boxSizing: "border-box", animation: "lmFloat 4.6s ease-in-out -2.4s infinite" }} />
      {/* The tag drops onto its string, bounces on it and swings to rest (useTagDrop). */}
      <div ref={tagRef} style={{ position: "relative", transformOrigin: "50% 27px" /* the punched hole */ }}>
      <section style={{ position: "relative", padding: "46px 22px 20px", borderRadius: 28, background: colour }}>
        <span aria-hidden="true" style={{ position: "absolute", top: 16, left: "calc(50% - 11px)", width: 22, height: 22, borderRadius: 11, background: C.soap, boxShadow: "inset 0 2px 0 rgba(20, 20, 20, 0.14)" }} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span className="lm-tag-pill" style={{ display: "flex", alignItems: "center", gap: 6, height: 30, padding: "0 12px 0 6px", borderRadius: 999, background: C.ink, color: C.white, fontSize: 13, fontWeight: 800, whiteSpace: "nowrap" }}>
            <span className="lm-tag-check" style={{ width: 20, height: 20, borderRadius: 10, background: C.white, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="check" size={12} stroke={3.4} color="#141414" draw />
            </span>
            <span className="lm-tag-pill-text">Pickup scheduled</span>
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: C.graphite }}>{orderNo(order.number)}</span>
        </div>
        <p style={{ margin: "22px 0 0", fontSize: 16, fontWeight: 700, color: C.graphite }}>Our rider comes{rel.isNear ? "" : " on"}</p>
        <h1 className="lm-serif lm-tag-day" style={{ margin: 0, fontSize: big.length > 8 ? 64 : 76, lineHeight: 0.95, letterSpacing: "-0.02em" }}>
          {big}
        </h1>
        <p style={{ margin: "6px 0 0", fontSize: 21, fontWeight: 800, letterSpacing: "-0.015em" }}>
          {shortDate(order.pickup_date)} · {order.slot_label}
        </p>
        {order.address_line && (
          <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginTop: 12, fontSize: 14, lineHeight: 1.4, fontWeight: 700 }}>
            <Icon name="address" size={18} stroke={2} color="#141414" style={{ marginTop: 1 }} />
            <span>
              {order.address_line}
              {changeHref && order.can_change && (
                <>
                  {" · "}
                  <Link href={changeHref} style={{ color: C.ink, fontWeight: 800, textDecoration: "underline", textUnderlineOffset: 3 }}>
                    Change
                  </Link>
                </>
              )}
            </span>
          </div>
        )}
        <div aria-hidden="true" style={{ position: "relative", height: 26, margin: "18px -22px 0" }}>
          <span style={{ position: "absolute", left: -13, top: 0, width: 26, height: 26, borderRadius: 13, background: C.soap }} />
          <span style={{ position: "absolute", left: 24, right: 24, top: 12, borderTop: "2px dashed rgba(20, 20, 20, 0.28)" }} />
          <span style={{ position: "absolute", right: -13, top: 0, width: 26, height: 26, borderRadius: 13, background: C.soap }} />
        </div>
        {order.return_date && (
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, marginTop: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: C.graphite }}>Back by</span>
            <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.02em" }}>
              {shortDate(order.return_date)} <span style={{ fontSize: 14, fontWeight: 600, color: C.graphite }}>{returnWindow}</span>
            </span>
          </div>
        )}
      </section>
      </div>
      <svg ref={ropeSvgRef} width="70" height="76" viewBox="0 0 70 76" fill="none" aria-hidden="true" style={{ position: "absolute", left: "calc(50% - 35px)", top: -48, overflow: "visible", pointerEvents: "none" }}>
        <path ref={ropeRef} d={REST_ROPE} stroke="#141414" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </div>
  );
}
