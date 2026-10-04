"use client";

import Link from "next/link";
import { use, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { GoogleLogo, Icon } from "@/components/icons";
import { TagCard } from "@/components/tag-card";
import { CodeInput, ResendChip, useCountdown, type CodeState } from "@/components/code-input";
import { Bottom, Btn, C, Em, FieldError, LoadingScreen, Screen, Sheet, shadowInk } from "@/components/ui";
import { useCatalog, useOrder, useSession } from "@/lib/data";
import { emailValid, orderNo, pcs, rs, waLink } from "@/lib/format";
import { toast, useStore } from "@/lib/store";
import { sendLoginCode, sentAt, signInWithGoogle, verifyLoginCode } from "@/lib/auth";
import { setReminder } from "@/lib/push";
import { supabase } from "@/lib/supabase";
import type { Order } from "@/lib/types";
import { NotFoundView } from "@/components/states";

export default function PickupScheduledPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = use(params);
  const n = Number(number);
  const { catalog } = useCatalog();
  const session = useSession();
  const order = useOrder(n);
  const qc = useQueryClient();
  const tokens = useStore((s) => s.guestTokens);
  const dismissed = useStore((s) => s.dismissedSave);
  const dismissSave = useStore((s) => s.dismissSave);
  const [justSaved, setJustSaved] = useState<string | null>(null);
  const [remBusy, setRemBusy] = useState(false);

  const o = order.data;
  const summary = useMemo(() => {
    const m = new Map<string, number>();
    for (const i of o?.items ?? []) m.set(i.service_name, (m.get(i.service_name) ?? 0) + i.qty);
    return [...m.entries()];
  }, [o]);

  if (order.isLoading || !catalog || session === undefined) return <LoadingScreen label="Loading your order" />;
  if (!o) return <NotFoundView />;

  const mainService = catalog.services.find((s) => s.id === o.items[0]?.service_id);
  const showSave = !session && !justSaved && !dismissed.includes(o.number);

  async function toggleReminder() {
    if (remBusy) return;
    setRemBusy(true);
    const res = await setReminder(o!.id, tokens, !o!.reminder_on);
    setRemBusy(false);
    if (!res.ok) return toast(res.message, "danger");
    toast(o!.reminder_on ? "Reminder off" : "We'll remind you 1 hour before pickup");
    qc.invalidateQueries({ queryKey: ["orders"] });
  }

  return (
    <Screen>
      <main className="lm-scroll" style={{ flexGrow: 1, minHeight: 0, padding: "6px 16px 16px", display: "flex", flexDirection: "column", gap: 14 }}>
        <TagCard order={o} colour={mainService?.colour ?? C.sky} changeHref={`/orders/${o.number}/change-pickup`} returnWindow={catalog.settings.return_window} />

        {justSaved && (
          <section role="status" style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 18px", borderRadius: 24, background: C.mint }}>
            <span style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 22, background: C.ink, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="check" size={20} stroke={3} color="#FFFFFF" />
            </span>
            <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontSize: 17, fontWeight: 800 }}>Details saved</span>
              <span style={{ fontSize: 13.5, lineHeight: 1.4, fontWeight: 600, color: "#3F3D39" }}>
                You&apos;re logged in as <span style={{ fontWeight: 800, color: C.ink }}>{justSaved}</span>. Next time, everything is filled in.
              </span>
            </span>
          </section>
        )}

        {showSave && <SaveDetails order={o} googleOn={catalog.settings.google_login_enabled} onSaved={setJustSaved} onDismiss={() => dismissSave(o.number)} />}

        <Link href={`/orders/${o.number}`} style={{ display: "flex", flexDirection: "column", gap: 12, padding: 16, borderRadius: 24, background: C.white, color: C.ink, textDecoration: "none" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 14, background: C.lemon, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="receipt" size={22} />
            </span>
            <span style={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 1 }}>
              <span style={{ fontSize: 16, fontWeight: 800 }}>Order details</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: C.graphite }}>
                {pcs(o.item_count)} · {rs(o.final_total ?? o.est_total)} {o.final_total == null ? "estimated" : ""}
              </span>
            </span>
            <Icon name="open" size={18} stroke={2.2} />
          </span>
          <span style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {summary.map(([name, q]) => (
              <span key={name} style={{ height: 28, padding: "0 12px", borderRadius: 999, background: C.soap, display: "flex", alignItems: "center", fontSize: 13, fontWeight: 800 }}>
                {name} · {q}
              </span>
            ))}
          </span>
        </Link>

        <div style={{ display: "grid", gridTemplateColumns: "148px minmax(0, 1fr)", gap: 10 }}>
          <button
            type="button"
            aria-pressed={o.reminder_on}
            onClick={toggleReminder}
            disabled={remBusy || !o.can_change}
            style={{ height: 56, boxSizing: "border-box", borderRadius: 999, border: `1.5px solid ${o.reminder_on ? C.peach : "rgba(20, 20, 20, 0.25)"}`, background: o.reminder_on ? C.peach : "transparent", color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15, fontWeight: 800, cursor: "pointer", transition: "background-color 0.2s ease", opacity: o.can_change ? 1 : 0.5 }}
          >
            <Icon name="remind" size={18} stroke={2} />
            <span>{remBusy ? "…" : o.reminder_on ? "Reminder on" : "Remind me"}</span>
          </button>
          <a
            href={waLink(catalog.settings.whatsapp_number, `Hi LaunderMate, about my order ${orderNo(o.number)}`)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp (opens WhatsApp)"
            style={{ height: 56, borderRadius: 999, background: C.mint, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15, fontWeight: 800, textDecoration: "none" }}
          >
            <Icon name="whatsapp" size={18} stroke={1.8} />
            <span>WhatsApp</span>
          </a>
        </div>
      </main>
      <Bottom>
        <Link href="/" style={{ height: 56, borderRadius: 999, background: C.ink, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 800, textDecoration: "none", boxShadow: shadowInk }}>
          Done
        </Link>
      </Bottom>
    </Screen>
  );
}

function SaveDetails({ order, googleOn, onSaved, onDismiss }: { order: Order; googleOn: boolean; onSaved: (email: string) => void; onDismiss: () => void }) {
  const [email, setEmail] = useState(order.email ?? "");
  const [editing, setEditing] = useState(!order.email);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [code, setCode] = useState("");
  const [codeState, setCodeState] = useState<CodeState>("idle");
  const [codeMsg, setCodeMsg] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [sent, setSent] = useState<number | null>(null);
  const left = useCountdown(sent);
  const qc = useQueryClient();

  async function send() {
    if (!emailValid(email)) return setError("Check your email address, e.g. ayesha@gmail.com");
    setError(null);
    setSending(true);
    const res = await sendLoginCode(email);
    setSending(false);
    if (!res.ok) return setError(res.message);
    setSent(sentAt(email) ?? Date.now());
    setCode("");
    setCodeState("idle");
    setCodeMsg(null);
    setSheet(true);
  }

  async function verify(c = code) {
    if (c.length !== 6 || verifying) return;
    setVerifying(true);
    const res = await verifyLoginCode(email, c);
    if (!res.ok) {
      setVerifying(false);
      setCodeState(res.state);
      setCodeMsg(res.message);
      return;
    }
    // Copy this order's details into the new profile and keep the address.
    const { data: u } = await supabase().auth.getUser();
    const uid = u.user?.id;
    if (uid) {
      const { data: prof } = await supabase().from("profiles").select("full_name, phone").eq("id", uid).maybeSingle();
      await supabase()
        .from("profiles")
        .update({ full_name: prof?.full_name || order.customer_name, phone: prof?.phone || order.phone })
        .eq("id", uid);
      const { count } = await supabase().from("addresses").select("id", { count: "exact", head: true }).eq("user_id", uid);
      if (!count && order.address_line) {
        await supabase().from("addresses").insert({ user_id: uid, label: order.address_label ?? "home", line: order.address_line, area: order.address_area, lat: order.lat, lng: order.lng, is_default: true });
      }
      await supabase().rpc("claim_guest_orders", { p_tokens: useStore.getState().guestTokens });
    }
    qc.invalidateQueries();
    setVerifying(false);
    setSheet(false);
    onSaved(email.trim().toLowerCase());
  }

  return (
    <section aria-labelledby="lm-save-h" style={{ display: "flex", flexDirection: "column", gap: 14, padding: 20, borderRadius: 28, background: C.lilac }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <span style={{ width: 48, height: 48, flexShrink: 0, borderRadius: 16, background: C.white, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="profile" size={26} stroke={1.7} fill={[C.lemon, "M15.5 8.5 a3.5 3.5 0 1 1 -7 0 a3.5 3.5 0 1 1 7 0 Z M5 20 Q5.5 14.5 12 14.5 Q18.5 14.5 19 20 Z"]} />
        </span>
        <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <h2 id="lm-save-h" style={{ margin: 0, fontSize: 21, lineHeight: 1.12, fontWeight: 800, letterSpacing: "-0.02em" }}>
            Save your details
            <br />
            <Em size={25}>for next time</Em>
          </h2>
          <span style={{ fontSize: 14, lineHeight: 1.4, fontWeight: 600, color: "#3F3D39" }}>We&apos;ll fill in your name, phone and address next time, and you can see your orders on any phone.</span>
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div className={editing ? "lm-field" : undefined} style={{ display: "flex", alignItems: "center", gap: 10, height: 56, boxSizing: "border-box", padding: "0 8px 0 16px", borderRadius: 18, background: C.white, border: error ? `2px solid ${C.danger}` : "2px solid transparent" }}>
          <Icon name="mail" size={20} />
          {editing ? (
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              aria-label="Email"
              placeholder="e.g. ayesha@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ flexGrow: 1, minWidth: 0, height: "100%", border: 0, outline: "none", background: "transparent", fontSize: 16, fontWeight: 700, color: C.ink }}
            />
          ) : (
            <>
              <span style={{ flexGrow: 1, minWidth: 0, fontSize: 16, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{email}</span>
              <button type="button" onClick={() => setEditing(true)} style={{ height: 40, padding: "0 12px", borderRadius: 999, background: C.soap, color: C.ink, display: "flex", alignItems: "center", fontSize: 13, fontWeight: 800, border: 0, cursor: "pointer" }}>
                Change
              </button>
            </>
          )}
        </div>
        {error && <FieldError>{error}</FieldError>}
      </div>
      <Btn onClick={send} loading={sending} style={{ height: 56, fontSize: 16 }}>
        Send me a code
      </Btn>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {googleOn && (
          <button
            type="button"
            onClick={() => signInWithGoogle(`/order/placed/${order.number}`)}
            style={{ flexGrow: 1, height: 52, boxSizing: "border-box", borderRadius: 999, background: C.white, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: 15, fontWeight: 800, border: 0, cursor: "pointer" }}
          >
            <GoogleLogo />
            Use Google instead
          </button>
        )}
        <button type="button" onClick={onDismiss} style={{ height: 52, padding: "0 14px", display: "flex", alignItems: "center", color: C.ink, fontSize: 15, fontWeight: 800, textDecoration: "underline", textUnderlineOffset: 3, background: "none", border: 0, cursor: "pointer", marginLeft: googleOn ? 0 : "auto", marginRight: googleOn ? 0 : "auto" }}>
          Not now
        </button>
      </div>

      <Sheet open={sheet} onClose={() => setSheet(false)} label="Enter the code we emailed you" bg={C.white} gap={16}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
          <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <h2 style={{ margin: 0, fontSize: 28, lineHeight: 1.05, fontWeight: 800, letterSpacing: "-0.03em" }}>
              Check your <Em size={34}>email</Em>
            </h2>
            <span style={{ fontSize: 15, lineHeight: 1.45, fontWeight: 500, color: C.graphite }}>
              Enter the 6-digit code we sent to <span style={{ fontWeight: 800, color: C.ink }}>{email}</span>
            </span>
          </span>
          <button type="button" aria-label="Close" onClick={() => setSheet(false)} style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 22, background: C.soap, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", border: 0, cursor: "pointer" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M7 7 L17 17 M17 7 L7 17" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
        <CodeInput
          value={code}
          variant="sheet"
          state={codeState}
          onChange={(v) => {
            setCode(v);
            if (codeState === "error") setCodeState("idle");
          }}
          onComplete={(c) => verify(c)}
        />
        {codeMsg && codeState !== "idle" && <FieldError>{codeState === "expired" ? "This code has expired. Send a new one." : codeMsg}</FieldError>}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: C.graphite }}>Can&apos;t find it? Check spam.</span>
          <ResendChip left={left} sending={sending} onResend={send} />
        </div>
        <Btn onClick={() => verify()} loading={verifying} disabled={code.length !== 6 || codeState === "expired"} style={{ height: 60, fontSize: 16 }}>
          {code.length === 6 ? (
            <>
              Verify &amp; save details
              <Icon name="next" size={18} stroke={2.4} />
            </>
          ) : (
            "Enter all 6 digits"
          )}
        </Btn>
      </Sheet>
    </section>
  );
}
