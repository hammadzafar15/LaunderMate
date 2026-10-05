# LaunderMate: how it all works

This guide explains the app, the services behind it, and how to run the business from it. Part 1 is for you as the owner. Part 2 is technical detail for whoever maintains the code.

---

## Part 1: For the owner

### What you have

- **A web app** (works on any phone, and installs like an app). Customers pick services, add clothes, choose a pickup time and place the order. They pay cash on delivery.
- **Your back office is Supabase** (supabase.com, project **LaunderMate**, Mumbai). Orders, prices, time slots, settings and your customer list all live there. You edit them in the **Table Editor**, like a spreadsheet. The app updates instantly, with no redeploy.
- **Emails go through Resend**: login codes, order receipts, and your new-order alerts.
- **Maps use free OpenStreetMap** (MapLibre map + OpenFreeMap tiles, Photon search, no card or key): pickup pin, area search, address lookup and the "you're outside our area" check. If you later add a Google Maps key, the app switches to Google Maps automatically.
- **Reminders**: customers can tap **Remind me** to get a phone notification 1 hour before pickup.

### How a customer uses it

1. **Home**: pick one or more services.
2. **Add clothes**: tap items and quantities. Prices come from your price list.
3. **Review**: check items and add instructions.
4. **Pickup details**: name, +92 phone, optional email, address (typed, or pinned on the map), then a day and time. Full time slots show as "Full".
5. **Place order**. The order is saved, you get an email alert, and the customer sees "Pickup scheduled".
6. Afterwards they can **change the pickup**, **cancel** (until you mark it *Picked up*), **reorder**, or message you on **WhatsApp**.

**Guests vs accounts.** No account is needed to order. Guest orders are remembered on that phone. After ordering, a guest can **"Save your details"** with an email code. Next time their name, phone and address are filled in, and they can see their orders on any phone. Logging in links their earlier guest orders to the account automatically.

### Managing orders (every day)

Open **Supabase → Table Editor**:

| Table | What it's for |
|---|---|
| **orders_overview** | Easy-to-read list of every order: number, status, pickup day and time, customer, phone, address, Google Maps link, items, totals. Read only. |
| **orders** | Where you **change** an order. |

To move an order along, open the **orders** table, find the row, and change **status**:

`awaiting_confirmation` → `confirmed` → `picked_up` → `delivered`, or `cancelled`.

The customer's app shows the new status straight away. Once an order is `picked_up`, the customer can no longer change or cancel it.

- **Final price**: after checking the clothes, type the real amount into **final_total**. The customer then sees "Total to pay" instead of the estimate.
- **Cancel on the customer's behalf**: set status to `cancelled` and type `By LaunderMate` in **cancel_reason**. Their app then says "We cancelled this order".

### Your customer list (phones and emails)

Table **contacts** holds every name, phone and email ever collected, from orders and from accounts. It also shows orders count, last order date, and whether they have an account. It's kept even if someone deletes their account; the privacy policy says so.

**To export it:** Table Editor → **contacts** → **Export** → **CSV**.

### Changing prices, items and services

| Table | Edit what |
|---|---|
| **item_prices** | The price of each item for each service (`item_id`, `service_id`, `price`). Delete a row to stop offering that item for that service. |
| **items** | Item names, notes ("2 piece", "Per pair"), category (`clothes`/`shoes`/`home`), order (`sort`). Set `active` = false to hide one. To add a new item, add a row here plus its prices in **item_prices**. New items show a generic icon. |
| **services** | Service names, descriptions and colours. `active` = false hides a service. |

The "from Rs. X" on Home is worked out automatically from the cheapest item.

### Pickup times and capacity

Table **time_slots**: each slot has a `label` (shown to customers), `start_time`, `end_time`, and a **capacity** (max orders per slot per day, default 10). When a slot reaches capacity, it shows as **Full**. Set `active` = false to remove a slot.

### Areas you cover

Table **service_areas**. Each row is a circle: `name` (shown to customers), `lat`, `lng` (the centre, which you can copy from Google Maps) and `radius_km`. **While the table is empty, every address is accepted.** Once you add areas, pins outside all circles get the "We don't pick up here yet" screen.

### Business settings

Table **app_settings** (one row). Replace the placeholders:

| Field | Meaning |
|---|---|
| `whatsapp_number` | Your WhatsApp in international format, digits only (e.g. `923001234567`). Used by every WhatsApp button. |
| `call_number` | Shown for "Call us" (e.g. `+92 300 1234567`). |
| `opening_hours`, `shop_address` | Shown on the Contact tab and in emails. |
| `alert_email` | **Where new-order alerts go.** |
| `site_url` | Your live website address. Used in email links and the email logo. |
| `from_email` | Sender, e.g. `LaunderMate <no-reply@yourdomain.com>` once your domain is verified. |
| `customer_emails_enabled` | Turn to `true` after your domain is verified in Resend. Customers then get receipts and change/cancel emails. |
| `booking_days_ahead` | How many days customers can choose (default 4, including today). |
| `same_day_cutoff_minutes` | How close to a slot's start it can still be booked (default 60). |
| `turnaround_days`, `return_window` | Used for "Back by Tue 6 Oct, evening". |
| `delivery_fee` | 0 = "Free". |
| `google_login_enabled` | Shows "Continue with Google" once Google login is set up. |
| `terms_pickup`, `terms_damage`, `terms_payment` | "Good to know" on Prices & terms. |
| `privacy_*` | Placeholders in the privacy policy (time periods, email, reply time, date). |

### Notifications

- **You** get an email for every new order, pickup change and cancellation, with the customer's phone, a WhatsApp link, address and map link, items and notes. It goes to `alert_email`.
- **Customers** (if they gave an email) get the order confirmation, pickup changed and cancelled emails, once `customer_emails_enabled` is `true`.
- **Reminders**: if a customer taps **Remind me** and allows notifications, they get a phone notification about 1 hour before the pickup slot. On iPhone this only works after "Add to Home Screen" (an Apple rule).

### Costs

All free tiers. Supabase Free (it pauses a project after a period with no activity; real orders keep it awake), Resend Free, Vercel Hobby. Google Maps needs a card on file but has a free monthly allowance. Keep the budget alert set. The only real cost is your **domain**.

---

## Setup checklist

| Step | Status |
|---|---|
| Supabase database, security rules, order logic, contacts list, reminders job | ✅ Done |
| Edge Functions `notify` (emails) and `reminders` (push) | ✅ Deployed |
| Web Push keys | ✅ Generated (private key stored only in Supabase Vault) |
| Supabase Auth settings: 6-digit codes, 10-minute expiry, single-address email change, live + local URLs | ✅ Done |
| Designed login-code email templates | ⏳ Supabase only allows custom templates once custom SMTP (Resend) is connected, which needs your domain. Until then the default email has a **sign-in link**, which the app also accepts. |
| **Resend API key** | ✅ Saved as Edge Function secret |
| **alert_email** in app_settings | ✅ lacelatay@gmail.com (test alert sent) |
| **Domain** (for customer emails and login codes at scale) | ⏳ When you buy it |
| Map | ✅ Free OpenStreetMap live. Google Maps key optional (needs billing). |
| **Continue with Google** | ⏳ Optional, later |
| Deploy to Vercel | ✅ Live at https://laundermate.vercel.app |

### Resend API key (emails)
1. resend.com → **API Keys** → **Create API key** (permission: *Sending access*). Copy it.
2. Supabase → **Edge Functions** → **Secrets** → add `RESEND_API_KEY` = the key.
3. Until your domain is verified, Resend only delivers to **your own Resend login email**. So set `alert_email` to that address, and keep `from_email` as `LaunderMate <onboarding@resend.dev>`.

### Your domain (when you buy it)
1. Resend → **Domains** → **Add domain** → copy the DNS records it shows into your domain's DNS settings → **Verify**.
2. Supabase → **app_settings**: `from_email` = `LaunderMate <no-reply@yourdomain.com>`, `customer_emails_enabled` = `true`, `site_url` = `https://yourdomain.com`.
3. Supabase → **Authentication → Emails → SMTP Settings** → enable custom SMTP: host `smtp.resend.com`, port `465`, user `resend`, password = your Resend API key, sender `no-reply@yourdomain.com`, name `LaunderMate`. Until you do this, login codes use Supabase's built-in sender, which only allows a few emails per hour (fine for testing, not for real customers).
4. In Vercel, add the domain to the project, then add `https://yourdomain.com/**` to Supabase → Authentication → URL Configuration → Redirect URLs.

### Google Maps key (optional, needs billing)
1. console.cloud.google.com → create a project ("LaunderMate") → enable billing.
2. **APIs & Services → Library**: enable **Maps JavaScript API**, **Places API (New)** and **Geocoding API**.
3. **Credentials → Create credentials → API key**. Restrict it: *Application restrictions* = Websites (`http://localhost:3000/*`, your Vercel URL, your domain); *API restrictions* = the 3 APIs above.
4. **Billing → Budgets & alerts**: set a small monthly budget alert.
5. Paste the key after `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=` in `.env.local`, and in Vercel → Settings → Environment Variables, then redeploy.

Without a Google key the app uses the free OpenStreetMap map (MapLibre + OpenFreeMap + Photon). If that can't load, it falls back to the illustrated map, and customers can still use their location or type the address. Orders never get blocked.

### Continue with Google (optional)
1. Same Google Cloud project → **APIs & Services → OAuth consent screen** (External, app name LaunderMate, your email, privacy policy URL `https://yourdomain/privacy`).
2. **Credentials → Create credentials → OAuth client ID** → Web application. Authorized redirect URI: `<SUPABASE_PROJECT_URL>/auth/v1/callback`.
3. Supabase → **Authentication → Sign In / Providers → Google** → enable, paste Client ID and Client secret.
4. **app_settings** → `google_login_enabled` = `true`.

### Auth settings (Supabase → Authentication)
- **Emails → Templates**: "Magic Link" and "Confirm signup" use `supabase/templates/login-code.html`; "Change Email Address" uses `supabase/templates/email-change.html`. These show the 6-digit `{{ .Token }}`.
- **Sign In / Providers → Email**: OTP expiry **600** seconds, OTP length **6**, *Secure email change* **off** (only the new address needs to confirm).
- **URL Configuration**: Site URL = your live URL. Redirect URLs include `http://localhost:3000/**` and your live URL `/**`.

---

## Part 2: Technical reference

### Stack
- **Next.js 16** (App Router, TypeScript), all screens client-rendered, styles copied from the design's exact values (inline styles + tokens in `src/app/globals.css`). Fonts: Urbanist + Instrument Serif (`next/font`).
- **Supabase**: Postgres + RLS, Auth (email OTP, Google), Edge Functions (Deno), pg_cron, pg_net, Vault.
- **Resend** (email API), maps: **OpenStreetMap** by default (`src/components/osm-map.tsx`: MapLibre GL + OpenFreeMap tiles, Photon search/reverse geocoding; worker files copied to `public/maplibre` by `scripts/copy-maplibre-worker.js` before dev/build) or **Google Maps** when `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is set (`@vis.gl/react-google-maps`), **Web Push** (VAPID, `web-push` in the Edge Function).
- State: Zustand (`src/lib/store.ts`, saved in localStorage: basket, checkout details, guest order tokens), TanStack Query for server data.

### Code map
| Path | What |
|---|---|
| `src/app/page.tsx` | Home (services) |
| `src/app/order/clothes`, `review`, `pickup`, `placed/[number]` | The 4-step order flow and confirmation |
| `src/app/order/location` | Map picker, location-off, outside-area |
| `src/app/orders`, `orders/[number]`, `.../change-pickup` | Orders tab, details, cancel sheet, change pickup |
| `src/app/contact`, `prices`, `privacy`, `profile/*`, `login/*` | Other screens |
| `src/app/auth/callback/route.ts` | Google sign-in return |
| `src/app/error.tsx`, `not-found.tsx`, `src/components/offline.tsx`, `public/offline.html` | Error, 404, offline |
| `src/components/ui.tsx` | Shared design components (buttons, cart bar, fields, nav dock, sheets, status tracker…) |
| `src/components/icons/data.ts` | Icons extracted from the design by `scripts/extract-icons.js` |
| `src/lib/data.ts` | Data hooks (catalogue, slots, session, profile, addresses, orders) |
| `src/lib/auth.ts`, `push.ts`, `cart.ts`, `geo.ts`, `format.ts` | Login codes, reminders, cart totals, service-area maths, formatting |
| `supabase/functions/notify`, `reminders`, `_shared/emails.ts` | Edge Functions and email templates |
| `supabase/templates/*.html` | Auth email templates |
| `design/` | The Claude Design export and its unpacked screens (reference only) |

### Database
Tables: `app_settings`, `services`, `items`, `item_prices`, `time_slots`, `service_areas` (public read), `profiles`, `addresses` (owner only), `orders`, `order_items` (owner read; guests via functions), `push_subscriptions`, `contacts` (no public access). View: `orders_overview`.

Functions the app calls (each validates input and checks access): `place_order` (prices are recalculated on the server; checks slot capacity, cutoff and service area; repeat taps can't double-book), `get_slot_availability`, `get_orders`, `get_order`, `cancel_order`, `reschedule_order`, `set_reminder`, `claim_guest_orders`, `delete_my_account`.

Internal only: `_notify` (calls Edge Function `notify` through pg_net), `_call_function`, `due_reminders`, `mark_reminded`, `get_internal_secret`.

Cron job `pickup-reminders` runs every 5 minutes. Vault secrets: `project_url`, `webhook_secret`, `vapid_public_key`, `vapid_private_key`.

The full migration history is in Supabase → Database → Migrations.

### Redeploy after code changes
```bash
npx vercel deploy --prod
```

### Run locally
```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint
```
`.env.local` holds only public values: Supabase URL and publishable key, Google Maps key, VAPID public key.

### Deploy (Vercel)
Import the project, set the 4 `NEXT_PUBLIC_*` environment variables from `.env.local`, deploy. Then set `site_url` in app_settings and add the Vercel URL to Supabase Redirect URLs.

### Troubleshooting
- **No order alert email**: check `alert_email` and the Edge Function secret `RESEND_API_KEY`. Supabase → Edge Functions → notify → Logs shows each send. Resend → Logs shows delivery.
- **Login code not arriving**: built-in Supabase email is rate-limited until custom SMTP (Resend) is set up. Check spam.
- **"Full" everywhere**: raise `capacity` in time_slots.
- **Reminder didn't arrive**: the customer must allow notifications. iPhone needs Add to Home Screen. The pickup must be at least ~1 hour away when they turn it on.
