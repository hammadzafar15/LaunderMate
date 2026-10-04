// Sends order emails through Resend. Called by the database (pg_net) after an order is placed,
// rescheduled or cancelled. Protected by the shared webhook secret stored in Supabase Vault.
import { createClient } from "npm:@supabase/supabase-js@2";
import { cancelledEmail, confirmationEmail, ownerEmail, rescheduledEmail, type EmailOrder, type EmailSettings } from "../_shared/emails.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

async function secret(name: string): Promise<string | null> {
  const { data } = await db.rpc("get_internal_secret", { p_name: name });
  return (data as string | null) ?? null;
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

async function sendEmail(key: string, from: string, to: string, subject: string, html: string) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, html }),
  });
  return { to, status: r.status, body: await r.text() };
}

Deno.serve(async (req) => {
  const expected = await secret("webhook_secret");
  if (!expected || req.headers.get("x-webhook-secret") !== expected) return json({ error: "unauthorized" }, 401);

  const { type, order_id } = await req.json().catch(() => ({}));
  if (!type || !order_id) return json({ error: "bad request" }, 400);

  const [{ data: order }, { data: settings }] = await Promise.all([
    db.from("orders").select("*, order_items(service_name, item_name, qty, line_total)").eq("id", order_id).single(),
    db.from("app_settings").select("*").single(),
  ]);
  if (!order || !settings) return json({ error: "not found" }, 404);

  const key = Deno.env.get("RESEND_API_KEY") ?? (await secret("resend_api_key"));
  if (!key) return json({ skipped: "RESEND_API_KEY is not set yet" });

  const o = order as EmailOrder;
  const s = settings as EmailSettings & { alert_email: string | null; from_email: string; customer_emails_enabled: boolean };
  const sent = [];

  if (s.alert_email) {
    const m = ownerEmail(type, o, s);
    sent.push(await sendEmail(key, s.from_email, s.alert_email, m.subject, m.html));
  }
  if (s.customer_emails_enabled && o.email) {
    const m = type === "created" ? confirmationEmail(o, s) : type === "rescheduled" ? rescheduledEmail(o, s) : type === "cancelled" ? cancelledEmail(o, s) : null;
    if (m) sent.push(await sendEmail(key, s.from_email, o.email, m.subject, m.html));
  }
  console.log(JSON.stringify({ type, order: o.number, sent: sent.map((x) => ({ to: x.to, status: x.status })) }));
  return json({ sent });
});
