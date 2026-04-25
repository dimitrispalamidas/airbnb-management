import Link from "next/link";
import "@/app/globals.css";

export default function RootNotFound() {
  return (
    <html lang="el" suppressHydrationWarning>
      <body
        className="flex min-h-screen items-center justify-center bg-[var(--color-background)] p-6 text-[var(--color-foreground)]"
        suppressHydrationWarning
      >
        <div className="max-w-md text-center">
          <p className="kicker justify-center">404</p>
          <h1 className="mt-4 font-serif text-4xl tracking-tight">
            Page not found
          </h1>
          <p className="mt-4 text-base text-[var(--color-muted-foreground)]">
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </p>
          <Link
            href="/el"
            className="mt-8 inline-flex items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary)] px-5 py-2.5 text-sm font-medium text-[var(--color-primary-foreground)] transition-opacity hover:opacity-90"
          >
            Go home
          </Link>
        </div>
      </body>
    </html>
  );
}
