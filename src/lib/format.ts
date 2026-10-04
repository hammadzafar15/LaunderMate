const TZ = "Asia/Karachi";

export const rs = (n: number) => "Rs. " + Math.round(n).toLocaleString("en-US");

export const orderNo = (n: number) => "#LD-" + n;

export const pcs = (n: number) => (n === 1 ? "1 pc" : `${n} pcs`);
export const itemsLabel = (n: number) => (n === 1 ? "1 item" : `${n} items`);

/** Today's date (yyyy-mm-dd) in Pakistan time. */
export function todayKey(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

export function addDays(key: string, days: number): string {
  const d = new Date(key + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function keyDate(key: string) {
  return new Date(key + "T12:00:00Z");
}

/** "Sat", "Sun"… for a yyyy-mm-dd key. */
export const weekday = (key: string) => keyDate(key).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" });
export const dayNum = (key: string) => String(keyDate(key).getUTCDate());
export const monthShort = (key: string) => keyDate(key).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });

/** "Sat 3 Oct" */
export const shortDate = (key: string) => `${weekday(key)} ${dayNum(key)} ${monthShort(key)}`;
/** "3 Oct" */
export const dayMonth = (key: string) => `${dayNum(key)} ${monthShort(key)}`;

/** "today" / "tomorrow" / "on Sat" */
export function relativeDay(key: string): { word: string; isNear: boolean } {
  const t = todayKey();
  if (key === t) return { word: "today", isNear: true };
  if (key === addDays(t, 1)) return { word: "tomorrow", isNear: true };
  return { word: "on " + weekday(key), isNear: false };
}

/** Pakistan-time date key for a timestamp. */
export function tsKey(ts: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ts));
}

/** "10:42 am" */
export function clock(ts: string): string {
  return new Date(ts)
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: TZ })
    .replace("AM", "am")
    .replace("PM", "pm");
}

/** "today, 10:42 am" / "21 Sep, 10:42 am" */
export function whenLabel(ts: string): string {
  const k = tsKey(ts);
  const t = todayKey();
  const day = k === t ? "today" : k === addDays(t, -1) ? "yesterday" : dayMonth(k);
  return `${day}, ${clock(ts)}`;
}

/** "today" / "21 Sep" */
export function dayLabel(ts: string): string {
  const k = tsKey(ts);
  const t = todayKey();
  return k === t ? "today" : k === addDays(t, -1) ? "yesterday" : dayMonth(k);
}

/** +923001234567 -> "+92 300 1234567" */
export function prettyPhone(p: string | null | undefined): string {
  if (!p) return "";
  const d = p.replace(/\D/g, "");
  const local = d.startsWith("92") ? d.slice(2) : d.startsWith("0") ? d.slice(1) : d;
  return `+92 ${local.slice(0, 3)} ${local.slice(3)}`.trim();
}

/** Local part ("300 1234567") for the +92 input. */
export function localPhone(p: string | null | undefined): string {
  if (!p) return "";
  const d = p.replace(/\D/g, "");
  const local = d.startsWith("92") ? d.slice(2) : d.startsWith("0") ? d.slice(1) : d;
  return local.length > 3 ? `${local.slice(0, 3)} ${local.slice(3)}` : local;
}

/** Formats typed digits as "300 1234567" (max 10 digits). */
export function typePhone(v: string): string {
  let d = v.replace(/\D/g, "");
  if (d.startsWith("92") && d.length > 10) d = d.slice(2);
  if (d.startsWith("0")) d = d.slice(1);
  d = d.slice(0, 10);
  return d.length > 3 ? `${d.slice(0, 3)} ${d.slice(3)}` : d;
}

export const phoneValid = (v: string) => /^3\d{9}$/.test(v.replace(/\D/g, ""));
export const emailValid = (v: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim());

/** WhatsApp deep link. */
export function waLink(number: string, text?: string): string {
  const n = number.replace(/\D/g, "");
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export const telLink = (number: string) => "tel:" + number.replace(/[^\d+]/g, "");

export const labelName = (l: string | null | undefined) =>
  l === "work" ? "Work" : l === "other" ? "Other" : "Home";
