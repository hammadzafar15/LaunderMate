"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { InfoNote, ItemsCard, TotalsCard } from "@/components/order-parts";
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

  useEffect(() => {
    if (hydrated && catalog && t.pieces === 0) router.replace("/");
  }, [hydrated, catalog, t.pieces, router]);

  if (!hydrated || !catalog || t.pieces === 0) return <LoadingScreen label="Loading your order" />;

  return (
    <Screen>
      <StepHeader title="Review order" step={3} backHref="/order/clothes" backLabel="Back to clothes" />
      <main className="lm-scroll" style={{ flexGrow: 1, minHeight: 0, padding: "14px 16px 16px", display: "flex", flexDirection: "column", gap: 18 }}>
        <ItemsCard
          title="Your items"
          pieces={t.pieces}
          groups={t.groups.map((g) => ({ key: g.serviceId, name: g.serviceName, colour: g.colour, lines: g.lines.map((l) => ({ key: l.key, name: l.itemName, qty: l.qty, total: l.total })) }))}
          action={<PillLink href="/order/clothes">Edit</PillLink>}
        />
        <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <label htmlFor="lm-note" style={{ fontSize: 15, fontWeight: 800, padding: "0 4px" }}>
            Instructions <span style={{ fontWeight: 600, color: C.pebble }}>(optional)</span>
          </label>
          <textarea
            id="lm-note"
            className="lm-field"
            rows={2}
            maxLength={1000}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="e.g. Ink stain on the white shirt pocket"
            style={{ color: C.ink, width: "100%", boxSizing: "border-box", padding: "14px 16px", border: `1.5px solid ${C.line}`, borderRadius: 18, background: C.white, fontSize: 15, fontWeight: 600, lineHeight: 1.4, resize: "none", outline: "none" }}
          />
        </section>
        <TotalsCard pieces={t.pieces} clothes={t.clothes} fee={t.fee} total={t.total} note={<InfoNote>We confirm the final amount after checking your clothes at pickup.</InfoNote>} />
      </main>
      <Bottom>
        <CtaBar small={itemsLabel(t.pieces)} big={rs(t.total)} action="Pickup details" href="/order/pickup" />
      </Bottom>
    </Screen>
  );
}
