"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { C, DockArea, Em, PageTitle, Screen, Skeleton, StatusPill, StatusTracker, shadowInk } from "@/components/ui";
import { useCatalog, useOrders, useSession } from "@/lib/data";
import { dayLabel, dayMonth, orderNo, pcs, rs, shortDate, tsKey } from "@/lib/format";
import { reorder } from "@/lib/reorder";
import { serviceIcons } from "@/components/icons/data";
import type { Order } from "@/lib/types";
import type { Catalog } from "@/lib/data";

type OrdersTab = "progress" | "past";

export default function OrdersPage() {
  const [tab, setTab] = useState<OrdersTab>("progress");
  const tabButtons = useRef<Record<OrdersTab, HTMLButtonElement | null>>({ progress: null, past: null });
  const session = useSession();
  const { catalog } = useCatalog();
  const orders = useOrders(session !== undefined);
  const list = orders.data ?? [];
  const active = list.filter((o) => ["awaiting_confirmation", "confirmed", "picked_up"].includes(o.status));
  const past = list.filter((o) => o.status === "delivered" || o.status === "cancelled");
  const loading = session === undefined || orders.isLoading || !catalog;

  return (
    <Screen>
      <PageTitle plain="My" accent="orders" />
      <div role="tablist" aria-label="Order status" style={{ display: "flex", gap: 4, padding: 4, margin: "8px 12px 0", borderRadius: 999, background: C.white, flexShrink: 0 }}>
        {([
          { id: "progress", label: "In progress", count: active.length },
          { id: "past", label: "Past orders", count: past.length },
        ] as const).map((t) => (
          <button
            key={t.id}
            ref={(button) => { tabButtons.current[t.id] = button; }}
            id={`orders-tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            aria-controls="orders-panel"
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            onKeyDown={(event) => {
              let next: OrdersTab;
              if (event.key === "ArrowLeft" || event.key === "ArrowRight") next = t.id === "progress" ? "past" : "progress";
              else if (event.key === "Home") next = "progress";
              else if (event.key === "End") next = "past";
              else return;
              event.preventDefault();
              setTab(next);
              tabButtons.current[next]?.focus();
            }}
            style={{ flexGrow: 1, flexBasis: 0, minWidth: 0, height: 48, border: 0, borderRadius: 999, background: tab === t.id ? C.sky : "transparent", color: tab === t.id ? C.ink : C.graphite, fontSize: 15, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer", transition: "background-color 0.2s ease, scale 0.16s cubic-bezier(0.2, 0.8, 0.2, 1)", padding: "0 6px" }}
          >
            <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.label}</span>
            {!loading && t.count > 0 && <span style={{ minWidth: 22, height: 22, padding: "0 6px", boxSizing: "border-box", borderRadius: 11, background: tab === t.id ? C.ink : "#EDEBE6", color: tab === t.id ? C.white : C.ink, fontSize: 12, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{t.count}</span>}
          </button>
        ))}
      </div>
      <main key={tab} role="tabpanel" id="orders-panel" aria-labelledby={`orders-tab-${tab}`} tabIndex={0} className="lm-scroll" style={{ flexGrow: 1, minHeight: 0, padding: "12px 12px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
        {loading ? (
          <div role="status" aria-label="Loading orders" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Skeleton h={tab === "progress" ? 300 : 68} r={28} />
            <Skeleton h={68} r={22} />
          </div>
        ) : (
          <>
            {!session && <LoginBanner />}
            {tab === "progress" ? (
              active.length === 0 ? <EmptyOrders tab="progress" /> : active.map((o) => <ActiveCard key={o.id} order={o} catalog={catalog!} />)
            ) : past.length === 0 ? (
              <EmptyOrders tab="past" />
            ) : (
              <>
                {past.map((o) => (o.status === "cancelled" ? <CancelledRow key={o.id} order={o} /> : <PastRow key={o.id} order={o} catalog={catalog!} />))}
                {past.some((o) => o.status === "delivered") && (
                  <p style={{ margin: "2px 4px 0", fontSize: 13, lineHeight: 1.4, fontWeight: 500, color: C.pebble }}>Reorder adds the same clothes to a new order. You can change anything before placing it.</p>
                )}
              </>
            )}
          </>
        )}
      </main>
      <DockArea active="orders" />
    </Screen>
  );
}

function LoginBanner() {
  return (
    <Link href="/login?next=/orders" style={{ display: "flex", alignItems: "center", gap: 12, padding: 14, borderRadius: 22, background: C.sky, color: C.ink, textDecoration: "none" }}>
      <span style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 14, background: C.white, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name="phone" size={22} />
      </span>
      <span style={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontSize: 15, lineHeight: 1.25, fontWeight: 800 }}>Log in to see all your orders on any phone</span>
        <span style={{ fontSize: 12.5, lineHeight: 1.35, fontWeight: 600, color: "#3F4A55" }}>Showing orders placed on this phone.</span>
      </span>
      <span style={{ height: 40, padding: "0 14px", flexShrink: 0, borderRadius: 999, background: C.ink, color: C.white, display: "flex", alignItems: "center", fontSize: 13, fontWeight: 800 }}>Log in</span>
    </Link>
  );
}

function EmptyOrders({ tab }: { tab: OrdersTab }) {
  return (
    <div style={{ flexGrow: 1, padding: "8px 0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, textAlign: "center" }}>
      <div aria-hidden="true" style={{ position: "relative", width: 240, height: 210, flexShrink: 0 }}>
        <span style={{ position: "absolute", left: 30, top: 10, width: 180, height: 180, borderRadius: 90, background: C.sky }} />
        <span style={{ position: "absolute", left: 0, top: 128, width: 96, height: 44, borderRadius: 999, background: C.lemon, transform: "rotate(-10deg)" }} />
        <span style={{ position: "absolute", left: 172, top: 22, width: 54, height: 54, borderRadius: 27, background: C.lilac }} />
        <span style={{ position: "absolute", left: 20, top: 28, width: 22, height: 22, boxSizing: "border-box", borderRadius: 11, border: "1.8px solid #141414", background: C.white, animation: "lmFloat 4.6s ease-in-out infinite" }} />
        <span style={{ position: "absolute", left: 196, top: 120, width: 16, height: 16, boxSizing: "border-box", borderRadius: 8, border: "1.6px solid #141414", background: C.mint, animation: "lmFloat 4s ease-in-out -1.6s infinite" }} />
        <svg width="132" height="132" viewBox="0 0 64 64" fill="none" style={{ position: "absolute", left: 54, top: 34 }}>
          <path d="M13.5 25 Q14.5 12.5 26 14 Q30.5 15 31 25 Z" fill="#CBEBD0" stroke="#141414" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M29 25 L30.5 14.5 L36.5 11.5 Q40 14.5 43.5 11.5 L50 14.5 L52.5 25 Z" fill="#F1F1A1" stroke="#141414" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M9.5 24 H54.5 L50.8 52.5 Q50.3 56 46.8 56 H17.2 Q13.7 56 13.2 52.5 Z" fill="#FFFFFF" transform="translate(2.5 2.5)" />
          <path d="M9.5 24 H54.5 L50.8 52.5 Q50.3 56 46.8 56 H17.2 Q13.7 56 13.2 52.5 Z" fill="#FFFFFF" stroke="#141414" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M10.5 31 H53.5 M19 36.5 L23.5 50.5 M27.5 36.5 L32 50.5 M36 36.5 L40.5 50.5" stroke="#141414" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M43 22 V38 Q43 42 47 42 H50.5 Q54 42 54 38.5 Q54 35.5 50.5 35.5 H49 V22 Z" fill="#E1D6F9" stroke="#141414" strokeWidth="2.6" strokeLinejoin="round" />
        </svg>
      </div>
      <h2 style={{ margin: "4px 0 0", fontSize: 28, lineHeight: 1.05, fontWeight: 800, letterSpacing: "-0.03em" }}>
        {tab === "progress" ? <>No orders <Em size={34}>in progress</Em></> : <>No past orders <Em size={34}>yet</Em></>}
      </h2>
      <p style={{ margin: 0, maxWidth: 290, fontSize: 15, lineHeight: 1.45, fontWeight: 500, color: C.graphite }}>
        {tab === "progress" ? "Your next pickup will appear here. Start an order to schedule one." : "Delivered and cancelled orders appear here. You can reorder a delivered order in one tap."}
      </p>
      <Link href="/" style={{ marginTop: 10, alignSelf: "stretch", height: 60, borderRadius: 999, background: C.ink, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 16, fontWeight: 800, textDecoration: "none", boxShadow: shadowInk }}>
        Start an order
        <Icon name="next" size={18} stroke={2.4} />
      </Link>
      <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 700, color: C.graphite }}>
        <Icon name="scooter" size={16} stroke={1.8} />
        Free pickup &amp; delivery
      </span>
    </div>
  );
}

function ActiveCard({ order: o, catalog }: { order: Order; catalog: Catalog }) {
  const byService = new Map<string, number>();
  for (const i of o.items) byService.set(i.service_id ?? "", (byService.get(i.service_id ?? "") ?? 0) + i.qty);
  const names = [...new Set(o.items.map((i) => i.service_name))].join(", ");
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 14, padding: 18, borderRadius: 28, background: C.white }}>
      <div aria-hidden="true" style={{ display: "flex", gap: 3, height: 8 }}>
        {[...byService.entries()].map(([sid, q]) => (
          <span key={sid} style={{ flexGrow: q, borderRadius: 4, background: catalog.service(sid)?.colour ?? C.sky }} />
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em" }}>{orderNo(o.number)}</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: C.graphite }}>
            Placed {dayLabel(o.created_at)} · {pcs(o.item_count)}
          </span>
        </div>
        <StatusPill status={o.status} style={{ marginTop: 2 }} />
      </div>
      <StatusTracker status={o.status} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "12px 14px", borderRadius: 18, background: C.soap, fontSize: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          <span style={{ fontWeight: 600, color: C.graphite }}>{o.status === "picked_up" ? "Back by" : "Pickup"}</span>
          <span style={{ fontWeight: 800, textAlign: "right" }}>{o.status === "picked_up" && o.return_date ? `${shortDate(o.return_date)}, ${catalog.settings.return_window}` : `${shortDate(o.pickup_date)}, ${o.slot_label}`}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          <span style={{ fontWeight: 600, color: C.graphite }}>Services</span>
          <span style={{ fontWeight: 800, textAlign: "right" }}>{names}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          <span style={{ fontWeight: 600, color: C.graphite }}>{o.final_total != null ? "Total" : "Estimated total"}</span>
          <span style={{ fontWeight: 800 }}>{rs(o.final_total ?? o.est_total)}</span>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: o.can_change ? "repeat(2, minmax(0, 1fr))" : "1fr", gap: 8 }}>
        {o.can_change && (
          <Link href={`/orders/${o.number}/change-pickup`} style={{ height: 48, borderRadius: 999, border: `1.5px solid ${C.ink}`, boxSizing: "border-box", color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, textDecoration: "none" }}>
            Change pickup
          </Link>
        )}
        <Link href={`/orders/${o.number}`} style={{ height: 48, borderRadius: 999, background: C.ink, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, textDecoration: "none" }}>
          View details
        </Link>
      </div>
    </section>
  );
}

function PastRow({ order: o, catalog }: { order: Order; catalog: Catalog }) {
  const router = useRouter();
  const sid = o.items[0]?.service_id ?? "wash-iron";
  const svc = catalog.service(sid);
  const icon = serviceIcons[sid];
  const names = [...new Set(o.items.map((i) => i.service_name))].join(", ");
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 12px 12px 14px", borderRadius: 22, background: C.white }}>
      <Link href={`/orders/${o.number}`} style={{ display: "flex", alignItems: "center", gap: 12, flexGrow: 1, minWidth: 0, color: C.ink, textDecoration: "none" }}>
        <span style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 14, background: svc?.colour ?? C.sky, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {icon && (
            <svg width="30" height="30" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <path d={icon.f} fill="#FFFFFF" transform="translate(3 3)" />
              <path d={icon.l} stroke="#141414" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
        <span style={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 15, fontWeight: 800 }}>
            {orderNo(o.number)} · {rs(o.final_total ?? o.est_total)}
          </span>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: C.graphite }}>
            <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}>{names}, </span>
            {o.status === "delivered" ? `Delivered ${dayMonth(tsKey(o.delivered_at ?? o.created_at))}` : `Placed ${dayLabel(o.created_at)}`} · {pcs(o.item_count)}
          </span>
        </span>
      </Link>
      <button
        type="button"
        onClick={() => reorder(o, catalog) && router.push("/order/review")}
        style={{ flexShrink: 0, height: 44, padding: "0 14px", borderRadius: 999, border: `1.5px solid ${C.ink}`, boxSizing: "border-box", background: C.white, color: C.ink, display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 800, cursor: "pointer" }}
      >
        <Icon name="reorder" size={15} stroke={2.2} />
        Reorder
      </button>
    </div>
  );
}

function CancelledRow({ order: o }: { order: Order }) {
  return (
    <Link href={`/orders/${o.number}`} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 22, background: C.white, color: C.ink, textDecoration: "none" }}>
      <span style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 14, background: "#ECEAE4", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name="close" size={20} stroke={2.2} color="#55534E" />
      </span>
      <span style={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 800 }}>
          {orderNo(o.number)}
          <span style={{ height: 24, padding: "0 10px", borderRadius: 999, background: "#ECEAE4", color: C.graphite, display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 800, whiteSpace: "nowrap" }}>
            <Icon name="close" size={13} stroke={3} color="#55534E" />
            Cancelled
          </span>
        </span>
        <span style={{ fontSize: 12.5, fontWeight: 600, color: C.graphite }}>
          Cancelled {dayLabel(o.cancelled_at ?? o.created_at)} · <span style={{ textDecoration: "line-through" }}>{rs(o.est_total)}</span> · {pcs(o.item_count)}
        </span>
      </span>
      <Icon name="open" size={18} stroke={2.2} />
    </Link>
  );
}
