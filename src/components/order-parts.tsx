"use client";

import type { ReactNode } from "react";
import { Icon } from "./icons";
import { C, TearLine } from "./ui";
import { pcs, rs } from "@/lib/format";

export interface LineGroup {
  key: string;
  name: string;
  colour: string;
  lines: { key: string; name: string; qty: number; total: number }[];
}

/** Light tint of a service colour for its group panel (e.g. Sky → #E3F2FE). */
const tint = (colour: string) => `color-mix(in srgb, ${colour} 50%, #FFFFFF)`;

/** One receipt-style card: items per service, extras, delivery, payment and the total (Review, Order details). */
export function OrderSummaryCard({ title, pieces, groups, action, extra, fee, totalLabel = "Estimated total", total, struck, note }: {
  title: string;
  pieces: number;
  groups: LineGroup[];
  action?: ReactNode;
  extra?: ReactNode;
  fee: number;
  totalLabel?: string;
  total: number;
  struck?: number;
  note?: ReactNode;
}) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 10, padding: "6px 14px 18px", borderRadius: 24, background: C.white }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, height: 52, paddingLeft: 4 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, letterSpacing: "-0.01em" }}>
          {title} <span style={{ fontWeight: 600, color: C.pebble }}>· {pcs(pieces)}</span>
        </h2>
        {action}
      </div>

      {groups.map((g) => (
        <div key={g.key} style={{ display: "flex", flexDirection: "column", gap: 10, padding: "12px 14px 14px", borderRadius: 16, background: tint(g.colour) }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 13, fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase" }}>{g.name}</h3>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#3F3D39" }}>{rs(g.lines.reduce((a, l) => a + l.total, 0))}</span>
          </div>
          {g.lines.map((l) => (
            <div key={l.key} style={{ display: "flex", alignItems: "baseline", gap: 10, fontSize: 16 }}>
              <span style={{ minWidth: 26, flexShrink: 0, fontWeight: 700, color: C.pebble }}>{l.qty}×</span>
              <span style={{ flexGrow: 1, minWidth: 0, fontWeight: 700 }}>{l.name}</span>
              <span style={{ fontWeight: 800, whiteSpace: "nowrap" }}>{rs(l.total)}</span>
            </div>
          ))}
        </div>
      ))}

      {extra}

      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 4px 0" }}>
        <Icon name="truck" size={20} stroke={1.8} />
        <span style={{ flexGrow: 1, fontSize: 16, fontWeight: 700 }}>Pickup &amp; delivery</span>
        {fee > 0 ? (
          <span style={{ fontSize: 15, fontWeight: 800 }}>{rs(fee)}</span>
        ) : (
          <span style={{ height: 28, padding: "0 12px", borderRadius: 999, background: C.mint, display: "flex", alignItems: "center", fontSize: 14, fontWeight: 800 }}>Free</span>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "4px 4px 0" }}>
        <Icon name="cash" size={20} stroke={1.8} />
        <span style={{ flexGrow: 1, fontSize: 16, fontWeight: 700 }}>Payment</span>
        <span style={{ fontSize: 15, fontWeight: 800 }}>Cash on delivery</span>
      </div>
      <TearLine inset={14} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10, padding: "0 4px" }}>
        <span style={{ fontSize: 17, fontWeight: 800 }}>{totalLabel}</span>
        <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          {struck !== undefined && <span style={{ fontSize: 16, fontWeight: 700, color: C.pebble, textDecoration: "line-through" }}>{rs(struck)}</span>}
          <span style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.02em" }}>{rs(total)}</span>
        </span>
      </div>
      {note && <div style={{ padding: "0 4px", fontSize: 13, lineHeight: 1.4, fontWeight: 500, color: C.graphite }}>{note}</div>}
    </section>
  );
}
