import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getBeds24Messages, type Beds24Message } from "@/lib/beds24";

export type ConversationSummary = {
  beds24BookingId: number;
  guestName: string;
  propertyName: string;
  latestMessage: string;
  latestTime: string;
  unreadCount: number;
  localBookingId: string | null;
};

export type ConversationThread = {
  beds24BookingId: number;
  guestName: string;
  propertyName: string;
  localBookingId: string | null;
  messages: Beds24Message[];
};

/**
 * Fetches all messages from Beds24 (last 90 days) and groups them by booking,
 * enriching with local booking info where available.
 */
export async function listConversations(): Promise<ConversationSummary[]> {
  const messages = await getBeds24Messages({ maxAge: 90 });
  if (messages.length === 0) return [];

  // Collect unique Beds24 booking IDs
  const beds24BookingIds = [...new Set(messages.map((m) => m.bookingId))];

  // Fetch matching local bookings via beds24_book_id
  const supabase = await createSupabaseServerClient();
  const { data: localBookings } = await supabase
    .from("bookings")
    .select(
      "id, guest_name, beds24_book_id, property:properties(name)",
    )
    .in("beds24_book_id", beds24BookingIds.map(String));

  // Build lookup: beds24BookingId → local booking
  const localMap = new Map(
    (localBookings ?? []).map((b) => [Number(b.beds24_book_id), b]),
  );

  // Group messages by bookingId, sorted by latest message first
  const grouped = new Map<number, Beds24Message[]>();
  for (const msg of messages) {
    if (!grouped.has(msg.bookingId)) grouped.set(msg.bookingId, []);
    grouped.get(msg.bookingId)!.push(msg);
  }

  const conversations: ConversationSummary[] = [];
  for (const [beds24BookingId, msgs] of grouped.entries()) {
    const sorted = [...msgs].sort(
      (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime(),
    );
    const local = localMap.get(beds24BookingId);
    const unreadCount = msgs.filter(
      (m) => !m.read && m.source === "guest",
    ).length;

    const propertyNameRaw = local?.property;
    const propertyName = Array.isArray(propertyNameRaw)
      ? (propertyNameRaw[0]?.name?.en ?? propertyNameRaw[0]?.name?.el ?? "—")
      : ((propertyNameRaw as any)?.name?.en ?? (propertyNameRaw as any)?.name?.el ?? "—");

    conversations.push({
      beds24BookingId,
      guestName: local?.guest_name ?? `Επισκέπτης #${beds24BookingId}`,
      propertyName,
      latestMessage: sorted[0]?.message ?? "",
      latestTime: sorted[0]?.time ?? "",
      unreadCount,
      localBookingId: local?.id ?? null,
    });
  }

  // Sort by latest message descending
  return conversations.sort(
    (a, b) =>
      new Date(b.latestTime).getTime() - new Date(a.latestTime).getTime(),
  );
}

/**
 * Fetches all messages for a single Beds24 booking thread.
 */
export async function getConversationThread(
  beds24BookingId: number,
): Promise<ConversationThread> {
  const [messages, supabase] = await Promise.all([
    getBeds24Messages({ bookingId: beds24BookingId }),
    createSupabaseServerClient(),
  ]);

  const { data: local } = await supabase
    .from("bookings")
    .select("id, guest_name, property:properties(name)")
    .eq("beds24_book_id", String(beds24BookingId))
    .maybeSingle();

  const propertyNameRaw = local?.property;
  const propertyName = Array.isArray(propertyNameRaw)
    ? (propertyNameRaw[0]?.name?.en ?? propertyNameRaw[0]?.name?.el ?? "—")
    : ((propertyNameRaw as any)?.name?.en ?? (propertyNameRaw as any)?.name?.el ?? "—");

  return {
    beds24BookingId,
    guestName: local?.guest_name ?? `Επισκέπτης #${beds24BookingId}`,
    propertyName,
    localBookingId: local?.id ?? null,
    messages: messages.sort(
      (a, b) => new Date(a.time).getTime() - new Date(b.time).getTime(),
    ),
  };
}
