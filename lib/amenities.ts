export const AMENITY_KEYS = [
  "wifi",
  "ac",
  "heating",
  "kitchen",
  "washer",
  "tv",
  "workspace",
  "parking",
  "elevator",
  "balcony",
  "seaview",
  "pool",
  "petsAllowed",
  "smokeAlarm",
  "firstAid",
] as const;

export type AmenityKey = (typeof AMENITY_KEYS)[number];

export const AMENITY_LABELS_EN: Record<AmenityKey, string> = {
  wifi: "Wi-Fi",
  ac: "Air conditioning",
  heating: "Heating",
  kitchen: "Kitchen",
  washer: "Washer",
  tv: "TV",
  workspace: "Workspace",
  parking: "Parking",
  elevator: "Elevator",
  balcony: "Balcony",
  seaview: "Sea view",
  pool: "Pool",
  petsAllowed: "Pets allowed",
  smokeAlarm: "Smoke alarm",
  firstAid: "First aid kit",
};

/** Ετικέτες για το admin panel (ελληνικά). */
export const AMENITY_LABELS_EL: Record<AmenityKey, string> = {
  wifi: "Wi‑Fi",
  ac: "Κλιματισμός",
  heating: "Θέρμανση",
  kitchen: "Κουζίνα",
  washer: "Πλυντήριο",
  tv: "Τηλεόραση",
  workspace: "Χώρος εργασίας",
  parking: "Θέση στάθμευσης",
  elevator: "Ασανσέρ",
  balcony: "Μπαλκόνι",
  seaview: "Θέα στη θάλασσα",
  pool: "Πισίνα",
  petsAllowed: "Κατοικίδια επιτρέπονται",
  smokeAlarm: "Ανιχνευτής καπνού",
  firstAid: "Κουτί πρώτων βοηθειών",
};
