"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { Icon } from "@/components/icons";
import { RequireLogin } from "@/components/auth-guard";
import { LocateLink, PinCard } from "@/components/pickers";
import { C, Em, LoadingScreen, PhoneField, Screen, TextArea, TextField, VerifiedBadge, shadowInk } from "@/components/ui";
import { useProfile } from "@/lib/data";
import { localPhone, phoneValid, typePhone } from "@/lib/format";
import { safeNext } from "@/lib/auth";
import { toast, useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";

const DRAFT = "lm-complete-profile";

export default function CompleteProfilePage() {
  return (
    <Suspense>
      <RequireLogin next="/login/complete-profile">{(s) => <Complete session={s} />}</RequireLogin>
    </Suspense>
  );
}

function Complete({ session }: { session: Session }) {
  const router = useRouter();
  const sp = useSearchParams();
  const next = safeNext(sp.get("next"));
  const qc = useQueryClient();
  const profile = useProfile(session.user.id);
  const checkout = useStore((s) => s.checkout);
  const picked = useStore((s) => s.pickedLocation);
  const setPicked = useStore((s) => s.setPickedLocation);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [line, setLine] = useState("");
  const [pin, setPin] = useState<{ lat: number; lng: number; area: string } | null>(null);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [saving, setSaving] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready || profile.isLoading) return;
    const raw = sessionStorage.getItem(DRAFT);
    if (raw) {
      const d = JSON.parse(raw);
      setName(d.name);
      setPhone(d.phone);
      setLine(d.line);
      setPin(d.pin);
    } else {
      setName(profile.data?.full_name || checkout.name || (session.user.user_metadata?.full_name as string) || "");
      setPhone(localPhone(profile.data?.phone) || checkout.phone);
      setLine(checkout.addressLine);
    }
    setReady(true);
  }, [ready, profile.isLoading, profile.data, checkout, session]);

  useEffect(() => {
    if (ready) sessionStorage.setItem(DRAFT, JSON.stringify({ name, phone, line, pin }));
  }, [ready, name, phone, line, pin]);

  useEffect(() => {
    if (picked && picked.for === "profile") {
      setPin({ lat: picked.lat, lng: picked.lng, area: [picked.street, picked.area].filter(Boolean).join(", ") });
      setPicked(null);
    }
  }, [picked, setPicked]);

  if (!ready) return <LoadingScreen />;

  async function save() {
    const e: typeof errors = {};
    if (!name.trim()) e.name = "Enter your name so the rider knows who to ask for";
    if (!phoneValid(phone)) e.phone = "Enter all 10 digits, e.g. 300 1234567";
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    const db = supabase();
    const { error } = await db.from("profiles").upsert({ id: session.user.id, full_name: name.trim(), phone: "+92" + phone.replace(/\D/g, ""), email: session.user.email });
    if (error) {
      setSaving(false);
      return toast("Couldn't save your details. Try again.", "danger");
    }
    if (line.trim()) {
      const { count } = await db.from("addresses").select("id", { count: "exact", head: true }).eq("user_id", session.user.id);
      if (!count) await db.from("addresses").insert({ user_id: session.user.id, label: "home", line: line.trim(), area: pin?.area || null, lat: pin?.lat ?? null, lng: pin?.lng ?? null, is_default: true });
    }
    sessionStorage.removeItem(DRAFT);
    useStore.getState().setCheckout({ name: name.trim(), phone });
    qc.invalidateQueries();
    setSaving(false);
    router.replace(next);
  }

  return (
    <Screen>
      <header style={{ display: "flex", flexDirection: "column", gap: 8, padding: "30px 16px 4px", flexShrink: 0 }}>
        <h1 style={{ margin: 0, fontSize: 38, lineHeight: 1.02, fontWeight: 800, letterSpacing: "-0.04em" }}>
          Almost <Em size={46}>done</Em>
        </h1>
        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.45, fontWeight: 500, color: C.graphite }}>Add your details once. We&apos;ll fill them in on every order.</p>
      </header>
      <main className="lm-scroll" style={{ flexGrow: 1, minHeight: 0, padding: "18px 16px 16px", display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px 12px 12px", borderRadius: 22, background: C.white }}>
          <span style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 14, background: C.sky, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="mail" size={22} />
          </span>
          <span style={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 1 }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: C.pebble }}>Logged in as</span>
            <span style={{ fontSize: 15, fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis" }}>{session.user.email}</span>
          </span>
          <VerifiedBadge />
        </div>
        <TextField label="Full name" value={name} onChange={setName} autoComplete="name" placeholder="e.g. Ayesha Khan" error={errors.name} />
        <PhoneField value={phone} onChange={(v) => setPhone(typePhone(v))} error={errors.phone} help="Our rider calls this number about pickups." />
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, paddingLeft: 4 }}>
            <span id="lm-cp-addr-h" style={{ fontSize: 13, fontWeight: 800 }}>
              Pickup address <span style={{ fontWeight: 600, color: C.pebble }}>(optional)</span>
            </span>
            {!pin && <LocateLink href="/order/location?for=profile&locate=1" />}
          </div>
          {pin && <PinCard street={pin.area.split(", ")[0]} area={pin.area.split(", ").slice(1).join(", ")} changeHref={`/order/location?for=profile&lat=${pin.lat}&lng=${pin.lng}`} onClear={() => setPin(null)} />}
          <TextArea labelledBy="lm-cp-addr-h" rows={3} value={line} onChange={setLine} placeholder="e.g. House 12, Street 4, Block B" />
        </div>
      </main>
      <div style={{ padding: "8px 16px max(16px, env(safe-area-inset-bottom))", display: "flex", flexDirection: "column", gap: 4, flexShrink: 0 }}>
        <button type="button" onClick={save} disabled={saving} style={{ height: 60, borderRadius: 999, background: C.ink, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 16, fontWeight: 800, border: 0, cursor: "pointer", boxShadow: shadowInk }}>
          {saving ? "Saving…" : "Save & continue"}
          {!saving && <Icon name="next" size={18} stroke={2.4} />}
        </button>
        <button
          type="button"
          onClick={() => {
            sessionStorage.removeItem(DRAFT);
            router.replace(next);
          }}
          style={{ height: 44, display: "flex", alignItems: "center", justifyContent: "center", color: C.graphite, fontSize: 14, fontWeight: 800, background: "none", border: 0, cursor: "pointer" }}
        >
          I&apos;ll do this later
        </button>
      </div>
    </Screen>
  );
}
