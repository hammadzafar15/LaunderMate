import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;

/** Browser Supabase client (public publishable key; all access is guarded by RLS and RPC checks). */
export function supabase(): SupabaseClient {
  if (!client) {
    client = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    );
  }
  return client;
}

const messages: Record<string, string> = {
  NAME_REQUIRED: "Enter your name so the rider knows who to ask for",
  PHONE_INVALID: "Enter all 10 digits, e.g. 300 1234567",
  EMAIL_INVALID: "Check your email address",
  ADDRESS_REQUIRED: "Add your house, street and area",
  ITEMS_REQUIRED: "Add at least one item to continue",
  ITEMS_INVALID: "Some items changed. Review your clothes and try again.",
  SLOT_INVALID: "That pickup time isn't available. Pick another one.",
  SLOT_FULL: "That pickup time just filled up. Pick another one.",
  SLOT_PAST: "That pickup time has passed. Pick a later one.",
  DATE_OUT_OF_RANGE: "Pick a day from the list.",
  OUTSIDE_AREA: "We don't pick up at that address yet.",
  CANNOT_CANCEL: "This order can't be cancelled any more. Contact us for help.",
  CANNOT_CHANGE: "The pickup can't be changed any more. Contact us for help.",
  ORDER_IN_PROGRESS: "Have an order in progress? Finish or cancel it first.",
  NOT_FOUND: "We couldn't find that order.",
  NOT_LOGGED_IN: "Please log in again.",
};

/** Returns the error code raised by our database functions (e.g. SLOT_FULL), if any. */
export function errorCode(error: unknown): string | null {
  const msg = (error as { message?: string } | null)?.message ?? "";
  const code = Object.keys(messages).find((k) => msg.includes(k));
  return code ?? null;
}

export function friendlyError(error: unknown, fallback = "Something went wrong. Try again in a moment."): string {
  const code = errorCode(error);
  return code ? messages[code] : fallback;
}
