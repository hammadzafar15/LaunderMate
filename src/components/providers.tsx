"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { useStore } from "@/lib/store";

export function Providers({ children }: { children: ReactNode }) {
  const [qc] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
      }),
  );

  useEffect(() => {
    // Load cart / checkout / guest orders saved on this phone.
    useStore.persist.rehydrate();
    // Register the service worker (push reminders + offline fallback).
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
    }
    // After any login, attach this phone's guest orders to the account.
    const { data } = supabase().auth.onAuthStateChange((event, session) => {
      if (session && (event === "SIGNED_IN" || event === "INITIAL_SESSION")) {
        const tokens = useStore.getState().guestTokens;
        supabase()
          .rpc("claim_guest_orders", { p_tokens: tokens })
          .then(({ data: n }) => {
            if (n) qc.invalidateQueries({ queryKey: ["orders"] });
          });
      }
    });
    return () => data.subscription.unsubscribe();
  }, [qc]);

  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}
