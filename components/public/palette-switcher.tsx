"use client";

import * as React from "react";
import { Palette, X } from "lucide-react";

type PaletteId = "coral" | "emerald" | "violet";

const PALETTES: Array<{
  id: PaletteId;
  label: string;
  swatch: string;
}> = [
  { id: "coral", label: "Coral", swatch: "#f1365d" },
  { id: "emerald", label: "Emerald", swatch: "#10b981" },
  { id: "violet", label: "Violet", swatch: "#7c5cff" },
];

const STORAGE_KEY = "ms.palette";

function applyPaletteClass(id: PaletteId) {
  if (typeof document === "undefined") return;
  const cls = ["palette-coral", "palette-emerald", "palette-violet"];
  document.documentElement.classList.remove(...cls);
  document.documentElement.classList.add(`palette-${id}`);
}

function readPalette(): PaletteId {
  if (typeof window === "undefined") return "coral";
  return (localStorage.getItem(STORAGE_KEY) as PaletteId | null) ?? "coral";
}

function subscribe(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  window.addEventListener("ms:palette-change", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("ms:palette-change", cb);
  };
}

export function PaletteSwitcher() {
  const [open, setOpen] = React.useState(false);
  const current = React.useSyncExternalStore<PaletteId>(
    subscribe,
    readPalette,
    () => "coral",
  );

  React.useEffect(() => {
    applyPaletteClass(current);
  }, [current]);

  const select = (id: PaletteId) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEY, id);
    window.dispatchEvent(new Event("ms:palette-change"));
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-3">
      {open ? (
        <div className="card-float flex flex-col gap-1 p-2 text-sm">
          <div className="flex items-center justify-between px-2 pb-1">
            <span className="text-xs font-medium uppercase tracking-wider text-[var(--color-muted-foreground)]">
              Palette preview
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md p-1 text-[var(--color-muted-foreground)] hover:bg-[var(--color-muted)]"
              aria-label="Close palette switcher"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          {PALETTES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => select(p.id)}
              className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[var(--color-muted)] ${
                current === p.id ? "bg-[var(--color-muted)] font-medium" : ""
              }`}
            >
              <span
                className="h-5 w-5 rounded-full ring-2 ring-white"
                style={{ background: p.swatch, boxShadow: "0 0 0 1px rgba(0,0,0,0.08)" }}
              />
              <span className="flex-1">{p.label}</span>
              {current === p.id ? (
                <span className="text-[10px] uppercase tracking-wider text-[var(--color-accent-deep)]">
                  active
                </span>
              ) : null}
            </button>
          ))}
          <p className="px-2 pt-1 text-[10px] text-[var(--color-muted-foreground)]">
            Dev preview · choice persists locally
          </p>
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-foreground)] text-white shadow-lg transition-transform hover:scale-105"
        aria-label="Toggle palette preview"
        title="Palette preview (dev)"
      >
        <Palette className="h-5 w-5" />
      </button>
    </div>
  );
}
