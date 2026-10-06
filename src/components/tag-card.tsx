"use client";

import Link from "next/link";
import { Icon } from "./icons";
import { C } from "./ui";
import { orderNo, relativeDay, shortDate } from "@/lib/format";
import type { Order } from "@/lib/types";

const fullWeekday = (key: string) => new Date(key + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });

/** The dry-cleaning tag: service-colour card with punched hole, tear line and hanger hook (DS 05 · The tag). */
export function TagCard({ order, colour, changeHref, returnWindow }: { order: Order; colour: string; changeHref?: string; returnWindow: string }) {
  const rel = relativeDay(order.pickup_date);
  const big = rel.isNear ? rel.word : fullWeekday(order.pickup_date);
  return (
    <div className="lm-tag" style={{ position: "relative", marginTop: 42 }}>
      <span aria-hidden="true" style={{ position: "absolute", right: 18, top: -30, width: 30, height: 30, borderRadius: 15, border: "1.8px solid #141414", background: "#FFFFFF", boxSizing: "border-box", animation: "lmFloat 5s ease-in-out infinite" }} />
      <span aria-hidden="true" style={{ position: "absolute", right: 58, top: -12, width: 14, height: 14, borderRadius: 7, border: "1.6px solid #141414", background: C.lilac, boxSizing: "border-box", animation: "lmFloat 4s ease-in-out -1.5s infinite" }} />
      <span aria-hidden="true" style={{ position: "absolute", left: 22, top: -22, width: 18, height: 18, borderRadius: 9, border: "1.6px solid #141414", background: C.lemon, boxSizing: "border-box", animation: "lmFloat 4.6s ease-in-out -2.4s infinite" }} />
      {/* The string draws down from the hook, then the tag appears and lowers with it, swaying once to rest. */}
      <div className="lm-tag-lower" style={{ position: "relative" }}>
      <section className="lm-tag-body" style={{ position: "relative", padding: "46px 22px 20px", borderRadius: 28, background: colour }}>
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
      <svg width="70" height="76" viewBox="0 0 70 76" fill="none" aria-hidden="true" style={{ position: "absolute", left: "calc(50% - 35px)", top: -48 }}>
        <path className="lm-tag-string" pathLength={1} d="M35 75 C35 52 28 42 31 29 C34 16 46 10 52 0" stroke="#141414" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      </div>
    </div>
  );
}
