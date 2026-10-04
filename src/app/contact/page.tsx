"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Icon } from "@/components/icons";
import { C, DockArea, Em, Screen, Skeleton } from "@/components/ui";
import { useCatalog, useOrders, useSession } from "@/lib/data";
import { orderNo, telLink, waLink } from "@/lib/format";

export default function ContactPage() {
  return (
    <Suspense>
      <Contact />
    </Suspense>
  );
}

function Contact() {
  const sp = useSearchParams();
  const { catalog } = useCatalog();
  const session = useSession();
  const orders = useOrders(session !== undefined);
  const s = catalog?.settings;

  const fromQuery = Number(sp.get("order"));
  const latest = (orders.data ?? []).find((o) => ["awaiting_confirmation", "confirmed", "picked_up"].includes(o.status)) ?? orders.data?.[0];
  const num = Number.isFinite(fromQuery) && fromQuery > 0 ? fromQuery : latest?.number;
  const ref = num ? ` (order ${orderNo(num)})` : "";

  const quick: { tile: string; icon: Parameters<typeof Icon>[0]["name"]; label: string; text: string }[] = [
    { tile: C.sky, icon: "pickup", label: "Where is my order?", text: `Hi LaunderMate, where is my order${ref}?` },
    { tile: C.lemon, icon: "time", label: "Change my pickup time", text: `Hi LaunderMate, I'd like to change my pickup time${ref}.` },
    { tile: C.mint, icon: "orders", label: "Ask about a price", text: `Hi LaunderMate, I have a question about a price${ref}.` },
    { tile: C.lilac, icon: "chat", label: "Something else", text: `Hi LaunderMate${ref}, ` },
  ];

  return (
    <Screen>
      <header style={{ display: "flex", flexDirection: "column", gap: 8, padding: "26px 16px 8px", flexShrink: 0 }}>
        <h1 style={{ margin: 0, fontSize: 34, lineHeight: 1.05, fontWeight: 800, letterSpacing: "-0.035em" }}>
          We&apos;re here <Em size={40}>to help</Em>
        </h1>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.4, fontWeight: 500, color: C.graphite }}>Questions about an order or pricing? Message us on WhatsApp.</p>
      </header>
      <main className="lm-scroll" style={{ flexGrow: 1, minHeight: 0, padding: "14px 16px 16px", display: "flex", flexDirection: "column", gap: 14 }}>
        {!s ? (
          <Skeleton h={220} r={28} />
        ) : (
          <section style={{ display: "flex", flexDirection: "column", gap: 16, padding: 20, borderRadius: 28, background: C.ink, color: C.white }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <svg width="40" height="40" viewBox="0 0 48 48" aria-hidden="true">
                <rect width="48" height="48" rx="15" fill="#FFFFFF" />
                <circle cx="24" cy="26.5" r="12.5" fill="none" stroke="#141414" strokeWidth="3.2" />
                <path d="M13.15 27.5 C16.5 24.5 20 24.5 23.5 27.5 C27 30.5 31 30.5 34.85 27.5 A10.9 10.9 0 0 1 13.15 27.5 Z" fill="#C7E6FD" />
                <circle cx="29.5" cy="20.5" r="2.1" fill="#141414" />
                <circle cx="11" cy="9.5" r="1.7" fill="#141414" />
                <circle cx="16.5" cy="9.5" r="1.7" fill="#141414" opacity="0.45" />
              </svg>
              <span role="img" aria-label="LaunderMate" style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 1 }}>
                launder
                <span className="lm-serif" style={{ fontSize: 27, letterSpacing: "-0.02em" }}>
                  mate
                </span>
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 14, fontWeight: 600, color: "#D9D6D0" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Icon name="time" size={18} stroke={2} />
                {s.opening_hours}
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Icon name="address" size={18} stroke={2} />
                {s.shop_address}
              </span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <a
                href={waLink(s.whatsapp_number, num ? `Hi LaunderMate, about my order ${orderNo(num)}` : "Hi LaunderMate")}
                target="_blank"
                rel="noopener noreferrer"
                style={{ flexGrow: 1, height: 54, borderRadius: 999, background: C.white, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15, fontWeight: 800, textDecoration: "none" }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M20 11.5 Q20 17.5 12.5 17.5 Q11 17.5 9.7 17.2 L5.5 19.5 L6.4 15.8 Q4 14.2 4 11.5 Q4 5.5 12 5.5 Q20 5.5 20 11.5 Z" fill="#CBEBD0" transform="translate(1.2 1.2)" />
                  <path d="M20 11.5 Q20 17.5 12.5 17.5 Q11 17.5 9.7 17.2 L5.5 19.5 L6.4 15.8 Q4 14.2 4 11.5 Q4 5.5 12 5.5 Q20 5.5 20 11.5 Z" stroke="#141414" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Chat on WhatsApp
              </a>
              <a href={telLink(s.call_number)} style={{ width: 112, height: 54, boxSizing: "border-box", borderRadius: 999, border: "1.5px solid #5E5B56", color: C.white, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15, fontWeight: 800, textDecoration: "none" }}>
                <Icon name="call" size={18} stroke={2} />
                Call us
              </a>
            </div>
          </section>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: "6px 4px 0" }}>
          <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: C.pebble }}>Quick questions</span>
          <span style={{ fontSize: 13, fontWeight: 500, color: C.graphite }}>{num ? "Opens WhatsApp with your order number filled in." : "Opens WhatsApp with your question filled in."}</span>
        </div>
        <section style={{ display: "flex", flexDirection: "column", padding: "4px 10px", borderRadius: 24, background: C.white }}>
          {quick.map((q, i) => (
            <a
              key={q.label}
              href={s ? waLink(s.whatsapp_number, q.text) : "#"}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "flex", alignItems: "center", gap: 14, height: 64, padding: "0 6px", borderBottom: i < quick.length - 1 ? `1px solid ${C.rule}` : "none", color: C.ink, textDecoration: "none" }}
            >
              <span style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 13, background: q.tile, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name={q.icon} size={20} />
              </span>
              <span style={{ flexGrow: 1, fontSize: 15, fontWeight: 800 }}>{q.label}</span>
              <Icon name="open" size={18} stroke={2.2} />
            </a>
          ))}
        </section>
      </main>
      <DockArea active="chat" />
    </Screen>
  );
}
