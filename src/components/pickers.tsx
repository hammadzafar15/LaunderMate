"use client";

import Link from "next/link";
import { Icon } from "./icons";
import { C, SectionTitle } from "./ui";
import { dayNum, monthShort, todayKey, weekday } from "@/lib/format";
import type { Address, AddressLabel, SlotAvailability } from "@/lib/types";

export const labelTile: Record<AddressLabel, string> = { home: C.sky, work: C.lemon, other: C.lilac };
export const labelIcon: Record<AddressLabel, "home" | "work" | "address"> = { home: "home", work: "work", other: "address" };

export interface DayOption {
  day: string;
  slots: SlotAvailability[];
  open: number; // bookable slots
}

export function daysFrom(slots: SlotAvailability[] | undefined): DayOption[] {
  const map = new Map<string, SlotAvailability[]>();
  for (const s of slots ?? []) map.set(s.day, [...(map.get(s.day) ?? []), s]);
  return [...map.entries()].map(([day, list]) => ({ day, slots: list, open: list.filter((s) => !s.is_full && !s.is_past).length }));
}

export function DayPicker({ days, value, onChange, title = "Pickup day" }: { days: DayOption[]; value: string | null; onChange: (d: string) => void; title?: string }) {
  const today = todayKey();
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <SectionTitle>{title}</SectionTitle>
      <div role="radiogroup" aria-label={title} style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(Math.max(days.length, 1), 4)}, minmax(0, 1fr))`, gap: 8 }}>
        {days.map((d) => {
          const on = d.day === value;
          const closed = d.open === 0;
          const sub = on ? C.muted : C.pebble;
          return (
            <button
              key={d.day}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={`${d.day === today ? "Today" : weekday(d.day)} ${dayNum(d.day)} ${monthShort(d.day)}${closed ? ", no times left" : ""}`}
              disabled={closed}
              onClick={() => onChange(d.day)}
              style={{
                height: 84,
                padding: 0,
                border: closed ? "1.5px dashed #CFCBC4" : 0,
                boxSizing: "border-box",
                borderRadius: 20,
                background: closed ? "transparent" : on ? C.ink : C.white,
                color: closed ? C.pebble : on ? C.white : C.ink,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                cursor: closed ? "not-allowed" : "pointer",
                transition: "background-color 0.2s ease, scale 0.16s cubic-bezier(0.2, 0.8, 0.2, 1)",
              }}
            >
              <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: sub }}>{d.day === today ? "Today" : weekday(d.day)}</span>
              <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.1, textDecoration: closed ? "line-through" : "none" }}>{dayNum(d.day)}</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: sub }}>{monthShort(d.day)}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function SlotPicker({ day, value, onChange, title = "Pickup time", keepSlotId }: {
  day: DayOption | undefined;
  value: number | null;
  onChange: (id: number) => void;
  title?: string;
  /** A slot that stays pickable even if full (the order's current slot when changing pickup). */
  keepSlotId?: number | null;
}) {
  const list = (day?.slots ?? []).filter((s) => !s.is_past || s.slot_id === keepSlotId);
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <SectionTitle>{title}</SectionTitle>
      {day && list.length === 0 ? (
        <div style={{ padding: "18px 16px", borderRadius: 18, border: "1.5px dashed #CFCBC4", fontSize: 14, fontWeight: 700, color: C.graphite, textAlign: "center", lineHeight: 1.4 }}>
          No pickup times left today. Pick another day.
        </div>
      ) : (
        <div role="radiogroup" aria-label={title} style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
          {list.map((t) => {
            const full = t.is_full && t.slot_id !== keepSlotId;
            const on = !full && t.slot_id === value;
            return (
              <button
                key={t.slot_id}
                type="button"
                role="radio"
                aria-checked={on}
                disabled={full}
                onClick={() => onChange(t.slot_id)}
                style={{
                  height: 56,
                  borderRadius: 18,
                  border: full ? "1.5px dashed #CFCBC4" : 0,
                  boxSizing: "border-box",
                  background: full ? "transparent" : on ? C.ink : C.white,
                  color: full ? C.pebble : on ? C.white : C.ink,
                  fontSize: 15,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  cursor: full ? "not-allowed" : "pointer",
                  transition: "background-color 0.2s ease, scale 0.16s cubic-bezier(0.2, 0.8, 0.2, 1)",
                }}
              >
                <span style={{ textDecoration: full ? "line-through" : "none" }}>{t.label}</span>
                {full && <span style={{ padding: "3px 8px", borderRadius: 999, background: C.peach, color: C.ink, fontSize: 11, fontWeight: 800 }}>Full</span>}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

/** Saved-address radio list (returning customer / change pickup). */
export function AddressRadios({ addresses, value, onChange, addHref }: { addresses: Pick<Address, "id" | "label" | "line" | "area">[]; value: string | null; onChange: (id: string) => void; addHref: string }) {
  return (
    <>
      <div role="radiogroup" aria-label="Pickup address" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {addresses.map((a) => {
          const on = a.id === value;
          return (
            <button
              key={a.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(a.id)}
              style={{ color: C.ink, display: "flex", alignItems: "center", gap: 12, padding: "12px 16px 12px 12px", borderRadius: 22, border: `2px solid ${on ? C.ink : C.white}`, boxSizing: "border-box", background: C.white, textAlign: "left", cursor: "pointer" }}
            >
              <span style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 14, background: labelTile[a.label], display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name={labelIcon[a.label]} size={22} stroke={1.9} />
              </span>
              <span style={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 15, fontWeight: 800 }}>{a.label === "work" ? "Work" : a.label === "other" ? "Other" : "Home"}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: C.graphite, overflow: "hidden", textOverflow: "ellipsis" }}>{[a.line, a.area].filter(Boolean).join(", ")}</span>
              </span>
              <span style={{ width: 24, height: 24, flexShrink: 0, boxSizing: "border-box", borderRadius: 12, border: on ? 0 : "1.5px solid #CFCBC4", background: on ? C.ink : C.white, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {on && <Icon name="check" size={12} stroke={3.6} color="#FFFFFF" />}
              </span>
            </button>
          );
        })}
      </div>
      <Link href={addHref} style={{ height: 52, border: "1.5px dashed #BDB9B1", borderRadius: 999, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15, fontWeight: 800, textDecoration: "none" }}>
        <Icon name="add" size={16} stroke={2.6} />
        Add address
      </Link>
    </>
  );
}

/** "Use my current location" sky pill. */
export function LocateLink({ href }: { href: string }) {
  return (
    <Link href={href} style={{ height: 40, padding: "0 14px 0 12px", borderRadius: 999, background: C.sky, color: C.ink, display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 800, textDecoration: "none", whiteSpace: "nowrap" }}>
      <Icon name="locate" size={16} stroke={2.2} />
      Use my current location
    </Link>
  );
}

/** Small card showing the pin chosen on the map (state not drawn in the design; same language as address rows). */
export function PinCard({ street, area, changeHref, onClear }: { street: string; area: string; changeHref: string; onClear?: () => void }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 10px 10px 12px", borderRadius: 18, background: C.white }}>
      <span style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 13, background: C.mint, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name="address" size={20} />
      </span>
      <span style={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 1 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: C.pebble }}>Map pin set</span>
        <span style={{ fontSize: 14, fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{street || "Pinned location"}</span>
        {area && <span style={{ fontSize: 12.5, fontWeight: 600, color: C.graphite, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{area}</span>}
      </span>
      <Link href={changeHref} style={{ height: 44, display: "flex", alignItems: "center", color: C.ink, textDecoration: "none" }}>
        <span style={{ height: 34, padding: "0 14px", borderRadius: 999, background: C.soap, display: "flex", alignItems: "center", fontSize: 14, fontWeight: 800 }}>Change</span>
      </Link>
      {onClear && (
        <button type="button" onClick={onClear} aria-label="Remove map pin" style={{ width: 34, height: 44, border: 0, background: "transparent", color: C.pebble, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }}>
          <Icon name="close" size={16} stroke={2.2} />
        </button>
      )}
    </div>
  );
}
