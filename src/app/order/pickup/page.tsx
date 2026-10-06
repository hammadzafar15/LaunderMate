"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Icon } from "@/components/icons";
import { AddressRadios, DayPicker, LocateLink, PinCard, SlotPicker, daysFrom } from "@/components/pickers";
import { AlertBox, Bottom, C, CtaBar, Help, LoadingScreen, PhoneField, Screen, SectionTitle, StepHeader, TextArea, TextField } from "@/components/ui";
import { useAddresses, useCatalog, useHydrated, useProfile, useSession, useSlots } from "@/lib/data";
import { emailValid, itemsLabel, phoneValid, prettyPhone, rs, typePhone, localPhone } from "@/lib/format";
import { toast, useStore } from "@/lib/store";
import { useCartTotals } from "@/lib/cart";
import { errorCode, friendlyError, supabase } from "@/lib/supabase";
import { inServiceArea } from "@/lib/geo";
import { unlockSound } from "@/lib/sound";

type Errors = Partial<Record<"name" | "phone" | "email" | "address", string>>;

export default function PickupDetailsPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const hydrated = useHydrated();
  const { catalog } = useCatalog();
  const session = useSession();
  const user = session?.user;
  const profile = useProfile(user?.id);
  const addresses = useAddresses(user?.id);
  const slots = useSlots();
  const t = useCartTotals();
  const checkout = useStore((s) => s.checkout);
  const setCheckout = useStore((s) => s.setCheckout);
  const picked = useStore((s) => s.pickedLocation);
  const setPicked = useStore((s) => s.setPickedLocation);
  const instructions = useStore((s) => s.instructions);
  const ensureClientRef = useStore((s) => s.ensureClientRef);
  const orderPlaced = useStore((s) => s.orderPlaced);

  const [errors, setErrors] = useState<Errors>({});
  const [placing, setPlacing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [slotMsg, setSlotMsg] = useState<string | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const placedRef = useRef(false);

  const days = useMemo(() => daysFrom(slots.data), [slots.data]);
  const p = profile.data;
  const saved = useMemo(() => addresses.data ?? [], [addresses.data]);
  const returning = !!user && !!p?.full_name && !!p?.phone;
  const useSaved = !!user && saved.length > 0;

  // Cart must not be empty.
  useEffect(() => {
    if (hydrated && catalog && t.pieces === 0 && !placedRef.current) router.replace("/");
  }, [hydrated, catalog, t.pieces, router]);

  // Location coming back from the map.
  useEffect(() => {
    if (picked && picked.for === "pickup") {
      setCheckout({ lat: picked.lat, lng: picked.lng, addressArea: [picked.street, picked.area].filter(Boolean).join(", "), savedAddressId: null });
      setPicked(null);
    }
  }, [picked, setCheckout, setPicked]);

  // Prefill from the profile once.
  useEffect(() => {
    if (!p) return;
    const patch: Partial<typeof checkout> = {};
    if (!checkout.name && p.full_name) patch.name = p.full_name;
    if (!checkout.phone && p.phone) patch.phone = localPhone(p.phone);
    if (!checkout.email && (p.email || user?.email)) patch.email = p.email ?? user?.email ?? "";
    if (Object.keys(patch).length) setCheckout(patch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p?.id]);

  // Default saved address for returning customers.
  useEffect(() => {
    if (useSaved && (!checkout.savedAddressId || !saved.some((a) => a.id === checkout.savedAddressId))) {
      setCheckout({ savedAddressId: (saved.find((a) => a.is_default) ?? saved[0]).id });
    }
  }, [useSaved, saved, checkout.savedAddressId, setCheckout]);

  // Keep day/slot valid against live availability.
  useEffect(() => {
    if (!days.length) return;
    const day = days.find((d) => d.day === checkout.day && d.open > 0) ?? days.find((d) => d.open > 0);
    if (!day) return;
    const slotOk = day.slots.some((s) => s.slot_id === checkout.slotId && !s.is_full && !s.is_past);
    if (day.day !== checkout.day || !slotOk) {
      const first = day.slots.find((s) => !s.is_full && !s.is_past);
      setCheckout({ day: day.day, slotId: slotOk ? checkout.slotId : (first?.slot_id ?? null) });
    }
  }, [days, checkout.day, checkout.slotId, setCheckout]);

  if (!hydrated || !catalog || (user && (profile.isLoading || addresses.isLoading))) return <LoadingScreen label="Loading pickup details" />;

  const currentDay = days.find((d) => d.day === checkout.day);

  function validate(): Errors {
    const e: Errors = {};
    if (!returning) {
      if (!checkout.name.trim()) e.name = "Enter your name so the rider knows who to ask for";
      if (!phoneValid(checkout.phone)) e.phone = "Enter all 10 digits, e.g. 300 1234567";
      if (!user && checkout.email.trim() && !emailValid(checkout.email)) e.email = "Check your email address, e.g. ayesha@gmail.com";
    }
    if (!useSaved && !checkout.addressLine.trim()) e.address = "Add your house, street and area";
    return e;
  }

  async function place() {
    if (placing) return;
    unlockSound(); // lets the order-placed screen play its sounds after this tap
    setFailed(false);
    setSlotMsg(null);
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (!checkout.day || !checkout.slotId) {
      setSlotMsg("Pick a pickup day and time.");
      return;
    }
    const savedAddr = useSaved ? saved.find((a) => a.id === checkout.savedAddressId) : undefined;
    const address = savedAddr
      ? { label: savedAddr.label, line: savedAddr.line, area: savedAddr.area, lat: savedAddr.lat, lng: savedAddr.lng }
      : { label: checkout.addressLabel, line: checkout.addressLine.trim(), area: checkout.addressArea, lat: checkout.lat, lng: checkout.lng };
    const outsideHref = `/order/location?for=pickup&mode=outside&lat=${address.lat}&lng=${address.lng}`;
    if (!inServiceArea(catalog!.areas, address.lat, address.lng)) {
      router.push(outsideHref);
      return;
    }
    setPlacing(true);
    const payload = {
      name: returning ? p!.full_name : checkout.name.trim(),
      phone: returning ? p!.phone : checkout.phone,
      email: user ? (p?.email ?? user.email ?? "") : checkout.email.trim(),
      address,
      pickup_date: checkout.day,
      slot_id: checkout.slotId,
      instructions,
      items: t.lines.map((l) => ({ service_id: l.serviceId, item_id: l.itemId, qty: l.qty })),
      client_ref: ensureClientRef(),
    };
    const { data, error } = await supabase().rpc("place_order", { p: payload });
    if (error) {
      setPlacing(false);
      const code = errorCode(error);
      if (code === "SLOT_FULL" || code === "SLOT_PAST" || code === "SLOT_INVALID" || code === "DATE_OUT_OF_RANGE") {
        setSlotMsg(friendlyError(error));
        await slots.refetch();
        return;
      }
      if (code === "OUTSIDE_AREA") return router.push(outsideHref);
      if (code === "ITEMS_INVALID" || code === "ITEMS_REQUIRED") {
        toast(friendlyError(error), "danger");
        await qc.invalidateQueries({ queryKey: ["catalog"] });
        return router.push("/order/review");
      }
      if (code === "NAME_REQUIRED") return setErrors({ name: friendlyError(error) });
      if (code === "PHONE_INVALID") return setErrors({ phone: friendlyError(error) });
      if (code === "EMAIL_INVALID") return setErrors({ email: friendlyError(error) });
      if (code === "ADDRESS_REQUIRED") return setErrors({ address: friendlyError(error) });
      setFailed(true);
      mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const res = data as { id: string; number: number; guest_token: string };
    placedRef.current = true;
    // First order from an account without saved addresses: keep this address in the profile.
    if (user && !useSaved) {
      await supabase().from("addresses").insert({ user_id: user.id, label: address.label, line: address.line, area: address.area || null, lat: address.lat, lng: address.lng, is_default: true });
      qc.invalidateQueries({ queryKey: ["addresses"] });
    }
    orderPlaced(res.guest_token);
    qc.invalidateQueries({ queryKey: ["orders"] });
    qc.invalidateQueries({ queryKey: ["slots"] });
    qc.invalidateQueries({ queryKey: ["profile"] });
    router.replace(`/order/placed/${res.number}`);
  }

  const errCount = Object.keys(errors).length;

  return (
    <Screen>
      <StepHeader title="Pickup details" step={4} backHref="/order/review" backLabel="Back to review" />
      <main ref={mainRef} className="lm-scroll" style={{ flexGrow: 1, minHeight: 0, padding: "18px 12px 16px", display: "flex", flexDirection: "column", gap: 26 }}>
        {failed && <AlertBox title="Couldn't place your order">Check your connection and try again. Your clothes and pickup slot stay saved.</AlertBox>}
        {errCount > 0 && (
          <AlertBox title={errCount === 1 ? "1 detail needs a fix" : `${errCount} details need a fix`}>
            Check the fields marked below, then place your order. Your clothes and pickup slot are saved.
          </AlertBox>
        )}

        {returning ? (
          <section style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 10px 12px 12px", borderRadius: 24, background: C.white }}>
            <span style={{ width: 48, height: 48, flexShrink: 0, borderRadius: 24, background: C.lilac, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="profile" size={26} stroke={1.7} fill={["#FFFFFF", "M15.5 8.5 a3.5 3.5 0 1 1 -7 0 a3.5 3.5 0 1 1 7 0 Z M5 20 Q5.5 14.5 12 14.5 Q18.5 14.5 19 20 Z"]} />
            </span>
            <span style={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 1 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: C.pebble }}>Ordering as</span>
              <span style={{ fontSize: 16, fontWeight: 800 }}>{p!.full_name}</span>
              {(p!.email || user?.email) && <span style={{ fontSize: 13, fontWeight: 600, color: C.graphite, overflow: "hidden", textOverflow: "ellipsis" }}>{p!.email || user?.email}</span>}
              <span style={{ fontSize: 13, fontWeight: 600, color: C.graphite }}>{prettyPhone(p!.phone)}</span>
            </span>
            <Link href="/profile/edit?return=/order/pickup" style={{ height: 44, display: "flex", alignItems: "center", color: C.ink, textDecoration: "none" }}>
              <span style={{ height: 34, padding: "0 14px", borderRadius: 999, background: C.soap, display: "flex", alignItems: "center", gap: 6, fontSize: 14, fontWeight: 800 }}>
                <Icon name="edit" size={15} stroke={2} />
                Edit
              </span>
            </Link>
          </section>
        ) : (
          <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <SectionTitle>Your details</SectionTitle>
            <TextField label="Full name" value={checkout.name} onChange={(v) => setCheckout({ name: v })} placeholder="e.g. Ayesha Khan" autoComplete="name" error={errors.name} />
            <PhoneField value={checkout.phone} onChange={(v) => setCheckout({ phone: typePhone(v) })} error={errors.phone} note="We'll call this number to confirm pickup" />
            {!user && (
              <TextField
                label="Email"
                optional
                type="email"
                inputMode="email"
                autoComplete="email"
                value={checkout.email}
                onChange={(v) => setCheckout({ email: v })}
                placeholder="e.g. ayesha@gmail.com"
                error={errors.email}
              />
            )}
          </section>
        )}

        <section style={{ display: "flex", flexDirection: "column", gap: useSaved ? 10 : 12 }}>
          {useSaved ? (
            <>
              <SectionTitle>Pickup address</SectionTitle>
              <AddressRadios addresses={saved} value={checkout.savedAddressId} onChange={(id) => setCheckout({ savedAddressId: id })} addHref="/profile/addresses/new?return=/order/pickup" />
            </>
          ) : (
            <>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, paddingLeft: 4 }}>
                <h2 id="lm-address-h" style={{ margin: 0, fontSize: 18, fontWeight: 800, letterSpacing: "-0.01em" }}>
                  Pickup address
                </h2>
                {checkout.lat == null && <LocateLink href="/order/location?for=pickup&locate=1" />}
              </div>
              {checkout.lat != null && (
                <PinCard
                  street={checkout.addressArea.split(", ")[0] ?? ""}
                  area={checkout.addressArea.split(", ").slice(1).join(", ")}
                  changeHref="/order/location?for=pickup"
                  onClear={() => setCheckout({ lat: null, lng: null, addressArea: "" })}
                />
              )}
              <TextArea id="lm-address" labelledBy="lm-address-h" rows={3} maxLength={300} value={checkout.addressLine} onChange={(v) => setCheckout({ addressLine: v })} placeholder="e.g. House 12, Street 4, Block B" error={errors.address} />
              {checkout.lat != null && !errors.address && <Help>Add your house number, street and any landmark for the rider.</Help>}
            </>
          )}
        </section>

        {slots.isLoading ? (
          <Help>Loading pickup times…</Help>
        ) : slots.error ? (
          <button type="button" onClick={() => slots.refetch()} style={{ height: 56, borderRadius: 18, border: 0, background: C.white, fontWeight: 700, color: C.graphite, cursor: "pointer" }}>
            Couldn&apos;t load pickup times. Tap to try again.
          </button>
        ) : (
          <>
            {slotMsg && <AlertBox title={slotMsg} tone="peach" />}
            <DayPicker days={days} value={checkout.day} onChange={(d) => {
              const day = days.find((x) => x.day === d);
              const keep = day?.slots.some((s) => s.slot_id === checkout.slotId && !s.is_full && !s.is_past);
              setCheckout({ day: d, slotId: keep ? checkout.slotId : (day?.slots.find((s) => !s.is_full && !s.is_past)?.slot_id ?? null) });
            }} />
            <SlotPicker day={currentDay} value={checkout.slotId} onChange={(id) => setCheckout({ slotId: id })} />
          </>
        )}
      </main>
      <Bottom>
        <CtaBar small={itemsLabel(t.pieces)} big={rs(t.total)} action={placing ? "Placing order…" : failed ? "Try again" : "Place order"} retry={failed && !placing} loading={placing} onClick={place} />
      </Bottom>
    </Screen>
  );
}
