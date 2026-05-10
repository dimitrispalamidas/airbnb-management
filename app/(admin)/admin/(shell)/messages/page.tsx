import type { Metadata } from "next";
import Link from "next/link";
import { format } from "date-fns";
import { el } from "date-fns/locale";
import { MessageSquare } from "lucide-react";

import { requireRole } from "@/lib/auth";
import { listConversations } from "@/lib/queries/admin-messages";
import { PageHeader } from "@/components/admin/page-header";
import { AD } from "@/lib/admin/strings";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: AD.meta.messages };
export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  await requireRole("staff");
  const conversations = await listConversations();

  return (
    <div>
      <PageHeader
        kicker={AD.kickers.inbox}
        title={AD.messages.title}
        description={AD.messages.description}
      />

      {conversations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] px-6 py-16 text-center">
          <MessageSquare className="mx-auto h-8 w-8 text-[var(--color-admin-muted-foreground)]" />
          <p className="mt-4 text-sm text-[var(--color-admin-muted-foreground)]">
            {AD.messages.empty}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[var(--color-admin-border)] overflow-hidden rounded-xl border border-[var(--color-admin-border)] bg-[var(--color-admin-surface)]">
          {conversations.map((conv) => (
            <li key={conv.beds24BookingId}>
              <Link
                href={`/admin/messages/${conv.beds24BookingId}`}
                className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-[var(--color-admin-muted)]/40"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-admin-accent)]/10 text-sm font-semibold text-[var(--color-admin-accent)]">
                  {conv.guestName.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p
                      className={cn(
                        "truncate text-sm",
                        conv.unreadCount > 0
                          ? "font-semibold text-[var(--color-admin-foreground)]"
                          : "text-[var(--color-admin-foreground)]",
                      )}
                    >
                      {conv.guestName}
                    </p>
                    {conv.unreadCount > 0 && (
                      <span className="shrink-0 rounded-full bg-[var(--color-admin-accent)] px-2 py-0.5 text-[10px] font-bold text-white">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-[var(--color-admin-muted-foreground)]">
                    {conv.propertyName}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[var(--color-admin-muted-foreground)]">
                    {conv.latestMessage}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-xs text-[var(--color-admin-muted-foreground)]">
                    {conv.latestTime
                      ? format(new Date(conv.latestTime), "d MMM", {
                          locale: el,
                        })
                      : ""}
                  </p>
                  {conv.localBookingId && (
                    <span className="mt-1 inline-block rounded bg-[var(--color-admin-muted)] px-1.5 py-0.5 text-[10px] text-[var(--color-admin-muted-foreground)]">
                      {AD.messages.linked}
                    </span>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
