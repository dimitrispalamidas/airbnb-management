import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { PageHeader } from "@/components/admin/page-header";
import { PropertyForm } from "@/components/admin/property-form";

export const metadata: Metadata = { title: "New property" };

export default async function NewPropertyPage() {
  await requireRole("staff");
  return (
    <div className="space-y-6">
      <PageHeader
        crumbs={[
          { label: "Properties", href: "/admin/properties" },
          { label: "New" },
        ]}
        title="New property"
        description="Create a draft, then add images, amenities and pricing."
      />
      <PropertyForm mode="create" />
    </div>
  );
}
