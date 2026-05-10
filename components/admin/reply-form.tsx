"use client";

import { useActionState, useRef, useEffect } from "react";
import { Send } from "lucide-react";
import { sendMessage } from "@/app/actions/beds24-messages";
import { Button } from "@/components/ui/button";
import { AD } from "@/lib/admin/strings";

const INITIAL: { ok: boolean; error?: string } = { ok: false };

export function ReplyForm({ beds24BookingId }: { beds24BookingId: number }) {
  const [state, action, pending] = useActionState(sendMessage, INITIAL);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (state.ok && textareaRef.current) {
      textareaRef.current.value = "";
    }
  }, [state.ok]);

  return (
    <form action={action} className="border-t border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] p-4">
      <input type="hidden" name="beds24BookingId" value={beds24BookingId} />
      <div className="flex gap-3">
        <textarea
          ref={textareaRef}
          name="message"
          required
          rows={2}
          placeholder={AD.messages.replyPlaceholder}
          className="min-h-[60px] flex-1 resize-none rounded-lg border border-[var(--color-admin-border)] bg-[var(--color-admin-muted)] px-3 py-2 text-sm text-[var(--color-admin-foreground)] placeholder:text-[var(--color-admin-muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--color-admin-accent)]"
        />
        <Button
          type="submit"
          disabled={pending}
          variant="cta"
          size="sm"
          className="self-end"
        >
          <Send className="h-4 w-4" />
          {pending ? AD.messages.sending : AD.messages.send}
        </Button>
      </div>
      {state.error && (
        <p className="mt-2 text-xs text-[var(--color-danger)]">
          {AD.messages.sendError}
        </p>
      )}
    </form>
  );
}
