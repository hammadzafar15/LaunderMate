"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { Icon } from "@/components/icons";
import { RequireLogin } from "@/components/auth-guard";
import { CodeScreen } from "@/components/code-screen";
import { Bottom, C, Screen, TextField, TopBar, VerifiedBadge, shadowInk } from "@/components/ui";
import { emailValid } from "@/lib/format";
import { sendEmailChangeCode, verifyEmailChange } from "@/lib/auth";
import { toast } from "@/lib/store";

export default function ChangeEmailPage() {
  return <RequireLogin next="/profile/email">{(s) => <ChangeEmail session={s} />}</RequireLogin>;
}

function ChangeEmail({ session }: { session: Session }) {
  const router = useRouter();
  const qc = useQueryClient();
  const current = session.user.email ?? "";
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [step, setStep] = useState<"enter" | "verify">("enter");

  async function send() {
    const e = email.trim().toLowerCase();
    if (!emailValid(e)) return setError("Check your email address, e.g. ayesha@gmail.com");
    if (e === current.toLowerCase()) return setError("That's already your email.");
    setError(null);
    setSending(true);
    const res = await sendEmailChangeCode(e);
    setSending(false);
    if (!res.ok) return setError(res.message);
    setStep("verify");
  }

  if (step === "verify")
    return (
      <CodeScreen
        email={email.trim().toLowerCase()}
        backHref="/profile/email"
        intro="To confirm your new email, enter the 6-digit code we sent to"
        verifyLabel="Confirm new email"
        onChangeEmail={() => setStep("enter")}
        onResend={() => sendEmailChangeCode(email)}
        onVerify={async (code) => {
          const res = await verifyEmailChange(email, code);
          if (res.ok) {
            qc.invalidateQueries({ queryKey: ["profile"] });
            toast("Email changed. Use it next time you log in.");
            router.replace("/profile/edit");
          }
          return res;
        }}
      />
    );

  return (
    <Screen>
      <TopBar title="Change email" backHref="/profile/edit" />
      <main className="lm-scroll" style={{ flexGrow: 1, minHeight: 0, padding: "24px 12px 16px", display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px 12px 12px", borderRadius: 22, background: C.white }}>
          <span style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 14, background: "#ECEAE4", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="mail" size={22} />
          </span>
          <span style={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 1 }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: C.pebble }}>Current email</span>
            <span style={{ fontSize: 15, fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis" }}>{current}</span>
          </span>
          <VerifiedBadge />
        </div>
        <TextField label="New email" type="email" inputMode="email" autoComplete="email" autoFocus value={email} onChange={setEmail} placeholder="e.g. ayesha@gmail.com" error={error} />
        <div style={{ display: "flex", gap: 10, padding: "12px 14px", borderRadius: 18, background: C.sky, fontSize: 13, lineHeight: 1.4, fontWeight: 600, color: "#3F4A55" }}>
          <Icon name="info" size={18} stroke={2} color="#55534E" style={{ marginTop: 1 }} />
          <span>
            We&apos;ll send a code to your new email. Until you confirm it, you keep logging in with <span style={{ fontWeight: 800, color: C.ink }}>{current}</span>.
          </span>
        </div>
      </main>
      <Bottom>
        <button type="button" onClick={send} disabled={sending} style={{ width: "100%", height: 60, borderRadius: 999, background: C.ink, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 16, fontWeight: 800, border: 0, cursor: "pointer", boxShadow: shadowInk }}>
          {sending ? "Sending…" : "Send code"}
          {!sending && <Icon name="next" size={18} stroke={2.4} />}
        </button>
      </Bottom>
    </Screen>
  );
}
