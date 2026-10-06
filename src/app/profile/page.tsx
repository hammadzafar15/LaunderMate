"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Icon } from "@/components/icons";
import { labelIcon, labelTile } from "@/components/pickers";
import { C, DockArea, Em, NavDock, Overline, PageTitle, Screen, Sheet, Skeleton, shadowInk } from "@/components/ui";
import { useAddresses, useProfile, useSession } from "@/lib/data";
import { labelName, prettyPhone } from "@/lib/format";
import { forgetCheckout, toast, useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";

const PROFILE_FILL = "M15.5 8.5 a3.5 3.5 0 1 1 -7 0 a3.5 3.5 0 1 1 7 0 Z M5 20 Q5.5 14.5 12 14.5 Q18.5 14.5 19 20 Z";

export default function ProfilePage() {
  const session = useSession();
  return (
    <Screen>
      {session === null && <PageTitle plain="Your" accent="profile" />}
      {session === undefined ? (
        <main className="lm-still" style={{ flexGrow: 1, padding: 16, display: "flex", flexDirection: "column", gap: 10 }} role="status" aria-label="Loading profile">
          <Skeleton h={260} r={34} />
          <Skeleton h={48} r={18} />
          <Skeleton h={68} r={22} />
        </main>
      ) : session ? (
        <LoggedIn userId={session.user.id} email={session.user.email ?? ""} />
      ) : (
        <LoggedOut />
      )}
      {session ? (
        <div style={{ padding: "0 16px max(16px, env(safe-area-inset-bottom))", flexShrink: 0 }}><NavDock active="profile" /></div>
      ) : <DockArea active="profile" />}
    </Screen>
  );
}

function MoreList({ onLogout }: { onLogout?: () => void }) {
  const row = (href: string, label: string, last = false) => (
    <Link href={href} style={{ display: "flex", alignItems: "center", gap: 12, height: 56, borderBottom: last ? "none" : `1px solid ${C.rule}`, color: C.ink, textDecoration: "none" }}>
      <span style={{ flexGrow: 1, fontSize: 15, fontWeight: 800 }}>{label}</span>
      <Icon name="open" size={18} stroke={2.2} />
    </Link>
  );
  return (
    <>
      <Overline style={{ marginTop: 10 }}>More</Overline>
      <section style={{ display: "flex", flexDirection: "column", padding: "2px 14px 2px 18px", borderRadius: 22, background: C.white }}>
        {row("/contact", "Help & contact")}
        {row("/prices", "Prices & terms")}
        {row("/privacy", "Privacy policy", !onLogout)}
        {onLogout && (
          <button type="button" onClick={onLogout} style={{ color: C.ink, display: "flex", alignItems: "center", gap: 12, height: 60, fontSize: 15, fontWeight: 800, background: "none", border: 0, padding: 0, cursor: "pointer", textAlign: "left" }}>
            <span style={{ width: 36, height: 36, flexShrink: 0, borderRadius: 12, background: C.peach, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="log-out" size={18} stroke={2.2} />
            </span>
            Log out
          </button>
        )}
      </section>
    </>
  );
}

function ProfileMenu() {
  const rows = [
    { href: "/contact", label: "Help & contact", icon: "chat" as const, color: C.mint },
    { href: "/prices", label: "Prices & terms", icon: "receipt" as const, color: C.lemon },
    { href: "/privacy", label: "Privacy policy", icon: "shield" as const, color: C.lilac },
  ];
  return (
    <section aria-label="Help and policies" style={{ marginTop: 4, display: "flex", flexDirection: "column", padding: "0 14px", borderRadius: 26, background: C.white }}>
      {rows.map((row, i) => (
        <Link key={row.href} href={row.href} style={{ display: "flex", alignItems: "center", gap: 12, height: 60, borderBottom: i < rows.length - 1 ? `1px solid ${C.rule}` : undefined, color: C.ink, textDecoration: "none" }}>
          <span style={{ width: 38, height: 38, flexShrink: 0, borderRadius: 12, background: row.color, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name={row.icon} size={19} /></span>
          <span style={{ flexGrow: 1, fontSize: 15, fontWeight: 800 }}>{row.label}</span>
          <Icon name="open" size={18} stroke={2.2} />
        </Link>
      ))}
    </section>
  );
}

function LoggedOut() {
  return (
    <main className="lm-scroll lm-still" style={{ flexGrow: 1, minHeight: 0, padding: "12px 12px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
      <section style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "22px 18px 18px", borderRadius: 28, background: C.white, textAlign: "center" }}>
        <div aria-hidden="true" style={{ position: "relative", width: 200, height: 150 }}>
          <span style={{ position: "absolute", left: 34, top: 4, width: 140, height: 140, borderRadius: 70, background: C.sky }} />
          <span style={{ position: "absolute", left: 0, top: 96, width: 84, height: 38, borderRadius: 999, background: C.lemon, transform: "rotate(-10deg)" }} />
          <span style={{ position: "absolute", left: 150, top: 10, width: 44, height: 44, borderRadius: 22, background: C.mint }} />
          <span style={{ position: "absolute", left: 20, top: 20, width: 18, height: 18, boxSizing: "border-box", borderRadius: 9, border: "1.8px solid #141414", background: C.white, animation: "lmFloat 4.6s ease-in-out infinite" }} />
          <span style={{ position: "absolute", left: 168, top: 96, width: 14, height: 14, boxSizing: "border-box", borderRadius: 7, border: "1.6px solid #141414", background: C.peach, animation: "lmFloat 4s ease-in-out -1.6s infinite" }} />
          <span style={{ position: "absolute", left: 62, top: 30, width: 84, height: 84, borderRadius: 28, background: C.white, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 18px 30px -18px rgba(20, 20, 20, 0.45)" }}>
            <Icon name="profile" size={44} stroke={1.5} fill={[C.lilac, PROFILE_FILL]} />
          </span>
        </div>
        <h2 style={{ margin: 0, fontSize: 26, lineHeight: 1.05, fontWeight: 800, letterSpacing: "-0.03em" }}>
          Save your <Em size={32}>details</Em>
        </h2>
        <p style={{ margin: 0, maxWidth: 290, fontSize: 15, lineHeight: 1.45, fontWeight: 500, color: C.graphite }}>Log in to save your addresses and details. Your orders show up on any phone.</p>
        <div style={{ alignSelf: "stretch", marginTop: 4, display: "flex", flexDirection: "column", gap: 8 }}>
          <Link href="/login?next=/profile" style={{ height: 56, borderRadius: 999, background: C.ink, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 16, fontWeight: 800, textDecoration: "none", boxShadow: shadowInk }}>
            Log in
            <Icon name="next" size={18} stroke={2.4} />
          </Link>
          <span style={{ fontSize: 13, fontWeight: 700, color: C.graphite }}>No account needed to order.</span>
        </div>
      </section>
      <MoreList />
    </main>
  );
}

function LoggedIn({ userId, email }: { userId: string; email: string }) {
  const router = useRouter();
  const qc = useQueryClient();
  const profile = useProfile(userId);
  const addresses = useAddresses(userId);
  const [sheet, setSheet] = useState<"logout" | null>(null);
  const [busy, setBusy] = useState(false);
  const p = profile.data;
  const firstName = p?.full_name?.trim().split(/\s+/)[0] || "there";
  const displayEmail = p?.email || email;

  async function logout() {
    setBusy(true);
    await supabase().auth.signOut();
    forgetCheckout();
    useStore.setState({ guestTokens: [] });
    qc.clear();
    setBusy(false);
    setSheet(null);
    toast("You're logged out");
    router.replace("/profile");
  }

  if (profile.isLoading || addresses.isLoading)
    return (
      <main className="lm-still" style={{ flexGrow: 1, padding: 16, display: "flex", flexDirection: "column", gap: 10 }} role="status" aria-label="Loading profile">
        <Skeleton h={260} r={34} />
        <Skeleton h={84} r={26} />
      </main>
    );

  return (
    <main className="lm-scroll lm-still" style={{ flexGrow: 1, minHeight: 0, padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
      <section aria-labelledby="profile-greeting" style={{ position: "relative", overflow: "hidden", display: "flex", flexDirection: "column", gap: 20, padding: "22px 20px 20px", borderRadius: 34, background: C.lilac }}>
        <span aria-hidden="true" style={{ position: "absolute", right: -36, top: -40, width: 120, height: 120, borderRadius: 60, background: C.sky, animation: "lmFloat 6s ease-in-out infinite" }} />
        <span aria-hidden="true" style={{ position: "absolute", right: 96, top: 26, width: 28, height: 28, borderRadius: 14, background: C.lemon, animation: "lmFloat 6s ease-in-out 1.4s infinite" }} />
        <span aria-hidden="true" style={{ position: "absolute", right: 40, top: 118, width: 14, height: 14, borderRadius: 7, background: C.white, animation: "lmFloat 6s ease-in-out 2.2s infinite" }} />
        <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <span aria-hidden="true" style={{ width: 72, height: 72, flexShrink: 0, borderRadius: 36, background: C.white, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="profile" size={36} stroke={1.7} fill={[C.sky, PROFILE_FILL]} />
          </span>
        </div>
        <div style={{ position: "relative", display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
          <div style={{ flex: "1 1 160px", minWidth: 0, display: "flex", flexDirection: "column", gap: 8 }}>
            <h1 id="profile-greeting" style={{ margin: 0, fontSize: 34, lineHeight: 1.02, fontWeight: 800, letterSpacing: "-0.035em", overflowWrap: "anywhere" }}>Hi, <Em size={44}>{firstName}.</Em></h1>
            <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 700, color: "#3F3D39" }}>
              <Icon name="mail" size={16} stroke={2} />
              <span title={displayEmail} style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{displayEmail}</span>
            </span>
            {p?.phone && <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 700, color: "#3F3D39" }}><Icon name="call" size={16} stroke={2} />{prettyPhone(p.phone)}</span>}
          </div>
          <Link href="/profile/edit" style={{ flexShrink: 0, height: 44, padding: "0 14px 0 12px", borderRadius: 999, background: C.white, color: C.ink, display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 800, textDecoration: "none" }}>
            <Icon name="edit" size={16} stroke={2} />Edit profile
          </Link>
        </div>
      </section>

      <h2 style={{ margin: "8px 4px 0", fontSize: 20, fontWeight: 800, letterSpacing: "-0.02em" }}>Your <Em size={24}>addresses</Em></h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {(addresses.data ?? []).map((a) => (
        <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 14, minHeight: 84, boxSizing: "border-box", padding: "12px 14px", borderRadius: 26, background: C.white }}>
          <span style={{ width: 52, height: 52, flexShrink: 0, borderRadius: 17, background: labelTile[a.label], display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name={labelIcon[a.label]} size={26} />
          </span>
          <span style={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 17, fontWeight: 800 }}>
              {labelName(a.label)}
              {a.is_default && <span style={{ height: 22, padding: "0 8px", flexShrink: 0, borderRadius: 999, background: C.ink, color: C.white, display: "flex", alignItems: "center", fontSize: 11, fontWeight: 800 }}>Default</span>}
            </span>
            <span title={[a.line, a.area].filter(Boolean).join(", ")} style={{ fontSize: 14, lineHeight: 1.35, fontWeight: 600, color: C.graphite, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{[a.line, a.area].filter(Boolean).join(", ")}</span>
          </span>
          <Link href={`/profile/addresses/${a.id}`} aria-label={`Edit ${labelName(a.label)} address`} style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 22, background: C.soap, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="edit" size={16} stroke={2} />
          </Link>
        </div>
      ))}
      <Link href="/profile/addresses/new" style={{ color: C.ink, height: 52, boxSizing: "border-box", border: "1.5px dashed #BDB9B1", borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15, fontWeight: 800, textDecoration: "none" }}>
        <Icon name="add" size={16} stroke={2.6} />
        Add address
      </Link>
      </div>

      <ProfileMenu />
      <button type="button" onClick={() => setSheet("logout")} style={{ marginTop: 4, height: 56, borderRadius: 999, background: C.white, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15, fontWeight: 800, border: 0, cursor: "pointer" }}>
        <Icon name="log-out" size={18} stroke={2} />Log out
      </button>

      <Sheet open={sheet === "logout"} onClose={() => setSheet(null)} label="Log out?" bg={C.white} gap={16}>
        <span style={{ width: 52, height: 52, borderRadius: 18, background: C.lilac, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="log-out" size={26} />
        </span>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 28, lineHeight: 1.05, fontWeight: 800, letterSpacing: "-0.03em" }}>
            Log <Em size={34}>out?</Em>
          </h2>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.45, fontWeight: 500, color: C.graphite }}>
            Your addresses and orders stay saved in your account. Log back in with <span style={{ fontWeight: 800, color: C.ink }}>{p?.email || email}</span> anytime.
          </p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
          <button type="button" onClick={logout} disabled={busy} style={sheetInk}>
            {busy ? "Logging out…" : "Log out"}
          </button>
          <button type="button" onClick={() => setSheet(null)} style={sheetOutline}>
            Cancel
          </button>
        </div>
      </Sheet>

    </main>
  );
}

const sheetInk: React.CSSProperties = { height: 60, borderRadius: 999, background: "#141414", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 16, fontWeight: 800, border: 0, cursor: "pointer", boxShadow: shadowInk };
const sheetOutline: React.CSSProperties = { height: 56, boxSizing: "border-box", borderRadius: 999, border: "1.5px solid #141414", background: "#FFFFFF", color: "#141414", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 800, cursor: "pointer" };
