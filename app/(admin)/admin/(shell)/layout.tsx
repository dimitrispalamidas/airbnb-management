import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { publicEnv } from "@/lib/env";
import { SidebarNav } from "@/components/admin/sidebar-nav";
import { UserMenu } from "@/components/admin/user-menu";
import { MobileSidebar } from "@/components/admin/mobile-sidebar";
import { AD } from "@/lib/admin/strings";

export default async function AdminShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return (
    <div className="admin-app flex min-h-screen">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border/80 bg-white md:flex">
        <div className="flex h-16 items-center px-6">
          <Link
            href="/admin/dashboard"
            className="font-serif text-lg font-bold tracking-tight text-foreground"
          >
            {publicEnv.NEXT_PUBLIC_SITE_NAME}
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto">
          <SidebarNav role={user.profile.role} />
        </div>
        <div className="border-t border-border/80 p-3 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
          {AD.shell.footer}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col bg-[var(--color-tint-warm)]">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border/80 bg-[var(--color-tint-warm)]/95 px-4 backdrop-blur-sm md:px-8">
          <MobileSidebar role={user.profile.role} />
          <Link
            href="/admin/dashboard"
            className="font-serif text-base font-bold tracking-tight text-foreground md:hidden"
          >
            {publicEnv.NEXT_PUBLIC_SITE_NAME}
          </Link>
          <div className="ml-auto flex items-center gap-3">
            {!user.hasMfa ? (
              <Link
                href="/admin/2fa/setup"
                className="hidden rounded-full border border-primary/25 bg-primary/5 px-3 py-1.5 text-[11px] font-semibold text-primary transition-colors hover:bg-primary/10 md:inline-flex"
              >
                {AD.shell.enable2fa}
              </Link>
            ) : null}
            <UserMenu
              email={user.email}
              fullName={user.profile.full_name}
              role={user.profile.role}
              hasMfa={user.hasMfa}
            />
          </div>
        </header>

        <main className="flex-1 px-4 py-8 md:px-8 md:py-10">{children}</main>
      </div>
    </div>
  );
}
