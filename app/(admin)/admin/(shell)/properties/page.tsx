import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Plus, Sparkles } from "lucide-react";

import { requireRole } from "@/lib/auth";
import { listAdminProperties } from "@/lib/queries/admin-properties";
import { publicImageUrl } from "@/lib/storage";
import { formatCurrencyEUR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";

export const metadata: Metadata = { title: "Properties" };
export const dynamic = "force-dynamic";

export default async function PropertiesPage() {
  await requireRole("staff");
  const properties = await listAdminProperties();

  return (
    <div>
      <PageHeader
        kicker="Inventory"
        title="Properties"
        description="Manage all listings, images, pricing, amenities and OTA feeds."
        actions={
          <Button asChild size="sm">
            <Link href="/admin/properties/new">
              <Plus className="h-4 w-4" />
              New property
            </Link>
          </Button>
        }
      />

      {properties.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] px-6 py-16 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-[var(--color-admin-muted-foreground)]" />
          <h2 className="mt-4 font-serif text-2xl tracking-tight">
            No properties yet
          </h2>
          <p className="mt-2 text-sm text-[var(--color-admin-muted-foreground)]">
            Add your first listing to get started.
          </p>
          <div className="mt-5">
            <Button asChild size="sm">
              <Link href="/admin/properties/new">Create property</Link>
            </Button>
          </div>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {properties.map((p) => {
            const cover = p.cover ? publicImageUrl(p.cover.storage_path) : null;
            const name = p.name?.en ?? p.name?.el ?? p.slug;
            return (
              <li key={p.id}>
                <Link
                  href={`/admin/properties/${p.id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] transition-colors hover:border-[var(--color-admin-accent)]/40"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[var(--color-admin-muted)]">
                    {cover ? (
                      <Image
                        src={cover}
                        alt={name}
                        fill
                        sizes="(min-width:1280px) 28vw, (min-width:768px) 45vw, 100vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs uppercase tracking-wider text-[var(--color-admin-muted-foreground)]">
                        no image
                      </div>
                    )}
                    <span className="absolute left-3 top-3">
                      <StatusBadge status={p.status} />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                    <div>
                      <h3 className="line-clamp-1 font-medium">{name}</h3>
                      <p className="text-xs text-[var(--color-admin-muted-foreground)]">
                        {[p.area, p.city].filter(Boolean).join(" · ") || "—"}
                      </p>
                    </div>
                    <div className="flex items-end justify-between text-xs text-[var(--color-admin-muted-foreground)]">
                      <span>
                        {p.bedrooms} bd · {p.bathrooms} ba · {p.max_guests} g
                      </span>
                      <span className="text-sm text-[var(--color-admin-foreground)]">
                        {formatCurrencyEUR(Number(p.base_price_eur), "en-GB")}/night
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
