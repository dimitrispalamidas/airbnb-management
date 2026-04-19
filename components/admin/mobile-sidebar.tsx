"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";
import { SidebarNav } from "@/components/admin/sidebar-nav";
import type { UserRole } from "@/lib/supabase/types";
import { AD } from "@/lib/admin/strings";

export function MobileSidebar({ role }: { role: UserRole }) {
  const [open, setOpen] = React.useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[var(--color-admin-foreground)] hover:bg-[var(--color-admin-muted)] md:hidden"
          aria-label={AD.common.openNav}
        >
          <Menu className="h-5 w-5" />
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Dialog.Content
          className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[var(--color-admin-border)] bg-[var(--color-admin-surface)] shadow-2xl"
          aria-describedby={undefined}
        >
          <div className="flex items-center justify-between border-b border-[var(--color-admin-border)] px-4 py-3">
            <Dialog.Title className="font-serif text-base">{AD.common.menu}</Dialog.Title>
            <Dialog.Close
              className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-[var(--color-admin-muted)]"
              aria-label={AD.common.close}
            >
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>
          <div onClickCapture={() => setOpen(false)} className="flex-1 overflow-y-auto">
            <SidebarNav role={role} />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
