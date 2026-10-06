"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { ItemIcon } from "@/components/icons";
import { SegmentedTabs } from "@/components/segmented-tabs";
import { Stepper } from "@/components/stepper";
import { Bottom, C, CtaBar, CtaHint, LoadingScreen, Screen, StepHeader } from "@/components/ui";
import { useCatalog, useHydrated } from "@/lib/data";
import { itemsLabel, rs } from "@/lib/format";
import { lineKey, useStore } from "@/lib/store";
import { useCartTotals } from "@/lib/cart";

const cats = [
  { id: "all", name: "All" },
  { id: "clothes", name: "Clothes" },
  { id: "shoes", name: "Shoes" },
  { id: "home", name: "Household" },
] as const;

export default function AddClothesPage() {
  const router = useRouter();
  const { catalog } = useCatalog();
  const hydrated = useHydrated();
  const picked = useStore((s) => s.services);
  const qty = useStore((s) => s.qty);
  const bump = useStore((s) => s.bump);
  const totals = useCartTotals();
  const [tab, setTab] = useState<string | null>(null);
  const [cat, setCat] = useState<(typeof cats)[number]["id"]>("all");
  // The list appears straight away on entry; only rows that come in after a service or category switch cascade.
  const [switched, setSwitched] = useState(false);

  const services = useMemo(() => (catalog?.services ?? []).filter((s) => picked.includes(s.id)), [catalog, picked]);
  const svc = services.find((s) => s.id === tab) ?? services[0];

  useEffect(() => {
    if (hydrated && catalog && services.length === 0) router.replace("/");
  }, [hydrated, catalog, services.length, router]);

  if (!hydrated || !catalog || !svc) return <LoadingScreen label="Loading clothes" />;

  const countFor = (sid: string) => Object.entries(qty).reduce((a, [k, n]) => (k.startsWith(sid + ":") ? a + n : a), 0);
  const rows = catalog.items.filter((i) => (cat === "all" || i.category === cat) && catalog.priceOf(svc.id, i.id) !== undefined);
  const visibleCats = cats.filter((c) => c.id === "all" || catalog.items.some((i) => i.category === c.id && catalog.priceOf(svc.id, i.id) !== undefined));

  return (
    <Screen>
      <StepHeader title="Add clothes" step={2} backHref="/" backLabel="Back to services" paddingBottom={0}>
        {services.length > 1 && (
          <SegmentedTabs
            id="clothes-tab"
            panelId="clothes-panel"
            label="Services"
            value={svc.id}
            onChange={(id) => {
              setSwitched(true);
              setTab(id);
            }}
            tabs={services.map((s) => ({ id: s.id, label: s.name, colour: s.colour, count: countFor(s.id) }))}
          />
        )}
        <div className="lm-scroll" style={{ display: "flex", gap: 22, overflowX: "auto", overflowY: "hidden", padding: "0 6px", borderBottom: `1px solid ${C.line}` }}>
          {visibleCats.map((c) => {
            const on = c.id === cat;
            return (
              <button
                key={c.id}
                type="button"
                className="lm-category"
                aria-pressed={on}
                onClick={() => {
                  setSwitched(true);
                  setCat(c.id);
                }}
                style={{ flexShrink: 0, height: 40, padding: 0, marginBottom: -1, border: 0, borderBottom: "2px solid transparent", background: "transparent", color: on ? C.ink : C.pebble, fontSize: 14, fontWeight: on ? 800 : 600, cursor: "pointer" }}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </StepHeader>
      <main id="clothes-panel" role={services.length > 1 ? "tabpanel" : undefined} aria-labelledby={services.length > 1 ? `clothes-tab-${svc.id}` : undefined} tabIndex={0} className="lm-scroll" style={{ flexGrow: 1, minHeight: 0, padding: "12px 12px 12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "2px 4px 10px", fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: C.pebble }}>
          <span style={{ width: 10, height: 10, borderRadius: 5, background: svc.colour, boxShadow: "inset 0 0 0 1px rgba(20, 20, 20, 0.18)" }} />
          <span>{svc.name} · price per piece</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", padding: "2px 14px", borderRadius: 24, background: C.white }}>
          {rows.map((i, idx) => {
            const n = qty[lineKey(svc.id, i.id)] ?? 0;
            const price = catalog.priceOf(svc.id, i.id)!;
            return (
              <ItemRow key={i.id} rise={switched} delay={Math.min(idx, 8) * 0.03} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 0", borderBottom: `1px solid ${idx === rows.length - 1 ? "transparent" : C.rule}` }}>
                <span style={{ width: 54, height: 54, flexShrink: 0, borderRadius: 18, background: n > 0 ? svc.colour : C.soap, display: "flex", alignItems: "center", justifyContent: "center", transition: "background-color 0.2s ease, scale 0.16s cubic-bezier(0.2, 0.8, 0.2, 1)" }}>
                  <ItemIcon id={i.id} layer={n > 0 ? "#FFFFFF" : svc.colour} />
                </span>
                <span style={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ fontSize: 16, fontWeight: 800, letterSpacing: "-0.01em" }}>{i.name}</span>
                  {i.note && <span style={{ fontSize: 12.5, fontWeight: 600, color: C.pebble }}>{i.note}</span>}
                  <span style={{ fontSize: 14, fontWeight: 800 }}>{rs(price)}</span>
                </span>
                <Stepper n={n} name={i.name} onInc={() => bump(svc.id, i.id, 1)} onDec={() => bump(svc.id, i.id, -1)} />
              </ItemRow>
            );
          })}
        </div>
        <p style={{ margin: "14px 4px 0", fontSize: 13, lineHeight: 1.4, fontWeight: 500, color: C.pebble }}>Can&apos;t find an item? Add it as a note on the next screen.</p>
      </main>
      <Bottom>
        {totals.pieces > 0 ? (
          <CtaBar small={itemsLabel(totals.pieces)} big={rs(totals.total)} action="Review" href="/order/review" />
        ) : (
          <CtaHint>Add at least one item to continue</CtaHint>
        )}
      </Bottom>
    </Screen>
  );
}

/** A list row that rises in only if it was added after the screen opened; `rise` is read once, at mount. */
function ItemRow({ rise, delay, style, children }: { rise: boolean; delay: number; style: CSSProperties; children: ReactNode }) {
  const [animate] = useState(rise);
  return (
    <div className={animate ? "lm-rise" : undefined} style={animate ? { ...style, animationDelay: `${delay}s`, animationFillMode: "backwards" } : style}>
      {children}
    </div>
  );
}
