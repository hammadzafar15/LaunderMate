"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Icon } from "./icons";
import { C, Em, Sheet } from "./ui";
import { useOrders } from "@/lib/data";
import { forgetCheckout, toast, useStore } from "@/lib/store";
import { friendlyError, supabase } from "@/lib/supabase";

/** "Delete account" link plus its confirmation sheet (Edit profile). */
export function DeleteAccount({ userId, style }: { userId: string; style?: React.CSSProperties }) {
  const router = useRouter();
  const qc = useQueryClient();
  const orders = useOrders();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const inProgress = (orders.data ?? []).some((o) => o.user_id === userId && ["awaiting_confirmation", "confirmed", "picked_up"].includes(o.status));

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
    setOpen(false);
    toast("Your account has been deleted");
    router.replace("/");
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} style={{ alignSelf: "center", height: 44, padding: "0 12px", display: "flex", alignItems: "center", gap: 6, color: C.danger, fontSize: 14, fontWeight: 800, background: "none", border: 0, cursor: "pointer", ...style }}>
        <Icon name="delete" size={16} stroke={2} />
        Delete account
      </button>

      <Sheet open={open} onClose={() => setOpen(false)} label="Delete your account?" bg={C.white} gap={16}>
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
          <button type="button" onClick={deleteAccount} disabled={busy || inProgress} style={{ height: 60, borderRadius: 999, background: inProgress ? C.disabled : C.danger, color: inProgress ? C.pebble : C.white, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 16, fontWeight: 800, border: 0, cursor: inProgress ? "not-allowed" : "pointer" }}>
            {busy ? "Deleting…" : "Delete my account"}
          </button>
          <button type="button" onClick={() => setOpen(false)} style={{ height: 56, boxSizing: "border-box", borderRadius: 999, border: `1.5px solid ${C.ink}`, background: C.white, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 800, cursor: "pointer" }}>
            Keep my account
          </button>
        </div>
      </Sheet>
    </>
  );
}
