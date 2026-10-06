"use client";

import { useMemo } from "react";
import { useCatalog } from "./data";
import { useStore } from "./store";

export interface CartLine {
  key: string;
  serviceId: string;
  itemId: string;
  serviceName: string;
  colour: string;
  itemName: string;
  qty: number;
  unit: number;
  total: number;
}

/** Cart lines grouped by service (in service order) with totals, priced from the live catalogue. */
export function useCartTotals() {
  const { catalog } = useCatalog();
  const qty = useStore((s) => s.qty);
  const picked = useStore((s) => s.services);
  return useMemo(() => {
    const lines: CartLine[] = [];
    if (catalog) {
      for (const svc of catalog.services) {
        if (!picked.includes(svc.id)) continue; // only services still picked on Home count
        for (const item of catalog.items) {
          const key = `${svc.id}:${item.id}`;
          const n = qty[key];
          const unit = catalog.priceOf(svc.id, item.id);
          if (!n || unit === undefined) continue;
          lines.push({ key, serviceId: svc.id, itemId: item.id, serviceName: svc.name, colour: svc.colour, itemName: item.name, qty: n, unit, total: n * unit });
        }
      }
    }
    const groups = lines.reduce<{ serviceId: string; serviceName: string; colour: string; lines: CartLine[] }[]>((acc, l) => {
      const g = acc.find((x) => x.serviceId === l.serviceId);
      if (g) g.lines.push(l);
      else acc.push({ serviceId: l.serviceId, serviceName: l.serviceName, colour: l.colour, lines: [l] });
      return acc;
    }, []);
    const pieces = lines.reduce((a, l) => a + l.qty, 0);
    const clothes = lines.reduce((a, l) => a + l.total, 0);
    const fee = catalog?.settings.delivery_fee ?? 0;
    return { lines, groups, pieces, clothes, fee, total: clothes + fee };
  }, [catalog, qty, picked]);
}
