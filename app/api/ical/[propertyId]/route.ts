import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { buildICalFeed, type ExportableBlock } from "@/lib/ical";
import type { LocalizedText } from "@/lib/supabase/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ propertyId: string }> },
) {
  const { propertyId } = await params;
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      propertyId,
    )
  ) {
    return new NextResponse("Invalid property id", { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const { data: property } = await admin
    .from("properties")
    .select("id, name")
    .eq("id", propertyId)
    .maybeSingle();

  if (!property) {
    return new NextResponse("Property not found", { status: 404 });
  }

  const { data: bookings } = await admin
    .from("bookings")
    .select("id, check_in, check_out, guest_name, status")
    .eq("property_id", propertyId)
    .in("status", ["pending", "confirmed", "completed"]);

  const { data: blocks } = await admin
    .from("availability_blocks")
    .select("id, start_date, end_date, source, external_uid, summary")
    .eq("property_id", propertyId)
    .neq("source", "cleaning");

  const exportBlocks: ExportableBlock[] = [
    ...((bookings ?? []).map((b) => ({
      uid: `booking-${b.id}@aegean-stays`,
      start_date: b.check_in as string,
      end_date: b.check_out as string,
      summary: `Reserved — ${b.guest_name as string}`,
    })) as ExportableBlock[]),
    ...((blocks ?? []).map((b) => ({
      uid: `block-${(b.external_uid as string | null) || b.id}@aegean-stays`,
      start_date: b.start_date as string,
      end_date: b.end_date as string,
      summary: (b.summary as string | null) || "Reserved",
    })) as ExportableBlock[]),
  ];

  const name = property.name as LocalizedText;
  const calendar = buildICalFeed({
    propertyName: name?.en || name?.el || "Property",
    blocks: exportBlocks,
  });

  return new NextResponse(calendar, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Cache-Control":
        "public, s-maxage=900, stale-while-revalidate=300",
      "Content-Disposition": `inline; filename=\"property-${propertyId}.ics\"`,
    },
  });
}
