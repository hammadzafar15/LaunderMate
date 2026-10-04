"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CodeScreen } from "@/components/code-screen";
import { safeNext, sendLoginCode, verifyLoginCode } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { useStore } from "@/lib/store";

export default function VerifyPage() {
  return (
    <Suspense>
      <Verify />
    </Suspense>
  );
}

function Verify() {
  const router = useRouter();
  const sp = useSearchParams();
  const qc = useQueryClient();
  const email = (sp.get("email") ?? "").toLowerCase();
  const next = safeNext(sp.get("next"));

  useEffect(() => {
    if (!email) router.replace("/login");
  }, [email, router]);
  if (!email) return null;

  return (
    <CodeScreen
      email={email}
      backHref={`/login?email=${encodeURIComponent(email)}&next=${encodeURIComponent(next)}`}
      onChangeEmail={() => router.replace(`/login?email=${encodeURIComponent(email)}&next=${encodeURIComponent(next)}`)}
      onResend={() => sendLoginCode(email, next)}
      onVerify={async (code) => {
        const res = await verifyLoginCode(email, code);
        if (!res.ok) return res;
        await supabase().rpc("claim_guest_orders", { p_tokens: useStore.getState().guestTokens });
        qc.invalidateQueries();
        const { data: u } = await supabase().auth.getUser();
        const { data: p } = await supabase().from("profiles").select("full_name, phone").eq("id", u.user!.id).maybeSingle();
        if (!p?.full_name || !p?.phone) router.replace(`/login/complete-profile?next=${encodeURIComponent(next)}`);
        else router.replace(next);
        return res;
      }}
    />
  );
}
