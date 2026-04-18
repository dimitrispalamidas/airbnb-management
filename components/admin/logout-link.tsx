import { signOut } from "@/app/actions/auth";

export function LogoutLink({ children }: { children: React.ReactNode }) {
  return (
    <form action={signOut}>
      <button
        type="submit"
        className="text-[var(--color-admin-accent)] hover:underline"
      >
        {children}
      </button>
    </form>
  );
}
