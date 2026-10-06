"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { OrderSummaryCard } from "@/components/order-parts";
import { Bottom, C, CtaBar, LoadingScreen, PillLink, Screen, StepHeader } from "@/components/ui";
import { useCatalog, useHydrated } from "@/lib/data";
import { itemsLabel, rs } from "@/lib/format";
import { useStore } from "@/lib/store";
import { useCartTotals } from "@/lib/cart";

export default function ReviewPage() {
  const router = useRouter();
  const { catalog } = useCatalog();
  const hydrated = useHydrated();
  const instructions = useStore((s) => s.instructions);
  const setInstructions = useStore((s) => s.setInstructions);
  const t = useCartTotals();
  const [noteOpen, setNoteOpen] = useState(false);

  useEffect(() => {
    if (hydrated && catalog && t.pieces === 0) router.replace("/");
  }, [hydrated, catalog, t.pieces, router]);

  if (!hydrated || !catalog || t.pieces === 0) return <LoadingScreen label="Loading your order" />;

  const showNote = noteOpen || instructions.length > 0;

  return (
    <Screen>
      <StepHeader title="Review order" step={3} backHref="/order/clothes" backLabel="Back to clothes" />
      <main className="lm-scroll lm-stagger" style={{ flexGrow: 1, minHeight: 0, padding: "14px 12px 16px", display: "flex", flexDirection: "column", gap: 18 }}>
        <OrderSummaryCard
          title="Your items"
          pieces={t.pieces}
          groups={t.groups.map((g) => ({ key: g.serviceId, name: g.serviceName, colour: g.colour, lines: g.lines.map((l) => ({ key: l.key, name: l.itemName, qty: l.qty, total: l.total })) }))}
          action={<PillLink href="/order/clothes">Edit</PillLink>}
          fee={t.fee}
          total={t.total}
        />

        <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {showNote ? (
            <>
              <label htmlFor="lm-note" style={{ fontSize: 15, fontWeight: 800, padding: "0 4px" }}>
                Instructions <span style={{ fontWeight: 600, color: C.pebble }}>(optional)</span>
              </label>
              <textarea
                id="lm-note"
                className="lm-field"
                rows={2}
                maxLength={1000}
                autoFocus={noteOpen && instructions.length === 0}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="e.g. Ink stain on the white shirt pocket"
                style={{ color: C.ink, width: "100%", boxSizing: "border-box", padding: "14px 16px", border: `1.5px solid ${C.line}`, borderRadius: 18, background: C.white, fontSize: 15, fontWeight: 600, lineHeight: 1.4, resize: "none", outline: "none" }}
              />
            </>
          ) : (
            <button
              type="button"
              aria-expanded="false"
              onClick={() => setNoteOpen(true)}
              style={{ width: "100%", height: 56, boxSizing: "border-box", padding: "0 16px", border: 0, borderRadius: 18, background: C.white, color: C.ink, display: "flex", alignItems: "center", gap: 12, fontSize: 15, fontWeight: 700, textAlign: "left", cursor: "pointer" }}
            >
              <Icon name="note" size={20} stroke={1.9} />
              <span style={{ flexGrow: 1 }}>
                Add instructions <span style={{ fontWeight: 600, color: C.pebble }}>(optional)</span>
              </span>
              <Icon name="add" size={20} stroke={2.2} />
            </button>
          )}
        </section>
      </main>
      <Bottom>
        <CtaBar small={itemsLabel(t.pieces)} big={rs(t.total)} action="Pickup details" href="/order/pickup" />
      </Bottom>
    </Screen>
  );
}
