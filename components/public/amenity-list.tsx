import { useTranslations } from "next-intl";
import {
  Wifi,
  Waves,
  ParkingCircle,
  Wind,
  ChefHat,
  WashingMachine,
  Tv,
  Briefcase,
  Sun,
  Building2,
  Flame,
  ArrowUpDown,
  Dog,
  AlarmSmoke,
  HeartPulse,
  type LucideIcon,
  Check,
} from "lucide-react";

const AMENITY_ICONS: Record<string, LucideIcon> = {
  wifi: Wifi,
  pool: Waves,
  parking: ParkingCircle,
  ac: Wind,
  kitchen: ChefHat,
  washer: WashingMachine,
  tv: Tv,
  workspace: Briefcase,
  seaview: Sun,
  balcony: Building2,
  heating: Flame,
  elevator: ArrowUpDown,
  petsAllowed: Dog,
  smokeAlarm: AlarmSmoke,
  firstAid: HeartPulse,
};

export function AmenityList({ amenities }: { amenities: string[] }) {
  const t = useTranslations("properties.amenityKeys");
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {amenities.map((key) => {
        const Icon = AMENITY_ICONS[key] ?? Check;
        let label: string;
        try {
          label = t(key as never);
        } catch {
          label = key;
        }
        return (
          <li
            key={key}
            className="flex items-center gap-3 text-sm text-[var(--color-foreground)]"
          >
            <Icon className="h-5 w-5 shrink-0 text-[var(--color-primary)]" strokeWidth={1.5} />
            {label}
          </li>
        );
      })}
    </ul>
  );
}
