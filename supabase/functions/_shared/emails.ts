// Email templates for LaunderMate, ported from the design ("Email · order confirmation (600)").
// Table-based HTML with inline styles so they render in Gmail, Outlook and Apple Mail.

export interface EmailOrder {
  number: number;
  customer_name: string | null;
  phone: string | null;
  email: string | null;
  address_line: string | null;
  address_area: string | null;
  lat: number | null;
  lng: number | null;
  pickup_date: string;
  slot_label: string;
  return_date: string | null;
  instructions: string | null;
  status: string;
  cancel_reason: string | null;
  item_count: number;
  est_total: number;
  delivery_fee: number;
  final_total: number | null;
  created_at: string;
  order_items: { service_name: string; item_name: string; qty: number; line_total: number }[];
}

export interface EmailSettings {
  shop_name: string;
  whatsapp_number: string;
  call_number: string;
  shop_address: string;
  site_url: string;
  return_window: string;
}

const FONT = "'Urbanist','Avenir Next','Segoe UI',Helvetica,Arial,sans-serif";
const SERIF = "'Instrument Serif',Georgia,'Times New Roman',serif";

export const rs = (n: number) => "Rs. " + Math.round(n).toLocaleString("en-US");
const esc = (s: string | null | undefined) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function keyDate(key: string) {
  return new Date(key + "T12:00:00Z");
}
export const shortDate = (key: string) =>
  `${keyDate(key).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" })} ${keyDate(key).getUTCDate()} ${keyDate(key).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" })}`;
export const orderNo = (n: number) => "#LD-" + n;
const pcs = (n: number) => (n === 1 ? "1 pc" : `${n} pcs`);
const firstName = (n: string | null) => (n ?? "").trim().split(/\s+/)[0] || "there";
const prettyPhone = (p: string | null) => {
  if (!p) return "";
  const d = p.replace(/\D/g, "");
  const l = d.startsWith("92") ? d.slice(2) : d;
  return `+92 ${l.slice(0, 3)} ${l.slice(3)}`;
};

const serviceColour: Record<string, string> = { "Wash & Iron": "#C7E6FD", "Dry Clean": "#F1F1A1", "Iron Only": "#CBEBD0", "Wash Only": "#E1D6F9" };

function logo(s: EmailSettings, size = 40, text = 26) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
    <td style="padding-right:11px;vertical-align:middle"><img src="${esc(s.site_url)}/pwa-icon/192" width="${size}" height="${size}" alt="" style="display:block;border-radius:${Math.round(size * 0.31)}px"></td>
    <td style="vertical-align:middle;font-family:${FONT};font-size:${text}px;font-weight:800;letter-spacing:-1px;color:#141414;line-height:1">launder<span style="font-family:${SERIF};font-style:italic;font-weight:400;font-size:${text + 3}px;letter-spacing:-0.5px">mate</span></td>
  </tr></table>`;
}

function shell(s: EmailSettings, preheader: string, body: string, footerNote: string) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><title>LaunderMate</title>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Urbanist:wght@500;600;700;800&display=swap" rel="stylesheet">
</head><body style="margin:0;padding:0;background:#F5F3EF">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F5F3EF"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;font-family:${FONT};color:#141414">
<tr><td style="padding:8px 4px 20px">${logo(s)}</td></tr>
${body}
<tr><td align="center" style="padding:28px 24px 8px;font-family:${FONT};font-size:12.5px;line-height:1.5;font-weight:600;color:#6B6862">
  <div style="margin-bottom:8px">Free pickup &amp; delivery · ${esc(s.shop_address)} · <a href="${esc(s.site_url)}" style="color:#55534E">${esc(s.site_url.replace(/^https?:\/\//, ""))}</a></div>
  <div>${footerNote}</div>
</td></tr>
</table></td></tr></table></body></html>`;
}

function itemsBlock(o: EmailOrder) {
  const groups: Record<string, EmailOrder["order_items"]> = {};
  for (const i of o.order_items) (groups[i.service_name] ??= []).push(i);
  let rows = "";
  let first = true;
  for (const [svc, items] of Object.entries(groups)) {
    rows += `<tr><td colspan="2" style="padding:${first ? 0 : 14}px 0 8px"><span style="display:inline-block;padding:5px 10px;border-radius:999px;background:${serviceColour[svc] ?? "#C7E6FD"};font-size:12px;font-weight:800">${esc(svc)}</span></td></tr>`;
    first = false;
    for (const i of items)
      rows += `<tr><td style="padding:4px 0;font-size:15px;font-weight:600">${esc(i.item_name)} <span style="color:#6B6862">× ${i.qty}</span></td><td align="right" style="padding:4px 0;font-size:15px;font-weight:800;white-space:nowrap">${rs(i.line_total)}</td></tr>`;
  }
  const clothes = o.order_items.reduce((a, i) => a + i.line_total, 0);
  const total = o.final_total ?? o.est_total;
  return `<tr><td style="padding:0 0 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FFFFFF;border-radius:28px"><tr><td style="padding:26px 32px">
    <div style="font-size:19px;font-weight:800;margin-bottom:12px">Your order <span style="font-weight:600;color:#6B6862">· ${pcs(o.item_count)}</span></div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}
      <tr><td colspan="2" style="padding:14px 0 10px"><div style="border-top:2px dashed #DEDBD4"></div></td></tr>
      <tr><td style="padding:3px 0;font-size:15px;font-weight:600;color:#55534E">Clothes (${pcs(o.item_count)})</td><td align="right" style="font-size:15px;font-weight:700">${rs(clothes)}</td></tr>
      <tr><td style="padding:3px 0;font-size:15px;font-weight:600;color:#55534E">Pickup &amp; delivery</td><td align="right" style="font-size:15px;font-weight:700">${o.delivery_fee > 0 ? rs(o.delivery_fee) : "Free"}</td></tr>
      <tr><td style="padding-top:8px;font-size:17px;font-weight:800">${o.final_total != null ? "Total" : "Estimated total"}</td><td align="right" style="padding-top:8px;font-size:30px;font-weight:800;letter-spacing:-0.5px;white-space:nowrap">${rs(total)}</td></tr>
    </table>
  </td></tr></table></td></tr>`;
}

function tag(o: EmailOrder, s: EmailSettings, opts: { pill: string; lead: string; big: string; sub: string; colour?: string }) {
  return `<tr><td style="padding:0 0 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${opts.colour ?? "#C7E6FD"};border-radius:28px"><tr><td style="padding:30px 32px 26px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td><span style="display:inline-block;padding:7px 12px;border-radius:999px;background:#141414;color:#FFFFFF;font-size:13px;font-weight:800">✓&nbsp; ${esc(opts.pill)}</span></td>
      <td align="right" style="font-size:14px;font-weight:800;color:#55534E">${orderNo(o.number)}</td>
    </tr></table>
    <p style="margin:18px 0 0;font-size:17px;font-weight:700;color:#55534E">${opts.lead}</p>
    <h1 style="margin:2px 0 0;font-family:${SERIF};font-style:italic;font-weight:400;font-size:60px;line-height:1;letter-spacing:-1px">${esc(opts.big)}</h1>
    <p style="margin:4px 0 0;font-size:22px;font-weight:800;letter-spacing:-0.3px">${esc(opts.sub)}</p>
    <div style="margin:20px 0 16px;border-top:2px dashed rgba(20,20,20,0.28)"></div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td valign="top" style="width:57%;padding-right:12px"><div style="font-size:11px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#6B6862">Pickup address</div>
        <div style="font-size:16px;font-weight:800">${esc(o.address_line)}</div><div style="font-size:13px;font-weight:600;color:#55534E">${esc(o.address_area)}</div></td>
      <td valign="top"><div style="font-size:11px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#6B6862">Back by</div>
        <div style="font-size:16px;font-weight:800">${o.return_date ? shortDate(o.return_date) : "—"}</div><div style="font-size:13px;font-weight:600;color:#55534E">${esc(s.return_window.charAt(0).toUpperCase() + s.return_window.slice(1))}</div></td>
    </tr></table>
  </td></tr></table></td></tr>`;
}

const button = (href: string, label: string) =>
  `<tr><td style="padding:0 0 16px"><a href="${esc(href)}" style="display:block;height:60px;line-height:60px;border-radius:999px;background:#141414;color:#FFFFFF;text-align:center;font-size:17px;font-weight:800;text-decoration:none">${esc(label)} →</a></td></tr>`;

const waLine = (s: EmailSettings) =>
  `<tr><td align="center" style="padding:0 8px;font-size:14px;line-height:1.5;font-weight:600;color:#55534E">Need to change something? Message us on WhatsApp at <a href="https://wa.me/${s.whatsapp_number.replace(/\D/g, "")}" style="color:#141414;font-weight:800">${esc(prettyPhone("+" + s.whatsapp_number.replace(/\D/g, "")))}</a> or open your order in the app. Please don't reply to this email.</td></tr>`;

const cashBlock = `<tr><td style="padding:0 0 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F1F1A1;border-radius:24px"><tr><td style="padding:20px 24px">
  <div style="font-size:16px;font-weight:800">Cash on delivery</div>
  <div style="font-size:14px;line-height:1.45;font-weight:600;color:#3F3D39;margin-top:3px">Pay the rider when your clothes come back. We confirm the final amount after checking your clothes at pickup.</div>
</td></tr></table></td></tr>`;

/** Customer: order placed. */
export function confirmationEmail(o: EmailOrder, s: EmailSettings) {
  const subject = `Pickup scheduled for ${shortDate(o.pickup_date)} · ${orderNo(o.number)}`;
  const pre = `Hi ${firstName(o.customer_name)}, our rider comes on ${shortDate(o.pickup_date)} between ${o.slot_label}. Cash on delivery.`;
  const html = shell(
    s,
    pre,
    tag(o, s, { pill: "Pickup scheduled", lead: `Hi ${esc(firstName(o.customer_name))}, our rider comes on`, big: shortDate(o.pickup_date), sub: `between ${o.slot_label}` }) +
      itemsBlock(o) +
      cashBlock +
      button(`${s.site_url}/orders/${o.number}`, "View your order") +
      waLine(s),
    "You got this email because you placed an order with LaunderMate.",
  );
  return { subject, html };
}

/** Customer: pickup changed. */
export function rescheduledEmail(o: EmailOrder, s: EmailSettings) {
  const subject = `New pickup time: ${shortDate(o.pickup_date)}, ${o.slot_label} · ${orderNo(o.number)}`;
  const html = shell(
    s,
    `Your pickup is now ${shortDate(o.pickup_date)} between ${o.slot_label}.`,
    tag(o, s, { pill: "Pickup changed", lead: `Hi ${esc(firstName(o.customer_name))}, your new pickup is`, big: shortDate(o.pickup_date), sub: `between ${o.slot_label}`, colour: "#CBEBD0" }) +
      button(`${s.site_url}/orders/${o.number}`, "View your order") +
      waLine(s),
    "You got this email because you changed a LaunderMate pickup.",
  );
  return { subject, html };
}

/** Customer: cancelled. */
export function cancelledEmail(o: EmailOrder, s: EmailSettings) {
  const subject = `Order cancelled · ${orderNo(o.number)}`;
  const body = `<tr><td style="padding:0 0 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FFFFFF;border-radius:28px"><tr><td style="padding:32px">
    <h1 style="margin:0;font-size:32px;line-height:1.05;font-weight:800;letter-spacing:-1px">Order <span style="font-family:${SERIF};font-style:italic;font-weight:400;font-size:38px">cancelled</span></h1>
    <p style="margin:12px 0 0;font-size:16px;line-height:1.5;font-weight:500;color:#55534E">Hi ${esc(firstName(o.customer_name))}, ${orderNo(o.number)} for ${shortDate(o.pickup_date)}, ${esc(o.slot_label)} is cancelled. There's nothing to pay.</p>
  </td></tr></table></td></tr>${button(`${s.site_url}/`, "Start a new order")}${waLine(s)}`;
  return { subject, html: shell(s, `${orderNo(o.number)} is cancelled. Nothing to pay.`, body, "You got this email because a LaunderMate order was cancelled.") };
}

/** Owner alert: new / changed / cancelled order. */
export function ownerEmail(type: string, o: EmailOrder, s: EmailSettings) {
  const head = type === "created" ? "New order" : type === "rescheduled" ? "Pickup changed" : "Order cancelled";
  const colour = type === "created" ? "#C7E6FD" : type === "rescheduled" ? "#CBEBD0" : "#FBE4E0";
  const subject = `${head}: ${orderNo(o.number)} · ${shortDate(o.pickup_date)}, ${o.slot_label}${o.customer_name ? " · " + o.customer_name : ""}`;
  const map = o.lat != null ? `<a href="https://maps.google.com/?q=${o.lat},${o.lng}" style="color:#141414;font-weight:800">Open map pin</a>` : "No map pin";
  const items = o.order_items.map((i) => `${esc(i.item_name)} × ${i.qty} <span style="color:#6B6862">(${esc(i.service_name)})</span>`).join("<br>");
  const row = (k: string, v: string) => `<tr><td valign="top" style="padding:6px 12px 6px 0;font-size:13px;font-weight:700;color:#6B6862;white-space:nowrap">${k}</td><td style="padding:6px 0;font-size:15px;font-weight:700">${v}</td></tr>`;
  const body = `<tr><td style="padding:0 0 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${colour};border-radius:28px"><tr><td style="padding:26px 30px">
    <div style="font-size:13px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#55534E">${head}</div>
    <div style="font-size:34px;font-weight:800;letter-spacing:-1px;margin-top:4px">${orderNo(o.number)}</div>
    <div style="font-size:18px;font-weight:800;margin-top:2px">${shortDate(o.pickup_date)} · ${esc(o.slot_label)}</div>
    ${type === "cancelled" && o.cancel_reason ? `<div style="font-size:14px;font-weight:600;color:#55534E;margin-top:6px">Reason: ${esc(o.cancel_reason)}</div>` : ""}
  </td></tr></table></td></tr>
  <tr><td style="padding:0 0 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FFFFFF;border-radius:28px"><tr><td style="padding:22px 30px">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
      ${row("Customer", esc(o.customer_name))}
      ${row("Phone", o.phone ? `<a href="tel:${esc(o.phone)}" style="color:#141414">${esc(prettyPhone(o.phone))}</a> · <a href="https://wa.me/${esc(o.phone.replace(/\D/g, ""))}" style="color:#141414">WhatsApp</a>` : "—")}
      ${row("Email", esc(o.email) || "—")}
      ${row("Address", `${esc(o.address_line)}${o.address_area ? "<br>" + esc(o.address_area) : ""}<br>${map}`)}
      ${row("Items", items)}
      ${row("Estimate", `${rs(o.est_total)} · ${pcs(o.item_count)}`)}
      ${o.instructions ? row("Notes", esc(o.instructions)) : ""}
    </table>
  </td></tr></table></td></tr>
  <tr><td align="center" style="font-size:13px;font-weight:600;color:#55534E">Manage orders in Supabase → Table Editor → orders (change status or set final_total).</td></tr>`;
  return { subject, html: shell(s, `${head}: ${orderNo(o.number)}`, body, "LaunderMate order alert.") };
}

/** Reminder push text. */
export function reminderText(o: { number: number; slot_label: string; address_line: string | null }) {
  return {
    title: "Your pickup is coming up",
    body: `Our rider comes soon (${o.slot_label})${o.address_line ? " to " + o.address_line : ""}. Keep your clothes ready! ${orderNo(o.number)}`,
  };
}
