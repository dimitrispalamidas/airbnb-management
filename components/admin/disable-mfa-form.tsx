"use client";

import * as React from "react";
import { toast } from "sonner";
import { ShieldOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { unenrollMfa } from "@/app/actions/auth";
import { useRouter } from "next/navigation";

export function DisableMfaButton() {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();

  function handleClick() {
    if (!confirm("Disable two-factor authentication for your account?")) return;
    startTransition(async () => {
      const result = await unenrollMfa();
      if (result.ok) {
        toast.success("Two-factor disabled.");
        router.refresh();
      } else {
        toast.error("Could not disable 2FA.");
      }
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleClick}
      disabled={pending}
    >
      <ShieldOff className="h-4 w-4" />
      {pending ? "Disabling…" : "Disable 2FA"}
    </Button>
  );
}
