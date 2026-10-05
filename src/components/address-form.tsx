"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { Icon } from "./icons";
import { Bottom, C, LoadingScreen, Screen, TextArea, TopBar, shadowInk } from "./ui";
import { useAddresses, useCatalog } from "@/lib/data";
import { toast, useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { inServiceArea } from "@/lib/geo";
import type { AddressLabel } from "@/lib/types";
import { NotFoundView } from "./states";

const labels: { id: AddressLabel; name: string; colour: string; icon: "home" | "work" | "address" }[] = [
  { id: "home", name: "Home", colour: C.sky, icon: "home" },
  { id: "work", name: "Work", colour: C.lemon, icon: "work" },
  { id: "other", name: "Other", colour: C.lilac, icon: "address" },
];

interface Draft {
  label: AddressLabel;
  line: string;
  area: string;
  lat: number | null;
  lng: number | null;
  isDefault: boolean;
}

const draftKey = (id: string) => `lm-address-draft-${id}`;

export function AddressForm({ session, id }: { session: Session; id: string | "new" }) {
  const router = useRouter();
  const sp = useSearchParams();
  const back = sp.get("return") || "/profile";
  const qc = useQueryClient();
  const { catalog } = useCatalog();
  const addresses = useAddresses(session.user.id);
  const picked = useStore((s) => s.pickedLocation);
  const setPicked = useStore((s) => s.setPickedLocation);
  const existing = id === "new" ? undefined : addresses.data?.find((a) => a.id === id);
  const forKey = id === "new" ? "address:new" : `address:${id}`;

  const [d, setD] = useState<Draft | null>(null);
  const [lineErr, setLineErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Load: saved draft (coming back from the map) > existing address > empty.
  useEffect(() => {
    if (d || addresses.isLoading) return;
    const raw = sessionStorage.getItem(draftKey(id));
    if (raw) setD(JSON.parse(raw));
    else if (existing) setD({ label: existing.label, line: existing.line, area: existing.area ?? "", lat: existing.lat, lng: existing.lng, isDefault: existing.is_default });
    else setD({ label: "home", line: "", area: "", lat: null, lng: null, isDefault: (addresses.data ?? []).length === 0 });
  }, [d, addresses.isLoading, addresses.data, existing, id]);

  useEffect(() => {
    if (d) sessionStorage.setItem(draftKey(id), JSON.stringify(d));
  }, [d, id]);

  useEffect(() => {
    if (picked && picked.for === forKey && d) {
      setD({ ...d, lat: picked.lat, lng: picked.lng, area: [picked.street, picked.area].filter(Boolean).join(", ") });
      setPicked(null);
    }
  }, [picked, forKey, d, setPicked]);

  if (addresses.isLoading || !d) return <LoadingScreen label="Loading address" />;
  if (id !== "new" && !existing) return <NotFoundView />;

  const mapHref = `/order/location?for=${forKey}${d.lat != null ? `&lat=${d.lat}&lng=${d.lng}` : "&locate=1"}`;

  async function save() {
    if (!d!.line.trim()) return setLineErr("Add your house, street and area");
    if (catalog && !inServiceArea(catalog.areas, d!.lat, d!.lng)) {
      toast("We don't pick up at that pin yet. Move the pin or contact us.", "danger");
      return;
    }
    setSaving(true);
    const row = { user_id: session.user.id, label: d!.label, line: d!.line.trim(), area: d!.area || null, lat: d!.lat, lng: d!.lng, is_default: d!.isDefault };
    const db = supabase();
    let savedId = id;
    if (d!.isDefault) await db.from("addresses").update({ is_default: false }).eq("user_id", session.user.id).neq("id", id === "new" ? "00000000-0000-0000-0000-000000000000" : id);
    if (id === "new") {
      const { data, error } = await db.from("addresses").insert(row).select("id").single();
      if (error) {
        setSaving(false);
        return toast("Couldn't save the address. Try again.", "danger");
      }
      savedId = data.id;
    } else {
      const { error } = await db.from("addresses").update(row).eq("id", id);
      if (error) {
        setSaving(false);
        return toast("Couldn't save the address. Try again.", "danger");
      }
    }
    sessionStorage.removeItem(draftKey(id));
    await qc.invalidateQueries({ queryKey: ["addresses"] });
    if (back === "/order/pickup") useStore.getState().setCheckout({ savedAddressId: savedId });
    setSaving(false);
    toast("Address saved");
    router.replace(back);
  }

  async function remove() {
    if (!confirmDelete) return setConfirmDelete(true);
    const { error } = await supabase().from("addresses").delete().eq("id", id);
    if (error) return toast("Couldn't delete the address.", "danger");
    sessionStorage.removeItem(draftKey(id));
    // Keep one default address.
    const rest = (addresses.data ?? []).filter((a) => a.id !== id);
    if (existing?.is_default && rest[0]) await supabase().from("addresses").update({ is_default: true }).eq("id", rest[0].id);
    await qc.invalidateQueries({ queryKey: ["addresses"] });
    toast("Address deleted");
    router.replace(back);
  }

  return (
    <Screen>
      <TopBar title={id === "new" ? "Add address" : "Edit address"} backHref={back} backLabel="Back" />
      <main className="lm-scroll" style={{ flexGrow: 1, minHeight: 0, padding: "18px 12px 16px", display: "flex", flexDirection: "column", gap: 22 }}>
        <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <h2 style={{ margin: 0, padding: "0 4px", fontSize: 13, fontWeight: 800 }}>Save as</h2>
          <div role="radiogroup" aria-label="Save as" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
            {labels.map((l) => {
              const on = d.label === l.id;
              return (
                <button key={l.id} type="button" role="radio" aria-checked={on} onClick={() => setD({ ...d, label: l.id })} style={{ color: C.ink, height: 52, boxSizing: "border-box", borderRadius: 999, border: `2px solid ${on ? C.ink : C.white}`, background: on ? l.colour : C.white, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15, fontWeight: 800, cursor: "pointer", transition: "background-color 0.2s ease, scale 0.16s cubic-bezier(0.2, 0.8, 0.2, 1)" }}>
                  <Icon name={l.icon} size={20} />
                  {l.name}
                </button>
              );
            })}
          </div>
        </section>

        <Link href={mapHref} aria-label={d.lat != null ? "Adjust the pin on the map" : "Set the pin on the map"} style={{ position: "relative", display: "block", height: 150, borderRadius: 24, overflow: "hidden", background: "#EAE6DE", textDecoration: "none", flexShrink: 0 }}>
          <svg viewBox="0 0 358 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <path d="M250 -10 Q290 50 368 70 V-10 Z" fill="#C7E6FD" />
            <path d="M-10 110 Q40 96 90 112 L100 160 H-10 Z" fill="#CBEBD0" />
            <g fill="#F5F3EF">
              <rect x="14" y="14" width="70" height="42" rx="8" />
              <rect x="214" y="92" width="64" height="44" rx="8" />
              <rect x="292" y="96" width="56" height="54" rx="8" />
              <rect x="118" y="100" width="50" height="40" rx="8" />
            </g>
            <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
              <path d="M-10 70 L368 92" strokeWidth="20" />
              <path d="M180 -10 L196 160" strokeWidth="16" />
              <path d="M100 -10 L110 160" strokeWidth="8" />
            </g>
          </svg>
          {d.lat != null && (
            <svg width="34" height="44" viewBox="0 0 48 62" fill="none" aria-hidden="true" style={{ position: "absolute", left: "calc(50% - 17px)", top: 34 }}>
              <path d="M24 59 Q5 37 5 22 Q5 3 24 3 Q43 3 43 22 Q43 37 24 59 Z" fill="#C7E6FD" transform="translate(3 3)" />
              <path d="M24 59 Q5 37 5 22 Q5 3 24 3 Q43 3 43 22 Q43 37 24 59 Z" fill="#141414" />
              <circle cx="24" cy="22" r="8" fill="#FFFFFF" />
            </svg>
          )}
          {d.area && (
            <span style={{ position: "absolute", left: 10, bottom: 10, maxWidth: "52%", height: 36, padding: "0 12px", borderRadius: 999, background: "rgba(255,255,255,0.92)", color: C.ink, display: "flex", alignItems: "center", fontSize: 12.5, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {d.area}
            </span>
          )}
          <span style={{ position: "absolute", right: 10, bottom: 10, height: 36, padding: "0 14px", borderRadius: 999, background: C.white, color: C.ink, display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 800, boxShadow: "0 8px 18px -12px rgba(20, 20, 20, 0.6)" }}>
            <Icon name={d.lat != null ? "edit" : "locate"} size={15} stroke={2} />
            {d.lat != null ? "Adjust pin" : "Set pin on map"}
          </span>
        </Link>

        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label htmlFor="lm-ad-line" style={{ padding: "0 4px", fontSize: 13, fontWeight: 800 }}>
            House, street, area
          </label>
          <TextArea id="lm-ad-line" rows={3} maxLength={300} value={d.line} onChange={(v) => setD({ ...d, line: v })} placeholder="e.g. House 12, Street 4, Block B" error={lineErr} />
        </div>

        <button type="button" role="switch" aria-checked={d.isDefault} onClick={() => setD({ ...d, isDefault: !d.isDefault })} style={{ color: C.ink, display: "flex", alignItems: "center", gap: 12, padding: "14px 16px 14px 18px", border: 0, borderRadius: 22, background: C.white, textAlign: "left", cursor: "pointer" }}>
          <span style={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: 2 }}>
            <span style={{ fontSize: 15, fontWeight: 800 }}>Default address</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: C.graphite }}>Filled in on every new order</span>
          </span>
          <span style={{ width: 52, height: 32, flexShrink: 0, boxSizing: "border-box", borderRadius: 16, padding: 3, background: d.isDefault ? C.ink : C.disabled, display: "flex", transition: "background-color 0.2s ease, scale 0.16s cubic-bezier(0.2, 0.8, 0.2, 1)" }}>
            <span className="lm-knob" style={{ width: 26, height: 26, borderRadius: 13, background: C.white, translate: d.isDefault ? "20px 0" : "0 0", boxShadow: "0 2px 4px rgba(20, 20, 20, 0.2)" }} />
          </span>
        </button>

        {id !== "new" && (
          <button type="button" onClick={remove} style={{ alignSelf: "center", height: 44, padding: "0 12px", border: 0, background: "transparent", color: C.danger, display: "flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 800, cursor: "pointer" }}>
            <Icon name="delete" size={18} stroke={2} />
            {confirmDelete ? "Tap again to delete" : "Delete this address"}
          </button>
        )}
      </main>
      <Bottom>
        <button type="button" onClick={save} disabled={saving} style={{ width: "100%", height: 60, borderRadius: 999, background: C.ink, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 16, fontWeight: 800, border: 0, cursor: "pointer", boxShadow: shadowInk }}>
          {saving ? "Saving…" : "Save address"}
        </button>
      </Bottom>
    </Screen>
  );
}
