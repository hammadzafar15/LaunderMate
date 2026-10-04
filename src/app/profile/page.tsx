"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Icon } from "@/components/icons";
import { labelIcon, labelTile } from "@/components/pickers";
import { C, DockArea, Em, Overline, PageTitle, Screen, Sheet, Skeleton, shadowInk } from "@/components/ui";
import { useAddresses, useOrders, useProfile, useSession } from "@/lib/data";
import { labelName, prettyPhone } from "@/lib/format";
import { forgetCheckout, toast, useStore } from "@/lib/store";
import { friendlyError, supabase } from "@/lib/supabase";

const PROFILE_FILL = "M15.5 8.5 a3.5 3.5 0 1 1 -7 0 a3.5 3.5 0 1 1 7 0 Z M5 20 Q5.5 14.5 12 14.5 Q18.5 14.5 19 20 Z";

export default function ProfilePage() {
  const session = useSession();
  return (
    <Screen>
      <PageTitle plain="Your" accent="profile" />
      {session === undefined ? (
        <main style={{ flexGrow: 1, padding: "12px 16px", display: "flex", flexDirection: "column", gap: 12 }} role="status" aria-label="Loading profile">
          <Skeleton h={92} r={28} />
          <Skeleton h={48} r={18} />
          <Skeleton h={68} r={22} />
        </main>
      ) : session ? (
        <LoggedIn userId={session.user.id} email={session.user.email ?? ""} />
      ) : (
        <LoggedOut />
      )}
      <DockArea active="profile" />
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
          <button type="button" onClick={onLogout} style={{ color: C.ink, display: "flex", alignItems: "center", gap: 10, height: 56, fontSize: 15, fontWeight: 800, background: "none", border: 0, padding: 0, cursor: "pointer", textAlign: "left" }}>
            <Icon name="log-out" size={18} stroke={2} />
            Log out
          </button>
        )}
      </section>
    </>
  );
}

function LoggedOut() {
  return (
    <main className="lm-scroll" style={{ flexGrow: 1, minHeight: 0, padding: "12px 16px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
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
  const orders = useOrders();
  const [sheet, setSheet] = useState<"logout" | "delete" | null>(null);
  const [busy, setBusy] = useState(false);
  const p = profile.data;
  const inProgress = (orders.data ?? []).some((o) => o.user_id === userId && ["awaiting_confirmation", "confirmed", "picked_up"].includes(o.status));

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

  async function deleteAccount() {
    setBusy(true);
    const { error } = await supabase().rpc("delete_my_account");
    if (error) {
      setBusy(false);
      return toast(friendlyError(error), "danger");
    }
    await supabase().auth.signOut({ scope: "local" });
    forgetCheckout();
    useStore.setState({ guestTokens: [] });
    qc.clear();
    setBusy(false);
    setSheet(null);
    toast("Your account has been deleted");
    router.replace("/");
  }

  if (profile.isLoading || addresses.isLoading)
    return (
      <main style={{ flexGrow: 1, padding: "12px 16px", display: "flex", flexDirection: "column", gap: 12 }} role="status" aria-label="Loading profile">
        <Skeleton h={92} r={28} />
        <Skeleton h={68} r={22} />
      </main>
    );

  return (
    <main className="lm-scroll" style={{ flexGrow: 1, minHeight: 0, padding: "12px 16px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
      <section style={{ display: "flex", alignItems: "center", gap: 14, padding: 16, borderRadius: 28, background: C.white }}>
        <span style={{ width: 60, height: 60, flexShrink: 0, borderRadius: 30, background: C.sky, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="profile" size={30} stroke={1.7} fill={["#FFFFFF", PROFILE_FILL]} />
        </span>
        <span style={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: "-0.01em" }}>{p?.full_name || "Add your name"}</span>
          <span style={{ fontSize: 13.5, fontWeight: 600, color: C.graphite, overflow: "hidden", textOverflow: "ellipsis" }}>{p?.email || email}</span>
          {p?.phone && <span style={{ fontSize: 13.5, fontWeight: 600, color: C.graphite }}>{prettyPhone(p.phone)}</span>}
        </span>
        <Link href="/profile/edit" style={{ height: 44, display: "flex", alignItems: "center", color: C.ink, textDecoration: "none" }}>
          <span style={{ height: 34, padding: "0 14px", borderRadius: 999, background: C.soap, display: "flex", alignItems: "center", gap: 6, fontSize: 14, fontWeight: 800 }}>
            <Icon name="edit" size={15} stroke={2} />
            Edit
          </span>
        </Link>
      </section>
      <div style={{ display: "flex", gap: 10, padding: "12px 14px", borderRadius: 18, background: "#ECEAE4", fontSize: 13, lineHeight: 1.4, fontWeight: 600, color: C.graphite }}>
        <Icon name="info" size={18} stroke={2} color="#55534E" style={{ marginTop: 1 }} />
        <span>Saved to your account. Changes here fill in your next order automatically.</span>
      </div>

      <Overline style={{ marginTop: 10 }}>Saved addresses</Overline>
      {(addresses.data ?? []).map((a) => (
        <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 10px 12px 14px", borderRadius: 22, background: C.white }}>
          <span style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 14, background: labelTile[a.label], display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name={labelIcon[a.label]} size={22} />
          </span>
          <span style={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 800 }}>
              {labelName(a.label)}
              {a.is_default && <span style={{ height: 20, padding: "0 8px", borderRadius: 999, background: C.ink, color: C.white, display: "flex", alignItems: "center", fontSize: 11, fontWeight: 800 }}>Default</span>}
            </span>
            <span style={{ fontSize: 13, fontWeight: 600, color: C.graphite, overflow: "hidden", textOverflow: "ellipsis" }}>{[a.line, a.area].filter(Boolean).join(", ")}</span>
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

      <MoreList onLogout={() => setSheet("logout")} />
      <button type="button" onClick={() => setSheet("delete")} style={{ alignSelf: "center", height: 44, padding: "0 12px", display: "flex", alignItems: "center", gap: 6, color: C.danger, fontSize: 14, fontWeight: 800, background: "none", border: 0, cursor: "pointer" }}>
        <Icon name="delete" size={16} stroke={2} />
        Delete account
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

      <Sheet open={sheet === "delete"} onClose={() => setSheet(null)} label="Delete your account?" bg={C.white} gap={16}>
        <span style={{ width: 52, height: 52, borderRadius: 18, background: C.dangerBg, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="delete" size={26} />
        </span>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 28, lineHeight: 1.05, fontWeight: 800, letterSpacing: "-0.03em" }}>
            Delete your <Em size={34}>account?</Em>
          </h2>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.45, fontWeight: 500, color: C.graphite }}>
            This permanently removes your profile, saved addresses and order history from your account. You can&apos;t undo this. We keep your name, phone and email on our customer list, as our{" "}
            <Link href="/privacy" style={{ color: C.ink, fontWeight: 800 }}>
              privacy policy
            </Link>{" "}
            explains.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, padding: "12px 14px", borderRadius: 18, background: inProgress ? C.peach : "#ECEAE4", fontSize: 13, lineHeight: 1.4, fontWeight: 600, color: inProgress ? C.ink : C.graphite }}>
          <Icon name="info" size={18} stroke={2} color={inProgress ? "#141414" : "#55534E"} style={{ marginTop: 1 }} />
          <span>{inProgress ? "You have an order in progress. Finish or cancel it first, then you can delete your account." : "Have an order in progress? Finish or cancel it first."}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
          <button type="button" onClick={deleteAccount} disabled={busy || inProgress} style={{ ...sheetInk, background: inProgress ? C.disabled : C.danger, color: inProgress ? C.pebble : C.white, boxShadow: "none", cursor: inProgress ? "not-allowed" : "pointer" }}>
            {busy ? "Deleting…" : "Delete my account"}
          </button>
          <button type="button" onClick={() => setSheet(null)} style={sheetOutline}>
            Keep my account
          </button>
        </div>
      </Sheet>
    </main>
  );
}

const sheetInk: React.CSSProperties = { height: 60, borderRadius: 999, background: "#141414", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 16, fontWeight: 800, border: 0, cursor: "pointer", boxShadow: shadowInk };
const sheetOutline: React.CSSProperties = { height: 56, boxSizing: "border-box", borderRadius: 999, border: "1.5px solid #141414", background: "#FFFFFF", color: "#141414", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 800, cursor: "pointer" };
