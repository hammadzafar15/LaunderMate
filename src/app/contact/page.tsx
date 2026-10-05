"use client";

import Link from "next/link";
import { Suspense, type CSSProperties } from "react";
import { useSearchParams } from "next/navigation";
import { Icon } from "@/components/icons";
import { C, Em, NavDock, Screen, Skeleton, shadowInk } from "@/components/ui";
import { useCatalog, useOrders, useSession } from "@/lib/data";
import { orderNo, telLink, waLink } from "@/lib/format";
import styles from "./contact.module.css";

const cardStyle: CSSProperties = { display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 18, minHeight: 132, boxSizing: "border-box", padding: 16, borderRadius: 28, color: C.ink, textDecoration: "none", minWidth: 0 };
const tileStyle: CSSProperties = { width: 42, height: 42, flexShrink: 0, borderRadius: 14, background: C.white, display: "flex", alignItems: "center", justifyContent: "center" };

export default function ContactPage() {
  return (
    <Suspense>
      <Contact />
    </Suspense>
  );
}

function Contact() {
  const sp = useSearchParams();
  const { catalog, error, refetch } = useCatalog();
  const session = useSession();
  const orders = useOrders(session !== undefined);
  const s = catalog?.settings;

  const fromQuery = Number(sp.get("order"));
  const latest = (orders.data ?? []).find((o) => ["awaiting_confirmation", "confirmed", "picked_up"].includes(o.status)) ?? orders.data?.[0];
  const num = Number.isFinite(fromQuery) && fromQuery > 0 ? fromQuery : latest?.number;

  const cards = [
    { title: "Call us", icon: "call" as const, color: C.lemon, value: s?.call_number, href: s?.call_number ? telLink(s.call_number) : undefined },
    { title: "Visit the shop", icon: "address" as const, color: C.sky, value: s?.shop_address, href: s?.shop_address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.shop_address)}` : undefined },
  ];

  return (
    <Screen>
      <main className="lm-scroll" style={{ flexGrow: 1, minHeight: 0, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
        <section aria-labelledby="contact-title" style={{ position: "relative", overflow: "hidden", display: "flex", flexDirection: "column", gap: 22, padding: "22px 20px 20px", borderRadius: 34, background: C.mint }}>
          <span aria-hidden="true" className={styles.float} style={{ position: "absolute", right: -30, top: -34, width: 110, height: 110, borderRadius: 55, background: C.lemon }} />
          <span aria-hidden="true" className={styles.float} style={{ position: "absolute", right: 92, top: 22, width: 26, height: 26, borderRadius: 13, background: C.sky, animationDelay: "1.4s" }} />
          <span aria-hidden="true" className={styles.float} style={{ position: "absolute", right: 34, top: 196, width: 14, height: 14, borderRadius: 7, background: C.white, animationDelay: "2.2s" }} />
          <div aria-hidden="true" style={{ position: "relative", display: "flex", flexDirection: "column", gap: 8, paddingTop: 48 }}>
            <span style={{ alignSelf: "flex-start", background: C.white, color: C.ink, borderRadius: "20px 20px 20px 6px", maxWidth: 240, padding: "10px 14px", fontSize: 14, lineHeight: 1.35, fontWeight: 700 }}>Hi! Can I add one more bag to my pickup?</span>
            <span style={{ alignSelf: "flex-end", background: C.ink, color: C.white, borderRadius: "20px 20px 6px 20px", maxWidth: 240, padding: "10px 14px", fontSize: 14, lineHeight: 1.35, fontWeight: 700 }}>Of course, Ayesha. Just bring it along!</span>
            <span style={{ alignSelf: "flex-start", display: "flex", gap: 5, padding: "13px 14px", borderRadius: "20px 20px 20px 6px", background: C.white }}>
              {[0, 0.15, 0.3].map((delay) => <span key={delay} className={styles.dot} style={{ width: 7, height: 7, borderRadius: 4, background: C.ink, animationDelay: `${delay}s` }} />)}
            </span>
          </div>
          <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 8 }}>
            <h1 id="contact-title" style={{ margin: 0, fontSize: 34, lineHeight: 1.02, fontWeight: 800, letterSpacing: "-0.035em" }}>
              Questions?<br /><Em size={42}>Just say hi.</Em>
            </h1>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.4, fontWeight: 600, color: "#3F3D39" }}>Message us about an order, prices or pickup.</p>
          </div>
          {s ? (
            <a
              href={waLink(s.whatsapp_number, num ? `Hi LaunderMate, about my order ${orderNo(num)}` : "Hi LaunderMate")}
              target="_blank"
              rel="noopener noreferrer"
              style={{ position: "relative", height: 60, flexShrink: 0, borderRadius: 999, background: C.ink, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: 16, fontWeight: 800, textDecoration: "none", boxShadow: shadowInk }}
            >
              <span style={{ width: 34, height: 34, flexShrink: 0, borderRadius: 17, background: C.white, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name="chat" size={20} stroke={2} color={C.ink} fill={[C.mint, "M20 11.5 Q20 17.5 12.5 17.5 Q11 17.5 9.7 17.2 L5.5 19.5 L6.4 15.8 Q4 14.2 4 11.5 Q4 5.5 12 5.5 Q20 5.5 20 11.5 Z"]} />
              </span>
              Chat on WhatsApp
              <Icon name="next" size={18} stroke={2.4} />
            </a>
          ) : error ? (
            <div role="alert" style={{ position: "relative", padding: 16, borderRadius: 18, background: C.white, fontSize: 14, color: C.graphite }}>
              <p style={{ margin: "0 0 10px" }}>We couldn&apos;t load our contact details.</p>
              <button type="button" onClick={() => void refetch()} style={{ border: 0, borderRadius: 999, padding: "10px 18px", background: C.ink, color: C.white, fontWeight: 800, cursor: "pointer" }}>Try again</button>
            </div>
          ) : (
            <div role="status" aria-label="Loading contact options" style={{ position: "relative" }}><Skeleton h={60} r={999} /></div>
          )}
        </section>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
          {cards.map((card) => (
            <a key={card.title} href={card.href} aria-disabled={!card.href} target={card.icon === "address" ? "_blank" : undefined} rel={card.icon === "address" ? "noopener noreferrer" : undefined} style={{ ...cardStyle, background: card.color }}>
              <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span style={tileStyle}><Icon name={card.icon} size={21} /></span>
                <span style={{ width: 32, height: 32, flexShrink: 0, borderRadius: 16, background: "rgba(255, 255, 255, 0.6)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="next" size={15} stroke={2.4} style={{ transform: "rotate(-45deg)" }} /></span>
              </span>
              <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 17, fontWeight: 800 }}>{card.title}</span>
                {s || error ? <span style={{ fontSize: 13, lineHeight: 1.35, fontWeight: 600, color: "#3F3D39", overflowWrap: "anywhere" }}>{card.value || "Unavailable"}</span> : <Skeleton h={18} r={6} />}
              </span>
            </a>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 12px 12px 16px", borderRadius: 22, background: C.white }}>
          <Icon name="time" size={20} stroke={2} />
          <span style={{ flexGrow: 1, minWidth: 0, fontSize: 15, fontWeight: 800 }}>{s ? s.opening_hours : error ? "Hours unavailable" : <Skeleton h={20} r={6} />}</span>
          <span style={{ height: 30, padding: "0 12px", flexShrink: 0, borderRadius: 999, background: C.mint, display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 800 }}>
            <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 4, background: "#1F8A4C" }} />Shop hours
          </span>
        </div>
        <Link href="/orders" style={{ alignSelf: "center", marginTop: 4, minHeight: 40, padding: "0 8px", display: "flex", alignItems: "center", gap: 6, color: C.graphite, fontSize: 13, fontWeight: 700, textDecoration: "none" }}>
          Change or cancel a pickup in <span style={{ color: C.ink, fontWeight: 800, textDecoration: "underline", textUnderlineOffset: 3 }}>Orders</span>
        </Link>
      </main>
      <div style={{ padding: "0 16px max(16px, env(safe-area-inset-bottom))", flexShrink: 0 }}>
        <NavDock active="chat" />
      </div>
    </Screen>
  );
}
