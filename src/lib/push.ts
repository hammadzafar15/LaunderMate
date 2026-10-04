"use client";

import { supabase } from "./supabase";

export type PushSupport = "ok" | "ios-install" | "unsupported" | "not-configured";

export function pushSupport(): PushSupport {
  if (typeof window === "undefined") return "unsupported";
  if (!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) return "not-configured";
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone;
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return ios && !standalone ? "ios-install" : "unsupported";
  return "ok";
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; ++i) out[i] = raw.charCodeAt(i);
  return out;
}

async function subscription(): Promise<PushSubscription> {
  const reg = (await navigator.serviceWorker.getRegistration("/")) ?? (await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }));
  await navigator.serviceWorker.ready;
  const existing = await reg.pushManager.getSubscription();
  if (existing) return existing;
  return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!) });
}

export type ReminderResult = { ok: true } | { ok: false; message: string };

/** Turn the 1-hour-before-pickup notification on or off for an order. */
export async function setReminder(orderId: string, tokens: string[], on: boolean): Promise<ReminderResult> {
  if (!on) {
    const { error } = await supabase().rpc("set_reminder", { p_order_id: orderId, p_tokens: tokens, p_on: false, p_subscription: null });
    return error ? { ok: false, message: "Couldn't turn the reminder off. Try again." } : { ok: true };
  }
  const support = pushSupport();
  if (support === "ios-install") return { ok: false, message: "On iPhone, tap Share → Add to Home Screen, then open LaunderMate from there to get reminders." };
  if (support === "not-configured") return { ok: false, message: "Reminders aren't switched on yet. Please try again later." };
  if (support !== "ok") return { ok: false, message: "Your browser can't show reminders. Try Chrome." };
  let permission = Notification.permission;
  if (permission === "default") permission = await Notification.requestPermission();
  if (permission !== "granted") return { ok: false, message: "Notifications are blocked. Allow them for this site in your browser settings." };
  try {
    const sub = await subscription();
    const { error } = await supabase().rpc("set_reminder", { p_order_id: orderId, p_tokens: tokens, p_on: true, p_subscription: sub.toJSON() });
    if (error) return { ok: false, message: "Couldn't save the reminder. Try again." };
    return { ok: true };
  } catch {
    return { ok: false, message: "Couldn't turn on notifications on this browser." };
  }
}
