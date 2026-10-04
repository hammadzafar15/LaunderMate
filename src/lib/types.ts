export type OrderStatus = "awaiting_confirmation" | "confirmed" | "picked_up" | "delivered" | "cancelled";
export type AddressLabel = "home" | "work" | "other";
export type ItemCategory = "clothes" | "shoes" | "home";

export interface Settings {
  shop_name: string;
  whatsapp_number: string;
  call_number: string;
  opening_hours: string;
  shop_address: string;
  booking_days_ahead: number;
  same_day_cutoff_minutes: number;
  turnaround_days: number;
  return_window: string;
  delivery_fee: number;
  google_login_enabled: boolean;
  terms_pickup: string;
  terms_damage: string;
  terms_payment: string;
  privacy_retention_account: string;
  privacy_retention_guest: string;
  privacy_email: string;
  privacy_reply_time: string;
  privacy_updated: string;
}

export interface Service {
  id: string;
  name: string;
  short_desc: string;
  long_desc: string;
  colour: string;
  sort: number;
  active: boolean;
}

export interface Item {
  id: string;
  name: string;
  note: string | null;
  category: ItemCategory;
  sort: number;
  active: boolean;
}

export interface Price {
  item_id: string;
  service_id: string;
  price: number;
}

export interface Area {
  id: number;
  name: string;
  lat: number;
  lng: number;
  radius_km: number;
  active: boolean;
}

export interface SlotAvailability {
  day: string; // yyyy-mm-dd
  slot_id: number;
  label: string;
  start_time: string;
  end_time: string;
  is_full: boolean;
  is_past: boolean;
}

export interface OrderItem {
  service_id: string | null;
  service_name: string;
  item_id: string | null;
  item_name: string;
  unit_price: number;
  qty: number;
  line_total: number;
}

export interface Order {
  id: string;
  number: number;
  user_id: string | null;
  guest_token: string;
  customer_name: string | null;
  phone: string | null;
  email: string | null;
  address_label: AddressLabel | null;
  address_line: string | null;
  address_area: string | null;
  lat: number | null;
  lng: number | null;
  pickup_date: string;
  slot_id: number | null;
  slot_label: string;
  slot_start: string;
  slot_end: string;
  return_date: string | null;
  instructions: string | null;
  status: OrderStatus;
  cancel_reason: string | null;
  item_count: number;
  est_total: number;
  delivery_fee: number;
  final_total: number | null;
  reminder_on: boolean;
  created_at: string;
  confirmed_at: string | null;
  picked_up_at: string | null;
  delivered_at: string | null;
  cancelled_at: string | null;
  items: OrderItem[];
  can_change: boolean;
  has_push: boolean;
}

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
}

export interface Address {
  id: string;
  user_id: string;
  label: AddressLabel;
  line: string;
  area: string | null;
  lat: number | null;
  lng: number | null;
  is_default: boolean;
  created_at: string;
}

/** A picked location coming back from the map picker. */
export interface PickedLocation {
  lat: number;
  lng: number;
  street: string;
  area: string;
}
