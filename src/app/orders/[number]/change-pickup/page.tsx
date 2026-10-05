"use client";

import { useRouter } from "next/navigation";
import { use, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Icon } from "@/components/icons";
import { AddressRadios, DayPicker, LocateLink, PinCard, SlotPicker, daysFrom } from "@/components/pickers";
import { AlertBox, Bottom, C, LoadingScreen, Screen, SectionTitle, TextArea, TopBar, shadowInk } from "@/components/ui";
import { NotFoundView } from "@/components/states";
import { useAddresses, useCatalog, useOrder, useSession, useSlots } from "@/lib/data";
import { labelName, orderNo, shortDate, weekday, dayNum, monthShort } from "@/lib/format";
import { toast, useStore } from "@/lib/store";
import { errorCode, friendlyError, supabase } from "@/lib/supabase";
import { inServiceArea } from "@/lib/geo";

export default function ChangePickupPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = use(params);
  const n = Number(number);
  const router = useRouter();
  const qc = useQueryClient();
  const { catalog } = useCatalog();
  const session = useSession();
  const order = useOrder(n);
  const saved = useAddresses(session?.user.id);
  const slots = useSlots();
  const tokens = useStore((s) => s.guestTokens);
  const picked = useStore((s) => s.pickedLocation);
  const setPicked = useStore((s) => s.setPickedLocation);

  const o = order.data;
  const days = useMemo(() => daysFrom(slots.data), [slots.data]);
  const [day, setDay] = useState<string | null>(null);
  const [slotId, setSlotId] = useState<number | null>(null);
  const [addr, setAddr] = useState<string>("current");
  const [newLine, setNewLine] = useState("");
  const [pin, setPin] = useState<{ lat: number; lng: number; area: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [lineErr, setLineErr] = useState<string | null>(null);

  useEffect(() => {
    if (o && day === null) {
      setDay(o.pickup_date);
      setSlotId(o.slot_id);
    }
  }, [o, day]);

  useEffect(() => {
    if (picked && picked.for === `change:${n}`) {
      setPin({ lat: picked.lat, lng: picked.lng, area: [picked.street, picked.area].filter(Boolean).join(", ") });
      setAddr("new");
      setPicked(null);
    }
  }, [picked, n, setPicked]);

  if (order.isLoading || !catalog || session === undefined) return <LoadingScreen label="Loading pickup" />;
  if (!o) return <NotFoundView />;
  if (!o.can_change)
    return (
      <Screen>
        <TopBar title="Change pickup" sub={orderNo(o.number)} backHref={`/orders/${o.number}`} />
        <main style={{ padding: "16px 12px" }}>
          <AlertBox title="The pickup can't be changed any more" tone="peach">
            Our rider is already on the way or the order is finished. Message us if you need help.
          </AlertBox>
        </main>
      </Screen>
    );

  const addresses = [
    { id: "current", label: o.address_label ?? "home", line: o.address_line ?? "", area: o.address_area },
    ...(saved.data ?? []).filter((a) => a.line !== o.address_line).map((a) => ({ id: a.id, label: a.label, line: a.line, area: a.area })),
  ];
  const chosenDay = days.find((d) => d.day === day) ?? (day ? { day, slots: [], open: 0 } : undefined);
  const keep = day === o.pickup_date ? o.slot_id : null;
  const slot = chosenDay?.slots.find((s) => s.slot_id === slotId);
  const newAddrName = addr === "new" ? "New address" : labelName(addresses.find((a) => a.id === addr)?.label);
  const unchanged = day === o.pickup_date && slotId === o.slot_id && addr === "current";

  async function save() {
    setMsg(null);
    setLineErr(null);
    if (!day || !slotId) return setMsg("Pick a new day and time.");
    let address: Record<string, unknown> | null = null;
    if (addr === "new") {
      if (!newLine.trim()) return setLineErr("Add your house, street and area");
      address = { label: "other", line: newLine.trim(), area: pin?.area ?? "", lat: pin?.lat ?? null, lng: pin?.lng ?? null };
    } else if (addr !== "current") {
      const a = saved.data?.find((x) => x.id === addr);
      if (a) address = { label: a.label, line: a.line, area: a.area, lat: a.lat, lng: a.lng };
    }
    if (address && !inServiceArea(catalog!.areas, address.lat as number | null, address.lng as number | null)) {
      router.push(`/order/location?for=change:${n}&mode=outside&lat=${address.lat}&lng=${address.lng}`);
      return;
    }
    setSaving(true);
    const { error } = await supabase().rpc("reschedule_order", { p_order_id: o!.id, p_tokens: tokens, p_date: day, p_slot_id: slotId, p_address: address });
    setSaving(false);
    if (error) {
      const code = errorCode(error);
      if (code?.startsWith("SLOT") || code === "DATE_OUT_OF_RANGE") slots.refetch();
      return setMsg(friendlyError(error));
    }
    qc.invalidateQueries({ queryKey: ["orders"] });
    qc.invalidateQueries({ queryKey: ["slots"] });
    toast("Pickup changed. We'll confirm the new time with you.");
    router.replace(`/orders/${o!.number}`);
  }

  return (
    <Screen>
      <TopBar title="Change pickup" sub={orderNo(o.number)} backHref={`/orders/${o.number}`} />
      <main className="lm-scroll" style={{ flexGrow: 1, minHeight: 0, padding: "16px 12px", display: "flex", flexDirection: "column", gap: 26 }}>
        <section aria-live="polite" style={{ display: "flex", alignItems: "stretch", borderRadius: 24, background: C.white, overflow: "hidden", flexShrink: 0 }}>
          <div style={{ flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", gap: 2, padding: "16px 12px 16px 18px" }}>
            <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: C.pebble }}>Was</span>
            <span style={{ fontSize: 17, fontWeight: 800, letterSpacing: "-0.01em", color: C.graphite, textDecoration: "line-through", textDecorationThickness: 1.5 }}>{shortDate(o.pickup_date)}</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: C.pebble }}>
              {o.slot_label} · {labelName(o.address_label)}
            </span>
          </div>
          <span aria-hidden="true" style={{ alignSelf: "center", width: 36, height: 36, flexShrink: 0, borderRadius: 18, background: C.ink, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 -18px", position: "relative", zIndex: 1 }}>
            <Icon name="next" size={16} stroke={2.6} />
          </span>
          <div style={{ flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", gap: 2, padding: "16px 18px 16px 30px", background: C.sky }}>
            <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: C.graphite }}>New</span>
            <span style={{ fontSize: 17, fontWeight: 800, letterSpacing: "-0.01em" }}>{day ? `${weekday(day)} ${dayNum(day)} ${monthShort(day)}` : "Pick a day"}</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: C.graphite }}>
              {slot?.label ?? (slotId === o.slot_id ? o.slot_label : "Pick a time")} · {newAddrName}
            </span>
          </div>
        </section>

        {msg && <AlertBox title={msg} tone="peach" />}

        <DayPicker
          title="New day"
          days={days}
          value={day}
          onChange={(d) => {
            setDay(d);
            const dd = days.find((x) => x.day === d);
            const ok = dd?.slots.some((s) => s.slot_id === slotId && ((!s.is_full && !s.is_past) || (d === o.pickup_date && s.slot_id === o.slot_id)));
            if (!ok) setSlotId(dd?.slots.find((s) => !s.is_full && !s.is_past)?.slot_id ?? null);
          }}
        />
        <SlotPicker title="New time" day={chosenDay} value={slotId} onChange={setSlotId} keepSlotId={keep} />

        <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <SectionTitle>Pickup address</SectionTitle>
          <AddressRadios
            addresses={addresses.filter((a) => a.line)}
            value={addr === "new" ? null : addr}
            onChange={setAddr}
            addHref={session ? `/profile/addresses/new?return=/orders/${n}/change-pickup` : `/order/location?for=change:${n}`}
          />
          {addr === "new" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {pin ? <PinCard street={pin.area.split(", ")[0]} area={pin.area.split(", ").slice(1).join(", ")} changeHref={`/order/location?for=change:${n}`} /> : <LocateLink href={`/order/location?for=change:${n}&locate=1`} />}
              <TextArea value={newLine} onChange={setNewLine} rows={3} placeholder="e.g. House 12, Street 4, Block B" error={lineErr} />
            </div>
          )}
        </section>

        <div style={{ display: "flex", gap: 10, padding: "12px 14px", borderRadius: 18, background: "#ECEAE4", fontSize: 13, lineHeight: 1.4, fontWeight: 600, color: C.graphite }}>
          <Icon name="info" size={18} stroke={2} color="#55534E" style={{ marginTop: 1 }} />
          <span>You can change your pickup until the rider is on the way. We&apos;ll confirm the new time with you.</span>
        </div>
      </main>
      <Bottom>
        <button
          type="button"
          onClick={save}
          disabled={saving || unchanged}
          style={{ width: "100%", height: 60, borderRadius: 999, background: unchanged ? C.disabled : C.ink, color: unchanged ? C.graphite : C.white, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 16, fontWeight: 800, border: 0, cursor: unchanged ? "not-allowed" : "pointer", boxShadow: unchanged ? "none" : shadowInk }}
        >
          {saving ? "Saving…" : unchanged ? "Pick a new day or time" : "Save new pickup"}
        </button>
      </Bottom>
    </Screen>
  );
}
