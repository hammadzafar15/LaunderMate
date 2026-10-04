"use client";

import type { ReactNode } from "react";
import { Icon } from "./icons";
import { C, CardHead, ServiceChip, TearLine } from "./ui";
import { pcs, rs } from "@/lib/format";

export interface LineGroup {
  key: string;
  name: string;
  colour: string;
  lines: { key: string; name: string; qty: number; total: number }[];
}

/** "Your items" / "Items" card with service chips and lines (Review, Order details). */
export function ItemsCard({ title, pieces, groups, action, footer }: { title: string; pieces: number; groups: LineGroup[]; action?: ReactNode; footer?: ReactNode }) {
  return (
    <section style={{ display: "flex", flexDirection: "column", padding: "6px 18px 18px", borderRadius: 24, background: C.white }}>
      <CardHead title={title} count={pcs(pieces)} right={action} />
      <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingTop: 12, borderTop: `1px solid ${C.rule}` }}>
        {groups.map((g, gi) => (
          <div key={g.key} style={{ display: "contents" }}>
            <ServiceChip colour={g.colour} style={gi > 0 ? { marginTop: 8 } : undefined}>
              {g.name}
            </ServiceChip>
            {g.lines.map((l) => (
              <div key={l.key} style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 15, fontWeight: 600 }}>
                <span>
                  {l.name} <span style={{ color: C.pebble }}>× {l.qty}</span>
                </span>
                <span style={{ fontWeight: 800, whiteSpace: "nowrap" }}>{rs(l.total)}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      {footer}
    </section>
  );
}

/** Totals card with the notched tear line. */
export function TotalsCard({ pieces, clothes, fee, totalLabel = "Estimated total", total, note, struck }: {
  pieces: number;
  clothes: number;
  fee: number;
  totalLabel?: string;
  total: number;
  note?: ReactNode;
  struck?: number;
}) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 10, padding: "18px 20px", borderRadius: 24, background: C.white }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 600, color: C.graphite }}>
        <span>Clothes ({pcs(pieces)})</span>
        <span style={{ color: C.ink, fontWeight: 700 }}>{rs(clothes)}</span>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 600, color: C.graphite }}>
        <span>Pickup &amp; delivery</span>
        <span style={{ color: C.ink, fontWeight: 700 }}>{fee > 0 ? rs(fee) : "Free"}</span>
      </div>
      <TearLine />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
        <span style={{ fontSize: 16, fontWeight: 800 }}>{totalLabel}</span>
        <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          {struck !== undefined && <span style={{ fontSize: 16, fontWeight: 700, color: C.pebble, textDecoration: "line-through" }}>{rs(struck)}</span>}
          <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.02em" }}>{rs(total)}</span>
        </span>
      </div>
      {note}
    </section>
  );
}

export function InfoNote({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 8, fontSize: 13, lineHeight: 1.4, fontWeight: 500, color: C.graphite }}>
      <Icon name="info" size={16} stroke={2} style={{ marginTop: 1 }} />
      <span>{children}</span>
    </div>
  );
}
