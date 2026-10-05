"use client";

import { useState } from "react";
import { Icon, ItemIcon } from "@/components/icons";
import { C, Em, LoadingScreen, Screen, TopBar } from "@/components/ui";
import { useCatalog } from "@/lib/data";
import { rs } from "@/lib/format";

const groupsDef = [
  ["clothes", "Clothes"],
  ["shoes", "Shoes"],
  ["home", "Household"],
] as const;

export default function PricesPage() {
  const { catalog } = useCatalog();
  const [tab, setTab] = useState<string | null>(null);
  if (!catalog) return <LoadingScreen label="Loading prices" />;
  const svc = catalog.services.find((s) => s.id === tab) ?? catalog.services[0];
  const s = catalog.settings;

  const groups = groupsDef
    .map(([id, name]) => ({ id, name, rows: catalog.items.filter((i) => i.category === id && catalog.priceOf(svc.id, i.id) !== undefined) }))
    .filter((g) => g.rows.length > 0);

  const terms: { tile: string; icon: "scooter" | "shield" | "receipt"; title: string; text: string }[] = [
    { tile: C.mint, icon: "scooter", title: "Pickup & delivery", text: s.terms_pickup },
    { tile: C.peach, icon: "shield", title: "Damaged or lost items", text: s.terms_damage },
    { tile: C.lilac, icon: "receipt", title: "Payment", text: s.terms_payment },
  ];

  return (
    <Screen>
      <TopBar title="Prices & terms" backHref="/profile" />
      <main className="lm-scroll" style={{ flexGrow: 1, minHeight: 0, padding: "18px 12px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div role="group" aria-label="Service" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
          {catalog.services.map((x) => {
            const on = x.id === svc.id;
            return (
              <button key={x.id} type="button" aria-pressed={on} onClick={() => setTab(x.id)} style={{ color: C.ink, height: 52, boxSizing: "border-box", borderRadius: 999, border: `2px solid ${on ? C.ink : C.white}`, background: on ? x.colour : C.white, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15, fontWeight: 800, cursor: "pointer", transition: "background-color 0.2s ease, scale 0.16s cubic-bezier(0.2, 0.8, 0.2, 1)" }}>
                <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: 5, background: x.colour, boxShadow: "inset 0 0 0 1.5px #141414" }} />
                {x.name}
              </button>
            );
          })}
        </div>
        <section style={{ display: "flex", flexDirection: "column", gap: 4, padding: "18px 20px", borderRadius: 24, background: svc.colour }}>
          <span style={{ fontSize: 26, lineHeight: 1.1, fontWeight: 800, letterSpacing: "-0.03em" }}>{svc.name}</span>
          <span style={{ fontSize: 14, lineHeight: 1.4, fontWeight: 600, color: "#3F3D39" }}>{svc.long_desc}</span>
        </section>
        {groups.map((g) => (
          <section key={g.id} style={{ display: "flex", flexDirection: "column", padding: "6px 16px 8px", borderRadius: 24, background: C.white }}>
            <h2 style={{ margin: 0, padding: "12px 2px 6px", fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: C.pebble }}>{g.name}</h2>
            {g.rows.map((r) => (
              <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 60, borderTop: `1px solid ${C.rule}` }}>
                <span style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 14, background: C.soap, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <ItemIcon id={r.id} size={30} layer={svc.colour} />
                </span>
                <span style={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 1 }}>
                  <span style={{ fontSize: 15, fontWeight: 800 }}>{r.name}</span>
                  {r.note && <span style={{ fontSize: 12.5, fontWeight: 600, color: C.pebble }}>{r.note}</span>}
                </span>
                <span style={{ fontSize: 15, fontWeight: 800, whiteSpace: "nowrap" }}>{rs(catalog.priceOf(svc.id, r.id)!)}</span>
              </div>
            ))}
          </section>
        ))}
        <div style={{ display: "flex", gap: 10, padding: "12px 14px", borderRadius: 18, background: "#ECEAE4", fontSize: 13, lineHeight: 1.4, fontWeight: 600, color: C.graphite }}>
          <Icon name="info" size={18} stroke={2} color="#55534E" style={{ marginTop: 1 }} />
          <span>Prices are per piece unless noted. We confirm the final amount after checking your clothes at pickup.</span>
        </div>
        <section style={{ display: "flex", flexDirection: "column", padding: "6px 18px", borderRadius: 24, background: C.white }}>
          <h2 style={{ margin: 0, padding: "14px 0 8px", fontSize: 20, fontWeight: 800, letterSpacing: "-0.02em" }}>
            Good to <Em size={24}>know</Em>
          </h2>
          {terms.map((t) => (
            <div key={t.title} style={{ display: "flex", gap: 12, padding: "14px 0", borderTop: `1px solid ${C.rule}` }}>
              <span style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 13, background: t.tile, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name={t.icon} size={20} stroke={1.8} />
              </span>
              <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 15, fontWeight: 800 }}>{t.title}</span>
                <span style={{ fontSize: 13, lineHeight: 1.4, fontWeight: 600, color: C.graphite, whiteSpace: "pre-line" }}>{t.text}</span>
              </span>
            </div>
          ))}
        </section>
      </main>
    </Screen>
  );
}
