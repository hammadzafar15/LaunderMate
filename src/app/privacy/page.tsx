"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import type { UiIconName } from "@/components/icons/data";
import { C, Em, LoadingScreen, Screen, TopBar } from "@/components/ui";
import { useCatalog } from "@/lib/data";

export default function PrivacyPage() {
  const { catalog } = useCatalog();
  if (!catalog) return <LoadingScreen label="Loading privacy policy" />;
  const s = catalog.settings;

  return (
    <Screen>
      <TopBar title="Privacy policy" backHref="/profile" />
      <main className="lm-scroll" style={{ flexGrow: 1, minHeight: 0, padding: "18px 12px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
        <section style={{ display: "flex", flexDirection: "column", gap: 6, padding: "18px 20px", borderRadius: 24, background: C.lilac }}>
          <span style={{ fontSize: 26, lineHeight: 1.1, fontWeight: 800, letterSpacing: "-0.03em" }}>
            The <Em size={31}>short</Em> version
          </span>
          <span style={{ fontSize: 14.5, lineHeight: 1.45, fontWeight: 600, color: "#3F3D39" }}>We only collect what we need to pick up, clean and deliver your laundry. We never sell your details.</span>
        </section>
        <Block tile={C.sky} icon="receipt" title="What we collect">
          <p style={p}>When you order or make an account, we keep:</p>
          <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
            {["Your name, phone number and email", "Pickup addresses and your map pin", "Your orders: clothes, services, instructions and totals", "Basic device info, so the app works and we can fix bugs"].map((t) => (
              <li key={t} style={{ display: "flex", gap: 10, fontSize: 14.5, lineHeight: 1.45, fontWeight: 600 }}>
                <span aria-hidden="true" style={{ width: 6, height: 6, flexShrink: 0, marginTop: 8, borderRadius: 3, background: C.ink }} />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </Block>
        <Block tile={C.lemon} icon="pickup" title="Why we use it">
          <p style={p}>
            To schedule pickups, call you about them, deliver your clothes back, send your order receipt and log-in codes, remind you before a pickup if you turn on reminders, and fill in your details next time. We may also contact you now and then about our service.
          </p>
        </Block>
        <Block tile={C.mint} icon="profile" title="Who sees it">
          <p style={p}>Our team and riders see your name, phone and address for your pickup. We use trusted services to send emails and run the app. They only get what they need for that job.</p>
        </Block>
        <Block tile={C.peach} icon="time" title="How long we keep it">
          <p style={p}>
            While you have an account, plus {s.privacy_retention_account} after your last order for our records. Guest orders are kept for {s.privacy_retention_guest}. If you delete your account, we remove your profile and saved addresses, and keep your name, phone and email on our customer list.
          </p>
        </Block>
        <Block tile={C.lilac} icon="shield" title="Your choices">
          <p style={p}>You can edit your details in Profile anytime, or delete your account from Profile → Edit → Delete account. Ask us for a copy of your data, or to be removed from our customer list, at any time.</p>
        </Block>
        <Block tile={C.sky} icon="chat" title="Questions?">
          <p style={p}>
            Message us from Help &amp; contact, or email {s.privacy_email}. We reply within {s.privacy_reply_time}.
          </p>
        </Block>
        <p style={{ margin: "4px 4px 0", fontSize: 12.5, lineHeight: 1.4, fontWeight: 600, color: C.pebble }}>Last updated {s.privacy_updated}. If we change this policy, we&apos;ll tell you in the app before it applies.</p>
      </main>
    </Screen>
  );
}

const p: React.CSSProperties = { margin: 0, fontSize: 14.5, lineHeight: 1.5, fontWeight: 500, color: "#3F3D39" };

function Block({ tile, icon, title, children }: { tile: string; icon: UiIconName; title: string; children: ReactNode }) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 10, padding: 18, borderRadius: 24, background: C.white }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 13, background: tile, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name={icon} size={20} />
        </span>
        <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800, letterSpacing: "-0.01em" }}>{title}</h2>
      </div>
      {children}
    </section>
  );
}
