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
  Bath,
  Zap,
  Coffee,
  Shirt,
  Droplets,
  UtensilsCrossed,
  Umbrella,
  Baby,
  Bike,
  Anchor,
  Sailboat,
  CalendarClock,
  KeyRound,
  Moon,
  Thermometer,
  Play,
  Check,
  type LucideIcon,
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
  heating: Thermometer,
  elevator: ArrowUpDown,
  petsAllowed: Dog,
  smokeAlarm: AlarmSmoke,
  firstAid: HeartPulse,
  bathtub: Bath,
  hairDryer: Zap,
  coffeeMaker: Coffee,
  iron: Shirt,
  dishwasher: Droplets,
  bbq: UtensilsCrossed,
  outdoor: Umbrella,
  crib: Baby,
  bicycle: Bike,
  beachAccess: Anchor,
  beachfront: Sailboat,
  longStays: CalendarClock,
  privateEntrance: KeyRound,
  roomDarkening: Moon,
  fireplace: Flame,
  netflix: Play,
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
