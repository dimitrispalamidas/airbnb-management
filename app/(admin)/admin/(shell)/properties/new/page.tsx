import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { PageHeader } from "@/components/admin/page-header";
import { PropertyForm } from "@/components/admin/property-form";
import { AD } from "@/lib/admin/strings";

export const metadata: Metadata = { title: AD.meta.propertyNew };

export default async function NewPropertyPage() {
  await requireRole("staff");
  return (
    <div className="space-y-6">
      <PageHeader
        crumbs={[
          { label: AD.crumbs.properties, href: "/admin/properties" },
          { label: AD.crumbs.new },
        ]}
        title={AD.meta.propertyNew}
        description={AD.properties.newPageDescription}
      />
      <PropertyForm mode="create" />
    </div>
  );
}
