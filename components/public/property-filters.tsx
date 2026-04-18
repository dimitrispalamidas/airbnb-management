"use client";

import * as React from "react";
import { useRouter, usePathname } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  cities: string[];
};

const GUESTS = [1, 2, 4, 6, 8] as const;
const BEDROOMS = [1, 2, 3, 4] as const;

export function PropertyFilters({ cities }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations("properties");

  const currentCity = searchParams.get("city") ?? "";
  const currentGuests = Number(searchParams.get("guests") ?? "0");
  const currentBedrooms = Number(searchParams.get("bedrooms") ?? "0");
  const hasFilters = currentCity || currentGuests || currentBedrooms;

  const setParam = React.useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value && value.length > 0) params.set(key, value);
      else params.delete(key);
      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
      <FilterGroup label={t("filters.city")}>
        <FilterChip
          active={!currentCity}
          onClick={() => setParam("city", null)}
        >
          {t("filters.all")}
        </FilterChip>
        {cities.map((city) => (
          <FilterChip
            key={city}
            active={currentCity === city}
            onClick={() => setParam("city", city)}
          >
            {city}
          </FilterChip>
        ))}
      </FilterGroup>

      <FilterGroup label={t("filters.guests")}>
        <FilterChip
          active={!currentGuests}
          onClick={() => setParam("guests", null)}
        >
          {t("filters.all")}
        </FilterChip>
        {GUESTS.map((g) => (
          <FilterChip
            key={g}
            active={currentGuests === g}
            onClick={() => setParam("guests", String(g))}
          >
            {g}+
          </FilterChip>
        ))}
      </FilterGroup>

      <FilterGroup label={t("filters.bedrooms")}>
        <FilterChip
          active={!currentBedrooms}
          onClick={() => setParam("bedrooms", null)}
        >
          {t("filters.all")}
        </FilterChip>
        {BEDROOMS.map((b) => (
          <FilterChip
            key={b}
            active={currentBedrooms === b}
            onClick={() => setParam("bedrooms", String(b))}
          >
            {b}+
          </FilterChip>
        ))}
      </FilterGroup>

      {hasFilters ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() => {
            router.replace(pathname, { scroll: false });
          }}
        >
          {t("resetFilters")}
        </Button>
      ) : null}
    </div>
  );
}

function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="kicker mb-3">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
        active
          ? "border-[var(--color-foreground)] bg-[var(--color-foreground)] text-[var(--color-background)]"
          : "border-[var(--color-border)] bg-transparent text-[var(--color-foreground)] hover:bg-[var(--color-muted)]",
      )}
    >
      {children}
    </button>
  );
}
