"use client";

import type { Catalog } from "./data";
import { lineKey, toast, useStore } from "./store";
import type { Order } from "./types";

/** Puts an old order's clothes back in the basket (only items we still offer). Returns false if nothing could be added. */
export function reorder(order: Order, catalog: Catalog): boolean {
  const qty: Record<string, number> = {};
  const services: string[] = [];
  let skipped = 0;
  for (const i of order.items) {
    if (!i.service_id || !i.item_id || catalog.priceOf(i.service_id, i.item_id) === undefined) {
      skipped++;
      continue;
    }
    const k = lineKey(i.service_id, i.item_id);
    qty[k] = Math.min(99, (qty[k] ?? 0) + i.qty);
    if (!services.includes(i.service_id)) services.push(i.service_id);
  }
  if (!services.length) {
    toast("These clothes aren't on our price list any more. Start a new order instead.", "danger");
    return false;
  }
  useStore.getState().loadCart(services, qty, order.instructions ?? "");
  if (skipped) toast(`${skipped} item${skipped > 1 ? "s" : ""} from that order isn't available any more.`);
  return true;
}
