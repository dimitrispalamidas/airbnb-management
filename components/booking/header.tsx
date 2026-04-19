import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "@/components/public/locale-switcher";
import { publicEnv } from "@/lib/env";

export async function BookingHeader() {
  return (
    <header className="sticky top-0 z-50 glass border-b border-[var(--color-border)]">
      <div className="container-prose flex h-16 items-center justify-between gap-6 md:h-20">
        <Link
          href="/"
          className="font-serif text-xl tracking-tight text-[var(--color-foreground)] hover:opacity-80"
        >
          {publicEnv.NEXT_PUBLIC_SITE_NAME}
        </Link>

        <div className="flex items-center gap-3">
          <LocaleSwitcher className="inline-flex" />
        </div>
      </div>
    </header>
  );
}
