"use client";

import * as React from "react";
import Link from "next/link";
import { Phone, ArrowRight } from "lucide-react";

export function MobileCtaBar({ href, label }: { href: string; label: string }) {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    let ticking = false;

    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(() => {
          setVisible(window.scrollY > 400);
          ticking = false;
        });
        ticking = true;
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      aria-hidden={!visible}
      className={[
        "fixed bottom-0 left-0 right-0 z-50 md:hidden",
        "transition-transform duration-300",
        visible ? "translate-y-0" : "translate-y-full",
      ].join(" ")}
    >
      <div className="flex gap-2 border-t border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3 shadow-2xl">
        <a
          href="tel:+302721000000"
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-foreground)]"
          aria-label="Call us"
        >
          <Phone className="h-4 w-4" />
        </a>
        <Link
          href={href}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--color-accent)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          {label}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
