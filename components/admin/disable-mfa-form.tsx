"use client";

import * as React from "react";
import { toast } from "sonner";
import { ShieldOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { unenrollMfa } from "@/app/actions/auth";
import { useRouter } from "next/navigation";
import { AD } from "@/lib/admin/strings";

export function DisableMfaButton() {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();

  function handleClick() {
    if (!confirm(AD.disableMfa.confirm)) return;
    startTransition(async () => {
      const result = await unenrollMfa();
      if (result.ok) {
        toast.success(AD.disableMfa.success);
        router.refresh();
      } else {
        toast.error(AD.disableMfa.failed);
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
      {pending ? AD.disableMfa.disabling : AD.disableMfa.button}
    </Button>
  );
}
