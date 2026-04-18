"use client";

import * as React from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { Plus } from "lucide-react";

type FaqItem = { q: string; a: string };

export function FaqSection({
  kicker,
  title,
  items,
}: {
  kicker: string;
  title: string;
  items: ReadonlyArray<FaqItem>;
}) {
  return (
    <section className="section">
      <div className="container-prose grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <p className="kicker mb-4">{kicker}</p>
          <h2 className="display-2 text-balance">{title}</h2>
        </div>

        <div className="lg:col-span-8">
          <Accordion.Root
            type="single"
            collapsible
            defaultValue="item-0"
            className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]"
          >
            {items.map((item, idx) => (
              <Accordion.Item key={idx} value={`item-${idx}`}>
                <Accordion.Header>
                  <Accordion.Trigger className="group ring-focus flex w-full items-center justify-between gap-6 py-5 text-left text-base font-semibold tracking-tight transition-colors hover:text-[var(--color-accent-deep)]">
                    <span>{item.q}</span>
                    <Plus className="h-5 w-5 flex-shrink-0 text-[var(--color-muted-foreground)] transition-transform group-data-[state=open]:rotate-45" />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="overflow-hidden text-sm leading-relaxed text-[var(--color-muted-foreground)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0">
                  <div className="pb-5 pr-12">{item.a}</div>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </div>
      </div>
    </section>
  );
}
