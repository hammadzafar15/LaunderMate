"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { LoadingScreen } from "./ui";
import { useSession } from "@/lib/data";

/** Renders children only for logged-in users; others go to the login screen and come back afterwards. */
export function RequireLogin({ next, children }: { next: string; children: (session: Session) => ReactNode }) {
  const session = useSession();
  const router = useRouter();
  useEffect(() => {
    if (session === null) router.replace(`/login?next=${encodeURIComponent(next)}`);
  }, [session, router, next]);
  if (!session) return <LoadingScreen />;
  return <>{children(session)}</>;
}
