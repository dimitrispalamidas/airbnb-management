"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth";
import { sendBeds24Message } from "@/lib/beds24";

export type MessageActionState = { ok: boolean; error?: string };

const sendSchema = z.object({
  beds24BookingId: z.coerce.number().int().positive(),
  message: z.string().min(1).max(4000),
});

export async function sendMessage(
  _prev: MessageActionState,
  formData: FormData,
): Promise<MessageActionState> {
  await requireRole("staff");

  const parsed = sendSchema.safeParse({
    beds24BookingId: formData.get("beds24BookingId"),
    message: formData.get("message"),
  });

  if (!parsed.success) return { ok: false, error: "validation_error" };

  const ok = await sendBeds24Message(
    parsed.data.beds24BookingId,
    parsed.data.message,
  );

  if (!ok) return { ok: false, error: "send_failed" };

  revalidatePath(`/admin/messages/${parsed.data.beds24BookingId}`);
  revalidatePath("/admin/messages");
  return { ok: true };
}
