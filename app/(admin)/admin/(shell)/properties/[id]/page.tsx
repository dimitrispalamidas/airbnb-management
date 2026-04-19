import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import * as Tabs from "@radix-ui/react-tabs";
import { ArrowUpRight } from "lucide-react";

import { requireRole } from "@/lib/auth";
import { getAdminPropertyById } from "@/lib/queries/admin-properties";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { PropertyForm } from "@/components/admin/property-form";
import { ImageManager } from "@/components/admin/image-manager";
import { AmenityPicker } from "@/components/admin/amenity-picker";
import { PricingRulesEditor } from "@/components/admin/pricing-rules";
import { ICalFeedsEditor } from "@/components/admin/ical-feeds";
import { DeletePropertyButton } from "@/components/admin/delete-property-button";
import type { AmenityKey } from "@/lib/amenities";
import { AD } from "@/lib/admin/strings";

export const metadata: Metadata = { title: AD.meta.propertyEdit };
export const dynamic = "force-dynamic";

const TAB_TRIGGER =
  "inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-[var(--color-admin-muted-foreground)] border-b-2 border-transparent data-[state=active]:border-[var(--color-admin-accent)] data-[state=active]:text-[var(--color-admin-foreground)] hover:text-[var(--color-admin-foreground)] outline-none ring-focus";

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRole("staff");
  const { id } = await params;
  const property = await getAdminPropertyById(id);
  if (!property) notFound();

  const name = property.name?.en ?? property.name?.el ?? property.slug;
  const amenities = property.amenities.map((a) => a.amenity_key as AmenityKey);

  const canDelete = user.profile.role === "admin";

  return (
    <div className="space-y-6">
      <PageHeader
        crumbs={[
          { label: AD.crumbs.properties, href: "/admin/properties" },
          { label: name },
        ]}
        title={name}
        description={`/${property.slug}`}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={property.status} />
            {property.status === "active" ? (
              <Button asChild variant="outline" size="sm">
                <Link href={`/en/properties/${property.slug}`} target="_blank">
                  <ArrowUpRight className="h-4 w-4" />
                  {AD.propertyDetail.viewPublic}
                </Link>
              </Button>
            ) : null}
            {canDelete ? (
              <DeletePropertyButton propertyId={property.id} name={name} />
            ) : null}
          </div>
        }
      />

      <Tabs.Root defaultValue="details">
        <Tabs.List className="flex flex-wrap gap-1 border-b border-[var(--color-admin-border)]">
          <Tabs.Trigger value="details" className={TAB_TRIGGER}>
            {AD.tabs.details}
          </Tabs.Trigger>
          <Tabs.Trigger value="images" className={TAB_TRIGGER}>
            {AD.tabs.images} ({property.images.length})
          </Tabs.Trigger>
          <Tabs.Trigger value="amenities" className={TAB_TRIGGER}>
            {AD.tabs.amenities} ({amenities.length})
          </Tabs.Trigger>
          <Tabs.Trigger value="pricing" className={TAB_TRIGGER}>
            {AD.tabs.pricing} ({property.pricing_rules.length})
          </Tabs.Trigger>
          <Tabs.Trigger value="ical" className={TAB_TRIGGER}>
            {AD.tabs.ical} ({property.ical_feeds.length})
          </Tabs.Trigger>
        </Tabs.List>

        <div className="pt-6">
          <Tabs.Content value="details" className="outline-none">
            <PropertyForm mode="edit" property={property} />
          </Tabs.Content>

          <Tabs.Content value="images" className="outline-none">
            <ImageManager
              propertyId={property.id}
              images={property.images}
            />
          </Tabs.Content>

          <Tabs.Content value="amenities" className="outline-none">
            <AmenityPicker
              propertyId={property.id}
              selected={amenities}
            />
          </Tabs.Content>

          <Tabs.Content value="pricing" className="outline-none">
            <PricingRulesEditor
              propertyId={property.id}
              rules={property.pricing_rules}
            />
          </Tabs.Content>

          <Tabs.Content value="ical" className="outline-none">
            <ICalFeedsEditor
              propertyId={property.id}
              feeds={property.ical_feeds}
            />
          </Tabs.Content>
        </div>
      </Tabs.Root>
    </div>
  );
}
