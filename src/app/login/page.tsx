"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { GoogleLogo, Icon, LogoMark } from "@/components/icons";
import { BackButton, C, Em, FieldError, Label, Screen, shadowInk } from "@/components/ui";
import { useCatalog, useSession } from "@/lib/data";
import { emailValid } from "@/lib/format";
import { safeNext, sendLoginCode, signInWithGoogle } from "@/lib/auth";
import { toast } from "@/lib/store";

export default function LoginPage() {
  return (
    <Suspense>
      <Login />
    </Suspense>
  );
}

function Login() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = safeNext(sp.get("next"));
  const session = useSession();
  const { catalog } = useCatalog();
  const [email, setEmail] = useState(sp.get("email") ?? "");
  const [error, setError] = useState<string | null>(sp.get("error") === "google" ? "Google sign-in didn't finish. Try again or use your email." : sp.get("error") ? "That sign-in link has expired or was opened in another browser. Ask for a new code." : null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (session) router.replace(next);
  }, [session, router, next]);

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    const v = email.trim().toLowerCase();
    if (!emailValid(v)) return setError("Check your email address, e.g. ayesha@gmail.com");
    setError(null);
    setBusy(true);
    const res = await sendLoginCode(v, next);
    setBusy(false);
    if (!res.ok) return setError(res.message);
    router.push(`/login/verify?email=${encodeURIComponent(v)}&next=${encodeURIComponent(next)}`);
  }

  async function google() {
    const { error: err } = await signInWithGoogle(next);
    if (err) toast("Google sign-in isn't available right now. Use your email instead.", "danger");
  }

  return (
    <Screen>
      <div aria-hidden="true" className="lm-login-art" style={{ position: "relative", overflow: "hidden" }}>
        <span style={{ position: "absolute", left: -46, top: 34, width: 230, height: 104, borderRadius: 999, background: C.sky, transform: "rotate(-14deg)" }} />
        <span style={{ position: "absolute", left: 238, top: -38, width: 176, height: 176, borderRadius: 88, background: C.lemon }} />
        <span style={{ position: "absolute", left: 196, top: 150, width: 230, height: 92, borderRadius: 999, background: C.mint, transform: "rotate(9deg)" }} />
        <span style={{ position: "absolute", left: 22, top: 168, width: 84, height: 84, borderRadius: 42, background: C.lilac }} />
        <span style={{ position: "absolute", left: 300, top: 118, width: 22, height: 22, boxSizing: "border-box", borderRadius: 11, border: "1.8px solid #141414", background: C.white, animation: "lmFloat 4.6s ease-in-out infinite" }} />
        <span style={{ position: "absolute", left: 112, top: 34, width: 14, height: 14, boxSizing: "border-box", borderRadius: 7, border: "1.6px solid #141414", background: C.peach, animation: "lmFloat 4s ease-in-out -1.2s infinite" }} />
        <span style={{ position: "absolute", left: 132, top: 196, width: 30, height: 30, boxSizing: "border-box", borderRadius: 15, border: "1.8px solid #141414", background: C.white, animation: "lmFloat 5.2s ease-in-out -2.4s infinite" }} />
        <span style={{ position: "absolute", left: "calc(50% - 40px)", top: "calc(50% - 44px)", width: 80, height: 80, borderRadius: 26, boxShadow: "0 24px 40px -18px rgba(20, 20, 20, 0.55)" }}>
          <LogoMark size={80} />
        </span>
      </div>
      <div style={{ position: "absolute", left: 12, top: 14, zIndex: 2 }}>
        <BackButton href="/" />
      </div>
      <form onSubmit={send} className="lm-login-form" style={{ flex: "1 0 auto", padding: "4px 12px 16px", display: "flex", flexDirection: "column", gap: 18 }} noValidate>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h1 className="lm-login-title" style={{ margin: 0, fontSize: 38, lineHeight: 1.02, fontWeight: 800, letterSpacing: "-0.04em" }}>
            Log in <Em size={46}>or sign up</Em>
          </h1>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.45, fontWeight: 500, color: C.graphite }}>Enter your email and we&apos;ll send you a 6-digit code. Works whether you&apos;re new or coming back.</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <Label htmlFor="lm-login-email">Email</Label>
          <span className="lm-field" style={{ display: "flex", alignItems: "center", height: 60, boxSizing: "border-box", border: error ? `2px solid ${C.danger}` : `1.5px solid ${C.line}`, borderRadius: 20, background: C.white }}>
            <input
              id="lm-login-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="name@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!error}
              style={{ color: C.ink, flexGrow: 1, minWidth: 0, height: "100%", border: 0, outline: "none", padding: "0 16px", background: "transparent", fontSize: 17, fontWeight: 700 }}
            />
          </span>
          {error && <FieldError>{error}</FieldError>}
        </div>
        <button type="submit" disabled={busy} style={{ height: 60, borderRadius: 999, background: C.ink, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 16, fontWeight: 800, border: 0, cursor: "pointer", boxShadow: shadowInk, flexShrink: 0 }}>
          {busy ? "Sending…" : "Send code"}
          {!busy && <Icon name="next" size={18} stroke={2.4} />}
        </button>
        {catalog?.settings.google_login_enabled && (
          <>
            <div aria-hidden="true" style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 13, fontWeight: 700, color: C.pebble }}>
              <span style={{ flexGrow: 1, height: 1.5, background: C.line }} />
              or
              <span style={{ flexGrow: 1, height: 1.5, background: C.line }} />
            </div>
            <button type="button" onClick={google} style={{ height: 60, boxSizing: "border-box", borderRadius: 999, border: `1.5px solid ${C.line}`, background: C.white, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: 16, fontWeight: 800, cursor: "pointer", flexShrink: 0 }}>
              <GoogleLogo />
              Continue with Google
            </button>
          </>
        )}
      </form>
      <div style={{ margin: "0 12px max(16px, env(safe-area-inset-bottom))", display: "flex", alignItems: "center", gap: 12, padding: "12px 12px 12px 16px", borderRadius: 22, background: C.white, flexShrink: 0 }}>
        <span style={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: 1 }}>
          <span style={{ fontSize: 15, fontWeight: 800 }}>New here?</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: C.graphite }}>No account needed. Just order.</span>
        </span>
        <Link href="/" style={{ height: 44, padding: "0 16px", borderRadius: 999, border: `1.5px solid ${C.ink}`, boxSizing: "border-box", color: C.ink, display: "flex", alignItems: "center", fontSize: 14, fontWeight: 800, textDecoration: "none" }}>
          Start an order
        </Link>
      </div>
    </Screen>
  );
}
