"use client";

import { supabase } from "./supabase";

const CODE_TTL_MS = 10 * 60 * 1000;
const KEY = "lm-code-sent";

/** Remember when a code was sent to an address (to tell "expired" from "wrong"). */
export function markSent(email: string) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ email: email.toLowerCase(), at: Date.now() }));
  } catch {}
}
export function sentAt(email: string): number | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as { email: string; at: number } | null;
    return v && v.email === email.toLowerCase() ? v.at : null;
  } catch {
    return null;
  }
}
export const codeExpired = (email: string) => {
  const at = sentAt(email);
  return at !== null && Date.now() - at > CODE_TTL_MS;
};

export type SendResult = { ok: true } | { ok: false; message: string; wait?: number };

function sendError(err: { message?: string; code?: string; status?: number }): SendResult {
  const m = err.message ?? "";
  const wait = m.match(/after (\d+) seconds?/i);
  if (wait) return { ok: false, message: `Please wait ${wait[1]} seconds before asking for another code.`, wait: Number(wait[1]) };
  if (err.status === 429 || /rate limit/i.test(m)) return { ok: false, message: "Too many codes sent. Try again in a few minutes." };
  if (/invalid/i.test(m) && /email/i.test(m)) return { ok: false, message: "Check your email address, e.g. ayesha@gmail.com" };
  return { ok: false, message: "Couldn't send the code. Check your connection and try again." };
}

/** Email a 6-digit log-in / sign-up code. */
export async function sendLoginCode(email: string, next = "/profile"): Promise<SendResult> {
  // The email shows a 6-digit code (custom template) and, with Supabase's default template, a sign-in link.
  // Both work: the link lands on /auth/callback which finishes the login.
  const emailRedirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
  const { error } = await supabase().auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { shouldCreateUser: true, emailRedirectTo } });
  if (error) return sendError(error);
  markSent(email);
  return { ok: true };
}

export type VerifyResult = { ok: true; isNew: boolean } | { ok: false; state: "error" | "expired"; message: string };

export async function verifyLoginCode(email: string, token: string): Promise<VerifyResult> {
  const { data, error } = await supabase().auth.verifyOtp({ email: email.trim().toLowerCase(), token, type: "email" });
  if (error) return verifyError(email, error);
  const created = data.user?.created_at ? Date.now() - new Date(data.user.created_at).getTime() < 15 * 60 * 1000 : false;
  return { ok: true, isNew: created };
}

/** Change the account email: Supabase emails a code to the new address. */
export async function sendEmailChangeCode(newEmail: string): Promise<SendResult> {
  const { error } = await supabase().auth.updateUser(
    { email: newEmail.trim().toLowerCase() },
    { emailRedirectTo: `${window.location.origin}/auth/callback?next=/profile/edit` },
  );
  if (error) {
    if (/already/i.test(error.message)) return { ok: false, message: "That email is already used by another account." };
    return sendError(error);
  }
  markSent(newEmail);
  return { ok: true };
}

export async function verifyEmailChange(newEmail: string, token: string): Promise<VerifyResult> {
  const { error } = await supabase().auth.verifyOtp({ email: newEmail.trim().toLowerCase(), token, type: "email_change" });
  if (error) return verifyError(newEmail, error);
  return { ok: true, isNew: false };
}

function verifyError(email: string, error: { message?: string }): VerifyResult {
  if (codeExpired(email)) return { ok: false, state: "expired", message: "This code has expired" };
  if (/rate limit|too many/i.test(error.message ?? "")) return { ok: false, state: "error", message: "Too many tries. Wait a minute, then try again." };
  return { ok: false, state: "error", message: "That code isn't right. Check the latest email and try again." };
}

export async function signInWithGoogle(next: string) {
  const redirectTo = `${window.location.origin}/auth/callback?provider=google&next=${encodeURIComponent(next)}`;
  return supabase().auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
}

/** Only allow in-app paths as "next" targets. */
export function safeNext(v: string | null): string {
  return v && v.startsWith("/") && !v.startsWith("//") ? v : "/profile";
}
