"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Icon } from "@/components/icons";
import { ItemsCard, TotalsCard } from "@/components/order-parts";
import { labelIcon, labelTile } from "@/components/pickers";
import { C, CardHead, Em, LoadingScreen, PillLink, Screen, Sheet, StatusPill, StatusTracker, TopBar, shadowInk } from "@/components/ui";
import { NotFoundView } from "@/components/states";
import { useCatalog, useOrder } from "@/lib/data";
import { labelName, orderNo, shortDate, whenLabel } from "@/lib/format";
import { reorder } from "@/lib/reorder";
import { toast, useStore } from "@/lib/store";
import { friendlyError, supabase } from "@/lib/supabase";
import type { Order } from "@/lib/types";

const reasons = ["Changed my mind", "Wrong items", "Time doesn't suit me", "Something else"];

export default function OrderDetailsPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = use(params);
  const n = Number(number);
  const router = useRouter();
  const qc = useQueryClient();
  const { catalog } = useCatalog();
  const order = useOrder(n);
  const tokens = useStore((s) => s.guestTokens);
  const [sheet, setSheet] = useState(false);
  const [reason, setReason] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  if (order.isLoading || !catalog) return <LoadingScreen label="Loading order" />;
  const o = order.data;
  if (!o) return <NotFoundView />;

  const cancelled = o.status === "cancelled";
  const colourOf = (sid: string | null) => catalog.service(sid ?? "")?.colour ?? C.sky;
  const groups = groupItems(o, colourOf);
  const clothes = o.items.reduce((a, i) => a + i.line_total, 0);

  async function cancel() {
    setCancelling(true);
    const { error } = await supabase().rpc("cancel_order", { p_order_id: o!.id, p_tokens: tokens, p_reason: reason });
    setCancelling(false);
    if (error) return toast(friendlyError(error), "danger");
    setSheet(false);
    toast("Order cancelled. Nothing to pay.");
    qc.invalidateQueries({ queryKey: ["orders"] });
    qc.invalidateQueries({ queryKey: ["slots"] });
  }

  return (
    <Screen>
      <TopBar title={orderNo(o.number)} sub={`Placed ${whenLabel(o.created_at)}`} backHref="/orders" backLabel="Back to orders" />
      <main className="lm-scroll" style={{ flexGrow: 1, minHeight: 0, padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
        {cancelled ? (
          <section aria-label="Order status" style={{ display: "flex", alignItems: "center", gap: 14, padding: 18, borderRadius: 24, background: C.white }}>
            <span style={{ width: 52, height: 52, flexShrink: 0, borderRadius: 18, background: "#ECEAE4", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="close" size={24} stroke={2.2} color="#55534E" />
            </span>
            <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
              <span style={{ height: 24, padding: "0 10px", borderRadius: 999, background: "#ECEAE4", color: C.graphite, display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 800, whiteSpace: "nowrap" }}>
                <Icon name="close" size={13} stroke={3} color="#55534E" />
                Cancelled
              </span>
              <span style={{ fontSize: 16, fontWeight: 800 }}>Cancelled {whenLabel(o.cancelled_at ?? o.created_at)}</span>
              <span style={{ fontSize: 13, lineHeight: 1.4, fontWeight: 600, color: C.graphite }}>{o.cancel_reason === "By LaunderMate" ? "We cancelled this order. Nothing to pay." : "You cancelled this order. Nothing to pay."}</span>
            </span>
          </section>
        ) : (
          <section aria-label="Order status" style={{ display: "flex", flexDirection: "column", gap: 16, padding: 18, borderRadius: 24, background: C.white }}>
            <StatusPill status={o.status} style={{ alignSelf: "flex-start" }} />
            <StatusTracker status={o.status} />
            {o.status === "delivered" && o.delivered_at && <span style={{ fontSize: 13, fontWeight: 600, color: C.graphite }}>Delivered {whenLabel(o.delivered_at)}. Thanks for using LaunderMate!</span>}
          </section>
        )}

        <section style={{ display: "flex", flexDirection: "column", padding: "6px 18px 18px", borderRadius: 24, background: C.white }}>
          <CardHead title={o.status === "picked_up" || o.status === "delivered" ? "Pickup & delivery" : "Pickup"} right={o.can_change ? <PillLink href={`/orders/${o.number}/change-pickup`}>Change</PillLink> : undefined} />
          <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingTop: 14, borderTop: `1px solid ${C.rule}` }}>
            <InfoRow tile={C.sky} icon="time" title={`${shortDate(o.pickup_date)} · ${o.slot_label}`} sub={cancelled ? "Pickup slot released" : o.picked_up_at ? `Picked up ${whenLabel(o.picked_up_at)}` : "Rider calls when nearby"} struck={cancelled} />
            {(o.status === "picked_up" || o.status === "delivered") && o.return_date && (
              <InfoRow tile={C.lemon} icon="delivery" title={o.status === "delivered" ? "Delivered" : `Back by ${shortDate(o.return_date)}`} sub={o.status === "delivered" ? whenLabel(o.delivered_at ?? o.created_at) : catalog.settings.return_window} />
            )}
            {o.address_line && <InfoRow tile={labelTile[o.address_label ?? "home"]} icon={labelIcon[o.address_label ?? "home"]} title={labelName(o.address_label)} sub={[o.address_line, o.address_area].filter(Boolean).join(", ")} tileOverride={C.mint} />}
          </div>
        </section>

        <ItemsCard
          title="Items"
          pieces={o.item_count}
          groups={groups}
          footer={
            o.instructions ? (
              <div style={{ display: "flex", gap: 10, marginTop: 16, padding: "12px 14px", borderRadius: 16, background: C.soap }}>
                <Icon name="edit" size={18} style={{ marginTop: 1 }} />
                <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase", color: C.pebble }}>Instructions</span>
                  <span style={{ fontSize: 14, lineHeight: 1.4, fontWeight: 600 }}>{o.instructions}</span>
                </span>
              </div>
            ) : undefined
          }
        />

        {cancelled ? (
          <TotalsCard pieces={o.item_count} clothes={clothes} fee={o.delivery_fee} totalLabel="To pay" struck={o.est_total} total={0} note={<span style={{ fontSize: 13, lineHeight: 1.4, fontWeight: 500, color: C.graphite }}>This order was cancelled, so there&apos;s nothing to pay.</span>} />
        ) : o.final_total != null ? (
          <TotalsCard
            pieces={o.item_count}
            clothes={clothes}
            fee={o.delivery_fee}
            totalLabel={o.status === "delivered" ? "Paid" : "Total to pay"}
            struck={o.final_total !== o.est_total ? o.est_total : undefined}
            total={o.final_total}
            note={<span style={{ fontSize: 13, lineHeight: 1.4, fontWeight: 500, color: C.graphite }}>{o.status === "delivered" ? "Paid in cash on delivery." : "Confirmed after checking your clothes. Pay the rider in cash when your clothes come back."}</span>}
          />
        ) : (
          <TotalsCard pieces={o.item_count} clothes={clothes} fee={o.delivery_fee} total={o.est_total} note={<span style={{ fontSize: 13, lineHeight: 1.4, fontWeight: 500, color: C.graphite }}>Final amount confirmed after we check your clothes at pickup.</span>} />
        )}

        {o.can_change && (
          <button type="button" onClick={() => setSheet(true)} style={{ alignSelf: "center", height: 44, padding: "0 12px", display: "flex", alignItems: "center", gap: 6, color: C.danger, fontSize: 15, fontWeight: 800, background: "none", border: 0, cursor: "pointer" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M7 7 L17 17 M17 7 L7 17" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Cancel order
          </button>
        )}
      </main>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8, padding: "8px 16px max(16px, env(safe-area-inset-bottom))", flexShrink: 0 }}>
        {o.can_change ? (
          <Link href={`/orders/${o.number}/change-pickup`} style={outlineBtn}>
            Change pickup
          </Link>
        ) : (
          <Link href={`/contact?order=${o.number}`} style={outlineBtn}>
            <Icon name="chat" size={18} stroke={2.2} />
            Contact us
          </Link>
        )}
        {o.can_change || o.status === "picked_up" ? (
          o.can_change ? (
            <Link href={`/contact?order=${o.number}`} style={inkBtn}>
              <Icon name="chat" size={18} />
              Contact us
            </Link>
          ) : (
            <Link href="/" style={inkBtn}>
              New order
            </Link>
          )
        ) : (
          <button type="button" onClick={() => reorder(o, catalog) && router.push("/order/review")} style={{ ...inkBtn, border: 0, cursor: "pointer" }}>
            <Icon name="reorder" size={18} stroke={2.2} />
            Reorder
          </button>
        )}
      </div>

      <Sheet open={sheet} onClose={() => setSheet(false)} label="Cancel this order?" bg={C.white} gap={16}>
        <span style={{ width: 52, height: 52, borderRadius: 18, background: C.peach, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="close" size={26} stroke={1.9} />
        </span>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 28, lineHeight: 1.05, fontWeight: 800, letterSpacing: "-0.03em" }}>
            Cancel this <Em size={34}>order?</Em>
          </h2>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.45, fontWeight: 500, color: C.graphite }}>
            {orderNo(o.number)} · Pickup {shortDate(o.pickup_date)}, {o.slot_label}. You can cancel until our rider is on the way. Nothing to pay.
          </p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 800 }}>
            Tell us why <span style={{ fontWeight: 600, color: C.pebble }}>(optional)</span>
          </span>
          <div role="group" aria-label="Reason" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {reasons.map((r) => {
              const on = r === reason;
              return (
                <button key={r} type="button" aria-pressed={on} onClick={() => setReason(on ? null : r)} style={{ color: on ? C.white : C.ink, height: 44, padding: "0 14px", boxSizing: "border-box", borderRadius: 999, border: `1.5px solid ${on ? C.ink : C.line}`, background: on ? C.ink : C.white, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
                  {r}
                </button>
              );
            })}
          </div>
        </div>
        <Link href={`/orders/${o.number}/change-pickup`} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 12px 12px 14px", borderRadius: 18, background: C.soap, color: C.ink, textDecoration: "none" }}>
          <Icon name="time" size={20} />
          <span style={{ flexGrow: 1, fontSize: 14, fontWeight: 600, color: C.graphite }}>Only the time doesn&apos;t work?</span>
          <span style={{ fontSize: 14, fontWeight: 800, textDecoration: "underline", textUnderlineOffset: 3 }}>Change pickup</span>
        </Link>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
          <button type="button" onClick={cancel} disabled={cancelling} style={{ height: 60, borderRadius: 999, background: C.danger, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 16, fontWeight: 800, border: 0, cursor: "pointer" }}>
            {cancelling ? "Cancelling…" : "Yes, cancel order"}
          </button>
          <button type="button" onClick={() => setSheet(false)} style={{ height: 56, boxSizing: "border-box", borderRadius: 999, border: `1.5px solid ${C.ink}`, background: C.white, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 800, cursor: "pointer" }}>
            Keep order
          </button>
        </div>
      </Sheet>
    </Screen>
  );
}

function InfoRow({ tile, icon, title, sub, struck, tileOverride }: { tile: string; icon: "time" | "home" | "work" | "address" | "delivery"; title: string; sub: string; struck?: boolean; tileOverride?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <span style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 13, background: tileOverride ?? tile, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name={icon} size={20} />
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: 1, minWidth: 0 }}>
        <span style={{ fontSize: 15, fontWeight: 800, color: struck ? C.pebble : C.ink, textDecoration: struck ? "line-through" : "none" }}>{title}</span>
        <span style={{ fontSize: 13, fontWeight: 600, color: C.graphite }}>{sub}</span>
      </span>
    </div>
  );
}

function groupItems(o: Order, colourOf: (sid: string | null) => string) {
  const groups: { key: string; name: string; colour: string; lines: { key: string; name: string; qty: number; total: number }[] }[] = [];
  o.items.forEach((i, idx) => {
    let g = groups.find((x) => x.name === i.service_name);
    if (!g) {
      g = { key: i.service_name, name: i.service_name, colour: colourOf(i.service_id), lines: [] };
      groups.push(g);
    }
    g.lines.push({ key: String(idx), name: i.item_name, qty: i.qty, total: i.line_total });
  });
  return groups;
}

const outlineBtn: React.CSSProperties = { height: 56, borderRadius: 999, border: "1.5px solid #141414", boxSizing: "border-box", background: "#FFFFFF", color: "#141414", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15, fontWeight: 800, textDecoration: "none" };
const inkBtn: React.CSSProperties = { height: 56, borderRadius: 999, background: "#141414", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15, fontWeight: 800, textDecoration: "none", boxShadow: shadowInk };
