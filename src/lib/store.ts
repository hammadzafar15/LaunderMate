"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AddressLabel, PickedLocation } from "./types";

/** Key for a cart line: "<serviceId>:<itemId>" */
export const lineKey = (serviceId: string, itemId: string) => `${serviceId}:${itemId}`;

/** Keeps only the cart lines that belong to the given services. */
const onlyServices = (qty: Record<string, number>, services: string[]) =>
  Object.fromEntries(Object.entries(qty).filter(([k]) => services.includes(k.slice(0, k.indexOf(":")))));

export interface Checkout {
  name: string;
  phone: string; // "300 1234567"
  email: string;
  addressLine: string;
  addressArea: string;
  addressLabel: AddressLabel;
  lat: number | null;
  lng: number | null;
  savedAddressId: string | null; // returning customer picked a saved address
  day: string | null;
  slotId: number | null;
}

const emptyCheckout: Checkout = {
  name: "",
  phone: "",
  email: "",
  addressLine: "",
  addressArea: "",
  addressLabel: "home",
  lat: null,
  lng: null,
  savedAddressId: null,
  day: null,
  slotId: null,
};

interface State {
  hydrated: boolean;
  /** Services picked on Home (ids). */
  services: string[];
  /** Quantities per line key. */
  qty: Record<string, number>;
  instructions: string;
  checkout: Checkout;
  /** Idempotency key for the order being placed (so "Try again" never double-books). */
  clientRef: string | null;
  /** Guest order tokens remembered on this phone. */
  guestTokens: string[];
  /** Location chosen on the map, waiting to be picked up by the screen that opened the map. */
  pickedLocation: (PickedLocation & { for: string }) | null;
  /** Orders whose "save your details" card was dismissed. */
  dismissedSave: number[];

  toggleService: (id: string) => void;
  setServices: (ids: string[]) => void;
  bump: (serviceId: string, itemId: string, delta: number) => void;
  setInstructions: (v: string) => void;
  setCheckout: (patch: Partial<Checkout>) => void;
  ensureClientRef: () => string;
  orderPlaced: (guestToken: string) => void;
  loadCart: (services: string[], qty: Record<string, number>, instructions: string) => void;
  setPickedLocation: (loc: (PickedLocation & { for: string }) | null) => void;
  dismissSave: (n: number) => void;
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      hydrated: false,
      services: [],
      qty: {},
      instructions: "",
      checkout: emptyCheckout,
      clientRef: null,
      guestTokens: [],
      pickedLocation: null,
      dismissedSave: [],

      toggleService: (id) =>
        set((s) => {
          if (!s.services.includes(id)) return { services: [...s.services, id] };
          // Unpicking a service drops the clothes added for it, so they don't come back in the cart or totals.
          return { services: s.services.filter((x) => x !== id), qty: onlyServices(s.qty, s.services.filter((x) => x !== id)), clientRef: null };
        }),
      setServices: (ids) => set((s) => ({ services: ids, qty: onlyServices(s.qty, ids), clientRef: null })),
      bump: (serviceId, itemId, delta) =>
        set((s) => {
          const k = lineKey(serviceId, itemId);
          const qty = { ...s.qty };
          const n = Math.max(0, Math.min(99, (qty[k] ?? 0) + delta));
          if (n === 0) delete qty[k];
          else qty[k] = n;
          return { qty, clientRef: null };
        }),
      setInstructions: (v) => set({ instructions: v }),
      setCheckout: (patch) => set((s) => ({ checkout: { ...s.checkout, ...patch }, clientRef: null })),
      ensureClientRef: () => {
        const cur = get().clientRef;
        if (cur) return cur;
        const ref = crypto.randomUUID();
        set({ clientRef: ref });
        return ref;
      },
      orderPlaced: (guestToken) =>
        set((s) => ({
          services: [],
          qty: {},
          instructions: "",
          clientRef: null,
          checkout: { ...s.checkout, day: null, slotId: null },
          guestTokens: s.guestTokens.includes(guestToken) ? s.guestTokens : [...s.guestTokens, guestToken].slice(-50),
        })),
      loadCart: (services, qty, instructions) => set({ services, qty, instructions, clientRef: null }),
      setPickedLocation: (loc) => set({ pickedLocation: loc }),
      dismissSave: (n) => set((s) => ({ dismissedSave: [...s.dismissedSave, n].slice(-50) })),
    }),
    {
      name: "laundermate",
      skipHydration: true,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        services: s.services,
        qty: s.qty,
        instructions: s.instructions,
        checkout: s.checkout,
        clientRef: s.clientRef,
        guestTokens: s.guestTokens,
        pickedLocation: s.pickedLocation,
        dismissedSave: s.dismissedSave,
      }),
      onRehydrateStorage: () => () => {
        useStore.setState({ hydrated: true });
      },
    },
  ),
);

/** Clears personal checkout details (used on log out / delete account). */
export function forgetCheckout() {
  useStore.setState((s) => ({ checkout: { ...emptyCheckout, day: s.checkout.day, slotId: s.checkout.slotId } }));
}

/** Toasts (not persisted). */
interface ToastState {
  message: string | null;
  tone: "ink" | "danger";
  show: (message: string, tone?: "ink" | "danger") => void;
  hide: () => void;
}
let toastTimer: ReturnType<typeof setTimeout> | undefined;
export const useToast = create<ToastState>((set) => ({
  message: null,
  tone: "ink",
  show: (message, tone = "ink") => {
    clearTimeout(toastTimer);
    set({ message, tone });
    toastTimer = setTimeout(() => set({ message: null }), 3200);
  },
  hide: () => set({ message: null }),
}));
export const toast = (m: string, tone?: "ink" | "danger") => useToast.getState().show(m, tone);
