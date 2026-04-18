"use client";

import * as React from "react";
import { ArrowRight, TrendingUp } from "lucide-react";

type Region =
  | "kalamata"
  | "stoupa"
  | "kardamyli"
  | "koroni"
  | "pylos"
  | "finikounta"
  | "other";

type PropertyType = "studio" | "apartment" | "maisonette" | "villa";
type Quality = "basic" | "premium" | "luxury";

type Labels = {
  title: string;
  subtitle: string;
  regionLabel: string;
  sqmLabel: string;
  typeLabel: string;
  qualityLabel: string;
  estimatedAnnual: string;
  estimatedOccupancy: string;
  estimatedAdr: string;
  disclaimer: string;
  cta: string;
  regions: Record<Region, string>;
  types: Record<PropertyType, string>;
  qualities: Record<Quality, string>;
};

// Indicative Messinia 2025 market data — defensible ballpark figures
// ADR base = base nightly rate for a "median" 60m² 2BR apartment, Premium quality
const REGION_DATA: Record<
  Region,
  { adrBase: number; occupancy: number }
> = {
  kalamata: { adrBase: 95, occupancy: 0.7 },
  stoupa: { adrBase: 130, occupancy: 0.62 },
  kardamyli: { adrBase: 145, occupancy: 0.6 },
  koroni: { adrBase: 115, occupancy: 0.65 },
  pylos: { adrBase: 125, occupancy: 0.68 },
  finikounta: { adrBase: 110, occupancy: 0.6 },
  other: { adrBase: 95, occupancy: 0.55 },
};

const TYPE_MULTIPLIER: Record<PropertyType, number> = {
  studio: 0.7,
  apartment: 1.0,
  maisonette: 1.35,
  villa: 1.85,
};

const QUALITY_MULTIPLIER: Record<Quality, { adr: number; occupancy: number }> = {
  basic: { adr: 0.75, occupancy: 0.85 },
  premium: { adr: 1.0, occupancy: 1.0 },
  luxury: { adr: 1.4, occupancy: 1.05 },
};

function computeEstimate(input: {
  region: Region;
  sqm: number;
  type: PropertyType;
  quality: Quality;
}) {
  const { adrBase, occupancy } = REGION_DATA[input.region];
  const typeMult = TYPE_MULTIPLIER[input.type];
  const qual = QUALITY_MULTIPLIER[input.quality];

  // sqm adjustment: every 10m² above/below 60 = ±6% on ADR (capped)
  const sqmDelta = Math.max(-0.35, Math.min(0.7, (input.sqm - 60) * 0.006));

  const adr = Math.round(adrBase * typeMult * qual.adr * (1 + sqmDelta));
  const occ = Math.min(0.92, occupancy * qual.occupancy);
  const annual = Math.round((adr * occ * 365) / 100) * 100;

  return {
    adr,
    occupancy: Math.round(occ * 100),
    annual,
  };
}

function formatEur(n: number) {
  return new Intl.NumberFormat("el-GR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
}

export function RevenueCalculator({
  labels,
  ctaHref,
}: {
  labels: Labels;
  ctaHref: string;
}) {
  const [region, setRegion] = React.useState<Region>("kalamata");
  const [sqm, setSqm] = React.useState(70);
  const [type, setType] = React.useState<PropertyType>("apartment");
  const [quality, setQuality] = React.useState<Quality>("premium");

  const result = React.useMemo(
    () => computeEstimate({ region, sqm, type, quality }),
    [region, sqm, type, quality],
  );

  const TYPES: PropertyType[] = ["studio", "apartment", "maisonette", "villa"];
  const QUALITIES: Quality[] = ["basic", "premium", "luxury"];
  const REGIONS: Region[] = [
    "kalamata",
    "stoupa",
    "kardamyli",
    "koroni",
    "pylos",
    "finikounta",
    "other",
  ];

  return (
    <div className="card-float relative overflow-hidden p-6 md:p-7">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className="kicker mb-2">{labels.title}</p>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            {labels.subtitle}
          </p>
        </div>
        <span className="icon-chip flex-shrink-0">
          <TrendingUp className="h-5 w-5" />
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--color-foreground)]/80">
            {labels.regionLabel}
          </label>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value as Region)}
            className="ring-focus w-full appearance-none rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2.5 text-sm font-medium"
          >
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {labels.regions[r]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--color-foreground)]/80">
            {labels.typeLabel}
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as PropertyType)}
            className="ring-focus w-full appearance-none rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2.5 text-sm font-medium"
          >
            {TYPES.map((tp) => (
              <option key={tp} value={tp}>
                {labels.types[tp]}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-medium text-[var(--color-foreground)]/80">
              {labels.sqmLabel}
            </label>
            <span className="text-sm font-semibold tabular-nums">
              {sqm} m²
            </span>
          </div>
          <input
            type="range"
            min={25}
            max={250}
            step={5}
            value={sqm}
            onChange={(e) => setSqm(Number(e.target.value))}
            className="w-full accent-[var(--color-accent)]"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-[var(--color-foreground)]/80">
            {labels.qualityLabel}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {QUALITIES.map((q) => {
              const active = quality === q;
              return (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuality(q)}
                  aria-pressed={active}
                  className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                    active
                      ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent-deep)]"
                      : "border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-foreground)]/70 hover:border-[var(--color-foreground)]/30"
                  }`}
                >
                  {labels.qualities[q]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Result panel */}
      <div className="mt-5 rounded-2xl bg-[var(--color-foreground)] p-5 text-[var(--color-background)]">
        <p className="text-[10px] uppercase tracking-[0.18em] text-white/60">
          {labels.estimatedAnnual}
        </p>
        <p className="mt-1 text-4xl font-semibold tabular-nums">
          {formatEur(result.annual)}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-white/60">
              {labels.estimatedAdr}
            </p>
            <p className="mt-1 text-lg font-semibold tabular-nums">
              {formatEur(result.adr)}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-white/60">
              {labels.estimatedOccupancy}
            </p>
            <p className="mt-1 text-lg font-semibold tabular-nums">
              {result.occupancy}%
            </p>
          </div>
        </div>
      </div>

      <a
        href={ctaHref}
        className="ring-focus mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--color-accent)] px-5 py-3 text-sm font-medium text-[var(--color-accent-foreground)] hover:opacity-90"
      >
        {labels.cta}
        <ArrowRight className="h-4 w-4" />
      </a>

      <p className="mt-3 text-[11px] text-[var(--color-muted-foreground)]">
        {labels.disclaimer}
      </p>
    </div>
  );
}
