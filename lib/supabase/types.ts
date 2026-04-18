export type Locale = "el" | "en";

export type LocalizedText = { el: string; en: string };

export type PropertyStatus = "draft" | "active" | "paused";
export type AvailabilitySource =
  | "airbnb"
  | "booking"
  | "direct"
  | "manual"
  | "cleaning";
export type ICalSource = "airbnb" | "booking" | "other";
export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type PaymentProvider = "viva" | "external";
export type UserRole = "admin" | "staff" | "cleaner";
export type InquiryStatus = "new" | "in_progress" | "handled" | "spam";
export type CleaningStatus = "scheduled" | "in_progress" | "done" | "skipped";

export type Profile = {
  id: string;
  full_name: string | null;
  role: UserRole;
  avatar_url: string | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
};

export type Property = {
  id: string;
  slug: string;
  name: LocalizedText;
  short_description: LocalizedText;
  description: LocalizedText;
  city: string;
  area: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  bedrooms: number;
  bathrooms: number;
  beds: number;
  max_guests: number;
  size_sqm: number | null;
  base_price_eur: number;
  cleaning_fee_eur: number;
  min_nights: number;
  status: PropertyStatus;
  airbnb_listing_url: string | null;
  booking_listing_url: string | null;
  cover_image_path: string | null;
  created_at: string;
  updated_at: string;
};

export type PropertyImage = {
  id: string;
  property_id: string;
  storage_path: string;
  alt: LocalizedText;
  sort_order: number;
  is_cover: boolean;
  created_at: string;
};

export type PropertyAmenity = {
  id: string;
  property_id: string;
  amenity_key: string;
};

export type PricingRule = {
  id: string;
  property_id: string;
  start_date: string;
  end_date: string;
  nightly_price_eur: number;
  min_nights: number | null;
};

export type ICalFeed = {
  id: string;
  property_id: string;
  source: ICalSource;
  feed_url: string;
  last_synced_at: string | null;
  last_status: string | null;
  active: boolean;
  created_at: string;
};

export type AvailabilityBlock = {
  id: string;
  property_id: string;
  source: AvailabilitySource;
  start_date: string;
  end_date: string;
  external_uid: string | null;
  summary: string | null;
  created_at: string;
};

export type Booking = {
  id: string;
  property_id: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string | null;
  check_in: string;
  check_out: string;
  guests_count: number;
  nights: number;
  nightly_avg_eur: number;
  cleaning_fee_eur: number;
  total_eur: number;
  deposit_eur: number;
  status: BookingStatus;
  payment_provider: PaymentProvider;
  viva_order_code: string | null;
  notes: string | null;
  locale: Locale;
  created_at: string;
  updated_at: string;
};

export type Payment = {
  id: string;
  booking_id: string;
  amount_eur: number;
  currency: string;
  status: string;
  viva_transaction_id: string | null;
  raw_webhook: unknown;
  created_at: string;
};

export type Inquiry = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  property_id: string | null;
  status: InquiryStatus;
  locale: Locale;
  created_at: string;
};

export type CleaningTask = {
  id: string;
  property_id: string;
  booking_id: string | null;
  scheduled_date: string;
  assigned_to: string | null;
  status: CleaningStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type AuditLog = {
  id: string;
  actor_id: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  diff: unknown;
  ip: string | null;
  ua: string | null;
  created_at: string;
};
