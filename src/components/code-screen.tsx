"use client";

import { useState } from "react";
import { Icon } from "./icons";
import { BackButton, C, Em, FieldError, Screen, shadowInk } from "./ui";
import { CodeInput, ResendChip, emailAppLink, useCountdown, type CodeState } from "./code-input";
import type { SendResult, VerifyResult } from "@/lib/auth";
import { sentAt } from "@/lib/auth";

/** "Check your email" — full-page code entry with wrong-code and expired states (Log in · enter code). */
export function CodeScreen({ email, backHref, onVerify, onResend, onChangeEmail, verifyLabel = "Verify & continue", intro = "We sent a 6-digit code to" }: {
  email: string;
  backHref: string;
  onVerify: (code: string) => Promise<VerifyResult>;
  onResend: () => Promise<SendResult>;
  onChangeEmail: () => void;
  verifyLabel?: string;
  intro?: string;
}) {
  const [code, setCode] = useState("");
  const [state, setState] = useState<CodeState>("idle");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<number | null>(() => sentAt(email));
  const left = useCountdown(sent);

  async function verify(c = code) {
    if (c.length !== 6 || busy) return;
    setBusy(true);
    const res = await onVerify(c);
    setBusy(false);
    if (!res.ok) {
      setState(res.state);
      setMsg(res.message);
    }
  }

  async function resend() {
    setSending(true);
    const res = await onResend();
    setSending(false);
    if (!res.ok) {
      setMsg(res.message);
      return;
    }
    setSent(Date.now());
    setCode("");
    setState("idle");
    setMsg(null);
  }

  const expired = state === "expired";

  return (
    <Screen>
      <header style={{ display: "flex", alignItems: "center", padding: "14px 16px 4px", flexShrink: 0 }}>
        <BackButton href={backHref} />
      </header>
      <main className="lm-scroll" style={{ flexGrow: 1, minHeight: 0, padding: "26px 16px 16px", display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h1 style={{ margin: 0, fontSize: 38, lineHeight: 1.02, fontWeight: 800, letterSpacing: "-0.04em" }}>
            Check your <Em size={46}>email</Em>
          </h1>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.45, fontWeight: 500, color: C.graphite }}>
            {intro}
            <br />
            <span style={{ fontWeight: 800, color: C.ink, wordBreak: "break-all" }}>{email}</span> ·{" "}
            <button type="button" onClick={onChangeEmail} style={{ color: C.ink, fontWeight: 800, textDecoration: "underline", textUnderlineOffset: 3, background: "none", border: 0, padding: 0, font: "inherit", cursor: "pointer" }}>
              Change
            </button>
          </p>
        </div>
        <CodeInput
          value={code}
          state={state}
          onChange={(v) => {
            setCode(v);
            if (state === "error") {
              setState("idle");
              setMsg(null);
            }
          }}
          onComplete={(c) => !expired && verify(c)}
        />
        {state === "error" && msg && (
          <div style={{ marginTop: -8 }}>
            <FieldError>{msg}</FieldError>
          </div>
        )}
        {expired ? (
          <div role="status" style={{ display: "flex", gap: 12, padding: "14px 16px", borderRadius: 22, background: C.peach }}>
            <span style={{ width: 36, height: 36, flexShrink: 0, borderRadius: 18, background: C.ink, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="time" size={18} stroke={2.2} color="#FFFFFF" />
            </span>
            <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontSize: 16, fontWeight: 800 }}>This code has expired</span>
              <span style={{ fontSize: 13, lineHeight: 1.4, fontWeight: 600, color: C.graphite }}>Codes work for 10 minutes. Send a new one and we&apos;ll email it right away.</span>
            </span>
          </div>
        ) : (
          <div style={{ alignSelf: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <a href={emailAppLink(email)} target="_blank" rel="noopener noreferrer" aria-label="Open email app" style={{ height: 44, padding: "0 16px 0 14px", boxSizing: "border-box", borderRadius: 999, border: `1.5px solid ${C.ink}`, color: C.ink, display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 800, textDecoration: "none" }}>
              <Icon name="mail" size={18} stroke={2} />
              Open email app
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M8 16 L16 8 M9.5 8 H16 V14.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
            <span style={{ fontSize: 13, fontWeight: 600, color: C.graphite }}>Can&apos;t find it? Check your spam folder.</span>
            <span style={{ fontSize: 12.5, fontWeight: 600, color: C.pebble, textAlign: "center", maxWidth: 300 }}>Got a sign-in link instead of a code? Tap it on this phone and you&apos;re in.</span>
            <ResendChip left={left} sending={sending} onResend={resend} />
            {state === "idle" && msg && <FieldError>{msg}</FieldError>}
          </div>
        )}
      </main>
      <div style={{ padding: "8px 16px max(16px, env(safe-area-inset-bottom))", display: "flex", flexDirection: "column", gap: 4, flexShrink: 0 }}>
        {expired ? (
          <>
            <button type="button" onClick={resend} disabled={sending} style={ink}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M19 12 a7 7 0 1 1 -2.05 -4.95 M19 4.5 V8.5 H15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {sending ? "Sending…" : "Send a new code"}
            </button>
            <button type="button" onClick={onChangeEmail} style={{ height: 48, display: "flex", alignItems: "center", justifyContent: "center", color: C.ink, fontSize: 15, fontWeight: 800, textDecoration: "underline", textUnderlineOffset: 3, background: "none", border: 0, cursor: "pointer" }}>
              Use a different email
            </button>
          </>
        ) : code.length === 6 ? (
          <button type="button" onClick={() => verify()} disabled={busy} style={ink}>
            {busy ? "Checking…" : verifyLabel}
            {!busy && <Icon name="next" size={18} stroke={2.4} />}
          </button>
        ) : (
          <button type="button" disabled style={{ width: "100%", height: 60, border: 0, borderRadius: 999, background: C.disabled, color: C.graphite, fontSize: 16, fontWeight: 800 }}>
            Enter all 6 digits
          </button>
        )}
      </div>
    </Screen>
  );
}

const ink: React.CSSProperties = { width: "100%", height: 60, borderRadius: 999, background: "#141414", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 16, fontWeight: 800, border: 0, cursor: "pointer", boxShadow: shadowInk };
