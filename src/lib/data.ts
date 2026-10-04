"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { useStore } from "./store";
import type { Address, Area, Item, Order, Price, Profile, Service, Settings, SlotAvailability } from "./types";

export interface Catalog {
  settings: Settings;
  services: Service[];
  items: Item[];
  prices: Price[];
  areas: Area[];
  priceOf: (serviceId: string, itemId: string) => number | undefined;
  service: (id: string) => Service | undefined;
  item: (id: string) => Item | undefined;
  fromPrice: (serviceId: string) => number | undefined;
}

async function loadCatalog() {
  const db = supabase();
  const [settings, services, items, prices, areas] = await Promise.all([
    db.from("app_settings").select("*").single(),
    db.from("services").select("*").eq("active", true).order("sort"),
    db.from("items").select("*").eq("active", true).order("sort"),
    db.from("item_prices").select("*"),
    db.from("service_areas").select("*").eq("active", true).order("name"),
  ]);
  for (const r of [settings, services, items, prices, areas]) if (r.error) throw r.error;
  return {
    settings: settings.data as Settings,
    services: services.data as Service[],
    items: items.data as Item[],
    prices: prices.data as Price[],
    areas: areas.data as Area[],
  };
}

/** Business settings, services, items, prices and areas (public, cached). */
export function useCatalog() {
  const q = useQuery({ queryKey: ["catalog"], queryFn: loadCatalog, staleTime: 5 * 60_000 });
  const catalog = useMemo<Catalog | undefined>(() => {
    if (!q.data) return undefined;
    const { prices, services, items } = q.data;
    const pm = new Map(prices.map((p) => [`${p.service_id}:${p.item_id}`, p.price]));
    const activeItems = new Set(items.map((i) => i.id));
    return {
      ...q.data,
      priceOf: (s, i) => pm.get(`${s}:${i}`),
      service: (id) => services.find((s) => s.id === id),
      item: (id) => items.find((i) => i.id === id),
      fromPrice: (s) => {
        const list = prices.filter((p) => p.service_id === s && activeItems.has(p.item_id)).map((p) => p.price);
        return list.length ? Math.min(...list) : undefined;
      },
    };
  }, [q.data]);
  return { catalog, isLoading: q.isLoading, error: q.error, refetch: q.refetch };
}

/** Pickup days + slot availability for the booking window. */
export function useSlots() {
  return useQuery({
    queryKey: ["slots"],
    queryFn: async () => {
      const { data, error } = await supabase().rpc("get_slot_availability");
      if (error) throw error;
      return data as SlotAvailability[];
    },
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}

/** Current auth session (null when logged out, undefined while loading). */
export function useSession(): Session | null | undefined {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const qc = useQueryClient();
  useEffect(() => {
    const db = supabase();
    db.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = db.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      qc.invalidateQueries({ queryKey: ["profile"] });
      qc.invalidateQueries({ queryKey: ["addresses"] });
      qc.invalidateQueries({ queryKey: ["orders"] });
    });
    return () => sub.subscription.unsubscribe();
  }, [qc]);
  return session;
}

export function useProfile(userId: string | undefined) {
  return useQuery({
    queryKey: ["profile", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase().from("profiles").select("*").eq("id", userId!).maybeSingle();
      if (error) throw error;
      return data as Profile | null;
    },
  });
}

export function useAddresses(userId: string | undefined) {
  return useQuery({
    queryKey: ["addresses", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase()
        .from("addresses")
        .select("*")
        .eq("user_id", userId!)
        .order("is_default", { ascending: false })
        .order("created_at");
      if (error) throw error;
      return data as Address[];
    },
  });
}

/** Orders for the logged-in account plus guest orders placed on this phone. */
export function useOrders(enabled = true) {
  const tokens = useStore((s) => s.guestTokens);
  const hydrated = useStore((s) => s.hydrated);
  return useQuery({
    queryKey: ["orders", tokens],
    enabled: enabled && hydrated,
    queryFn: async () => {
      const { data, error } = await supabase().rpc("get_orders", { p_tokens: tokens });
      if (error) throw error;
      return data as Order[];
    },
    refetchOnWindowFocus: true,
  });
}

export function useOrder(number: number) {
  const tokens = useStore((s) => s.guestTokens);
  const hydrated = useStore((s) => s.hydrated);
  return useQuery({
    queryKey: ["orders", "one", number, tokens],
    enabled: hydrated && Number.isFinite(number),
    queryFn: async () => {
      const { data, error } = await supabase().rpc("get_order", { p_number: number, p_tokens: tokens });
      if (error) throw error;
      return (data as Order | null) ?? null;
    },
    refetchOnWindowFocus: true,
  });
}

/** True once the persisted store has loaded (avoids flashing empty carts). */
export const useHydrated = () => useStore((s) => s.hydrated);
