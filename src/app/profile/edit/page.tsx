"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { RequireLogin } from "@/components/auth-guard";
import { DeleteAccount } from "@/components/delete-account";
import { Bottom, C, Help, Label, LoadingScreen, PhoneField, Screen, TextField, TopBar, VerifiedBadge, shadowInk } from "@/components/ui";
import { useProfile } from "@/lib/data";
import { localPhone, phoneValid, typePhone } from "@/lib/format";
import { toast, useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";

export default function EditProfilePage() {
  return (
    <Suspense>
      <RequireLogin next="/profile/edit">{(s) => <EditProfile session={s} />}</RequireLogin>
    </Suspense>
  );
}

function EditProfile({ session }: { session: Session }) {
  const router = useRouter();
  const sp = useSearchParams();
  const back = sp.get("return") || "/profile";
  const qc = useQueryClient();
  const profile = useProfile(session.user.id);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile.data) {
      setName(profile.data.full_name ?? "");
      setPhone(localPhone(profile.data.phone));
    }
  }, [profile.data]);

  if (profile.isLoading) return <LoadingScreen label="Loading profile" />;
  const email = profile.data?.email ?? session.user.email ?? "";

  async function save() {
    const e: typeof errors = {};
    if (!name.trim()) e.name = "Enter your name so the rider knows who to ask for";
    if (!phoneValid(phone)) e.phone = "Enter all 10 digits, e.g. 300 1234567";
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    const { error } = await supabase()
      .from("profiles")
      .upsert({ id: session.user.id, full_name: name.trim(), phone: "+92" + phone.replace(/\D/g, ""), email });
    setSaving(false);
    if (error) return toast("Couldn't save your details. Try again.", "danger");
    // Keep the checkout in sync so the next order uses the new details.
    useStore.getState().setCheckout({ name: name.trim(), phone });
    qc.invalidateQueries({ queryKey: ["profile"] });
    toast("Details saved");
    router.replace(back);
  }

  return (
    <Screen>
      <TopBar title="Edit profile" backHref={back} />
      <main className="lm-scroll" style={{ flexGrow: 1, minHeight: 0, padding: "24px 12px 16px", display: "flex", flexDirection: "column", gap: 22 }}>
        <div aria-hidden="true" style={{ position: "relative", alignSelf: "center", width: 104, height: 104, flexShrink: 0 }}>
          <span style={{ position: "absolute", inset: 0, borderRadius: 52, background: C.sky, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="52" height="52" viewBox="0 0 24 24" fill="none">
              <path d="M15.5 8.5 a3.5 3.5 0 1 1 -7 0 a3.5 3.5 0 1 1 7 0 Z M5 20 Q5.5 14.5 12 14.5 Q18.5 14.5 19 20 Z" fill="#FFFFFF" transform="translate(1.2 1.2)" />
              <path d="M15.5 8.5 a3.5 3.5 0 1 1 -7 0 a3.5 3.5 0 1 1 7 0 M5 20 Q5.5 14.5 12 14.5 Q18.5 14.5 19 20" stroke="#141414" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span style={{ position: "absolute", right: -6, top: 4, width: 22, height: 22, boxSizing: "border-box", borderRadius: 11, border: "1.8px solid #141414", background: C.lemon }} />
          <span style={{ position: "absolute", left: -10, bottom: 10, width: 14, height: 14, boxSizing: "border-box", borderRadius: 7, border: "1.6px solid #141414", background: C.white }} />
        </div>
        <TextField label="Full name" value={name} onChange={setName} autoComplete="name" placeholder="e.g. Ayesha Khan" error={errors.name} />
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <Label>Email</Label>
          <span style={{ display: "flex", alignItems: "center", gap: 6, height: 56, boxSizing: "border-box", paddingRight: 8, border: `1.5px solid ${C.line}`, borderRadius: 18, background: C.white }}>
            <span style={{ flexGrow: 1, minWidth: 0, padding: "0 6px 0 16px", fontSize: 16, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{email}</span>
            <VerifiedBadge />
          </span>
          <Help>
            Used to log in and for receipts.{" "}
            <Link href="/profile/email" style={{ color: C.ink, fontWeight: 800, textDecoration: "underline", textUnderlineOffset: 3 }}>
              Change email
            </Link>
          </Help>
        </div>
        <PhoneField label="Contact number" value={phone} onChange={(v) => setPhone(typePhone(v))} error={errors.phone} help="Our rider calls this number about pickups." />
        <DeleteAccount userId={session.user.id} style={{ marginTop: "auto" }} />
      </main>
      <Bottom>
        <button type="button" onClick={save} disabled={saving} style={{ width: "100%", height: 60, borderRadius: 999, background: C.ink, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 16, fontWeight: 800, border: 0, cursor: "pointer", boxShadow: shadowInk }}>
          {saving ? "Saving…" : "Save changes"}
        </button>
      </Bottom>
    </Screen>
  );
}
