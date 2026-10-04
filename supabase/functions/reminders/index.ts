// Sends "your pickup is coming up" browser notifications ~1 hour before the slot.
// Runs every 5 minutes from pg_cron (job "pickup-reminders"). Protected by the shared webhook secret.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
import { reminderText } from "../_shared/emails.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

async function secret(name: string): Promise<string | null> {
  const { data } = await db.rpc("get_internal_secret", { p_name: name });
  return (data as string | null) ?? null;
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  const expected = await secret("webhook_secret");
  if (!expected || req.headers.get("x-webhook-secret") !== expected) return json({ error: "unauthorized" }, 401);

  const [pub, priv] = await Promise.all([secret("vapid_public_key"), secret("vapid_private_key")]);
  if (!pub || !priv) return json({ skipped: "VAPID keys missing" });
  webpush.setVapidDetails("mailto:no-reply@laundermate.app", pub, priv);

  const { data: due, error } = await db.rpc("due_reminders");
  if (error) return json({ error: error.message }, 500);
  const rows = (due ?? []) as { order_id: string; number: number; slot_label: string; address_line: string | null; endpoint: string; p256dh: string; auth: string }[];

  const done = new Set<string>();
  let ok = 0;
  for (const r of rows) {
    const { title, body } = reminderText(r);
    try {
      await webpush.sendNotification(
        { endpoint: r.endpoint, keys: { p256dh: r.p256dh, auth: r.auth } },
        JSON.stringify({ title, body, url: `/orders/${r.number}`, tag: `lm-reminder-${r.number}` }),
        { TTL: 3600 },
      );
      ok++;
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) await db.rpc("drop_push_subscription", { p_endpoint: r.endpoint });
      console.log(JSON.stringify({ order: r.number, push_error: status ?? String(e) }));
    }
    done.add(r.order_id);
  }
  if (done.size) await db.rpc("mark_reminded", { p_order_ids: [...done] });
  return json({ due: rows.length, sent: ok });
});
