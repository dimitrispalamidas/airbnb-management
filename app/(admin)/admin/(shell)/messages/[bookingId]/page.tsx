import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { el } from "date-fns/locale";
import { ArrowLeft, ExternalLink } from "lucide-react";

import { requireRole } from "@/lib/auth";
import { getConversationThread } from "@/lib/queries/admin-messages";
import { ReplyForm } from "@/components/admin/reply-form";
import { AD } from "@/lib/admin/strings";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: AD.meta.messages };
export const dynamic = "force-dynamic";

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  await requireRole("staff");
  const { bookingId } = await params;
  const id = Number(bookingId);
  if (isNaN(id)) notFound();

  const thread = await getConversationThread(id);

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col overflow-hidden rounded-xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)]">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-[var(--color-admin-border)] px-5 py-4">
        <Link
          href="/admin/messages"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)]"
          aria-label={AD.messages.back}
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-admin-accent)]/10 text-sm font-semibold text-[var(--color-admin-accent)]">
          {thread.guestName.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[var(--color-admin-foreground)]">
            {thread.guestName}
          </p>
          <p className="truncate text-xs text-[var(--color-admin-muted-foreground)]">
            {thread.propertyName}
          </p>
        </div>
        {thread.localBookingId && (
          <Link
            href={`/admin/bookings/${thread.localBookingId}`}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-admin-border)] px-3 py-1.5 text-xs text-[var(--color-admin-muted-foreground)] hover:bg-[var(--color-admin-muted)]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            {AD.messages.viewBooking}
          </Link>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
        {thread.messages.length === 0 ? (
          <p className="text-center text-sm text-[var(--color-admin-muted-foreground)]">
            {AD.messages.noMessages}
          </p>
        ) : (
          thread.messages.map((msg) => {
            const isHost = msg.source === "host";
            const isSystem = msg.source === "system" || msg.source === "internalNote";
            return (
              <div
                key={msg.id}
                className={cn(
                  "flex",
                  isSystem
                    ? "justify-center"
                    : isHost
                      ? "justify-end"
                      : "justify-start",
                )}
              >
                {isSystem ? (
                  <p className="rounded-full bg-[var(--color-admin-muted)] px-3 py-1 text-[11px] text-[var(--color-admin-muted-foreground)]">
                    {msg.message}
                  </p>
                ) : (
                  <div
                    className={cn(
                      "max-w-[72%] space-y-1",
                      isHost ? "items-end" : "items-start",
                    )}
                  >
                    <div
                      className={cn(
                        "rounded-2xl px-4 py-2.5 text-sm",
                        isHost
                          ? "rounded-tr-sm bg-[var(--color-admin-accent)] text-white"
                          : "rounded-tl-sm bg-[var(--color-admin-muted)] text-[var(--color-admin-foreground)]",
                      )}
                    >
                      {msg.message}
                    </div>
                    <p
                      className={cn(
                        "text-[10px] text-[var(--color-admin-muted-foreground)]",
                        isHost ? "text-right" : "text-left",
                      )}
                    >
                      {format(new Date(msg.time), "d MMM yyyy · HH:mm", {
                        locale: el,
                      })}
                    </p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Reply */}
      <ReplyForm beds24BookingId={id} />
    </div>
  );
}
