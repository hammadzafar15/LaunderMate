import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

/** Google sign-in and email sign-in links return here with a one-time code; exchange it for a session cookie. */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const provider = url.searchParams.get("provider") === "google" ? "google" : "link";
  const rawNext = url.searchParams.get("next") ?? "/profile";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/profile";

  if (!code) return NextResponse.redirect(new URL(`/login?error=${provider}`, url.origin));

  const cookieStore = await cookies();
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => list.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
    },
  });

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return NextResponse.redirect(new URL(`/login?error=${provider}`, url.origin));

  const { data: profile } = await supabase.from("profiles").select("full_name, phone").eq("id", data.user.id).maybeSingle();
  const target = !profile?.full_name || !profile?.phone ? `/login/complete-profile?next=${encodeURIComponent(next)}` : next;
  return NextResponse.redirect(new URL(target, url.origin));
}
