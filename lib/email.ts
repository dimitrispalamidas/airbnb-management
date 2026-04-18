import { Resend } from "resend";
import { serverEnv } from "@/lib/env";

let cached: Resend | null = null;

function getResend(): Resend | null {
  if (!serverEnv.RESEND_API_KEY) return null;
  if (!cached) cached = new Resend(serverEnv.RESEND_API_KEY);
  return cached;
}

export type SendEmailInput = {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
};

export async function sendEmail(input: SendEmailInput): Promise<{
  ok: boolean;
  error?: string;
}> {
  const resend = getResend();
  if (!resend) {
    console.warn("[email] RESEND_API_KEY not set — skipping send", {
      subject: input.subject,
      to: input.to,
    });
    return { ok: false, error: "email_disabled" };
  }
  const { error } = await resend.emails.send({
    from: serverEnv.RESEND_FROM,
    to: input.to,
    subject: input.subject,
    html: input.html,
    replyTo: input.replyTo,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function inquiryAdminEmail(input: {
  name: string;
  email: string;
  phone?: string | null;
  message: string;
  propertyName?: string | null;
  locale: string;
}): string {
  const rows: Array<[string, string]> = [
    ["Name", input.name],
    ["Email", input.email],
  ];
  if (input.phone) rows.push(["Phone", input.phone]);
  if (input.propertyName) rows.push(["Property", input.propertyName]);
  rows.push(["Locale", input.locale]);

  const tableHtml = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#6b7280;font-size:13px">${escapeHtml(
          k,
        )}</td><td style="padding:6px 0;font-size:14px;color:#111827">${escapeHtml(
          v,
        )}</td></tr>`,
    )
    .join("");

  return `
<!doctype html>
<html><body style="font-family:ui-sans-serif,system-ui,sans-serif;background:#f9fafb;padding:24px;color:#111827">
  <table style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;padding:24px">
    <tr><td>
      <h2 style="font-family:Georgia,serif;font-size:20px;margin:0 0 16px">New inquiry</h2>
      <table style="border-collapse:collapse;width:100%">${tableHtml}</table>
      <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0" />
      <div style="white-space:pre-wrap;font-size:14px;line-height:1.6">${escapeHtml(
        input.message,
      )}</div>
    </td></tr>
  </table>
</body></html>`;
}

function formatEur(value: number, locale: string): string {
  return new Intl.NumberFormat(locale === "el" ? "el-GR" : "en-GB", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatBookingDate(value: string, locale: string): string {
  const d = new Date(`${value}T00:00:00Z`);
  return new Intl.DateTimeFormat(locale === "el" ? "el-GR" : "en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(d);
}

export type BookingEmailInput = {
  guest_name: string;
  property_name: string;
  check_in: string;
  check_out: string;
  nights: number;
  total_eur: number;
  locale: "el" | "en";
};

export function bookingConfirmationGuestEmail(
  input: BookingEmailInput,
): string {
  const labels =
    input.locale === "el"
      ? {
          heading: "Η κράτησή σας επιβεβαιώθηκε",
          intro: "Ευχαριστούμε για την κράτησή σας. Ανυπομονούμε να σας υποδεχτούμε.",
          checkIn: "Άφιξη",
          checkOut: "Αναχώρηση",
          nights: "Διανυκτερεύσεις",
          total: "Σύνολο",
          footer: "Θα επικοινωνήσουμε μαζί σας με οδηγίες check-in πριν την άφιξή σας.",
        }
      : {
          heading: "Your booking is confirmed",
          intro: "Thank you for your reservation — we look forward to hosting you.",
          checkIn: "Check-in",
          checkOut: "Check-out",
          nights: "Nights",
          total: "Total",
          footer: "We will contact you with check-in instructions before your arrival.",
        };

  const rows: Array<[string, string]> = [
    [labels.checkIn, formatBookingDate(input.check_in, input.locale)],
    [labels.checkOut, formatBookingDate(input.check_out, input.locale)],
    [labels.nights, String(input.nights)],
    [labels.total, formatEur(input.total_eur, input.locale)],
  ];

  const tableHtml = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#6b7280;font-size:13px">${escapeHtml(
          k,
        )}</td><td style="padding:6px 0;font-size:14px;color:#111827">${escapeHtml(
          v,
        )}</td></tr>`,
    )
    .join("");

  return `
<!doctype html>
<html><body style="font-family:ui-sans-serif,system-ui,sans-serif;background:#f9fafb;padding:24px;color:#111827">
  <table style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;padding:24px">
    <tr><td>
      <h2 style="font-family:Georgia,serif;font-size:22px;margin:0 0 12px">${escapeHtml(
        labels.heading,
      )}</h2>
      <p style="font-size:14px;line-height:1.6;margin:0 0 16px">${escapeHtml(
        labels.intro,
      )}</p>
      <p style="font-size:14px;line-height:1.6;margin:0 0 16px"><strong>${escapeHtml(
        input.guest_name,
      )}</strong> · ${escapeHtml(input.property_name)}</p>
      <table style="border-collapse:collapse;width:100%">${tableHtml}</table>
      <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0" />
      <p style="font-size:13px;line-height:1.6;margin:0;color:#6b7280">${escapeHtml(
        labels.footer,
      )}</p>
    </td></tr>
  </table>
</body></html>`;
}

export function bookingCancellationGuestEmail(input: {
  guest_name: string;
  property_name: string;
  check_in: string;
  check_out: string;
  locale: "el" | "en";
}): string {
  const labels =
    input.locale === "el"
      ? {
          heading: "Η κράτησή σας ακυρώθηκε",
          intro: "Επιβεβαιώνουμε ότι η κράτησή σας ακυρώθηκε. Αν υπήρχε χρέωση, θα επιστραφεί εντός λίγων εργάσιμων ημερών.",
          checkIn: "Άφιξη",
          checkOut: "Αναχώρηση",
          footer: "Αν χρειάζεσαι βοήθεια ή θέλεις άλλες ημερομηνίες, απάντησε σε αυτό το email.",
        }
      : {
          heading: "Your booking was cancelled",
          intro: "This is to confirm your booking has been cancelled. Any charge will be refunded within a few business days.",
          checkIn: "Check-in",
          checkOut: "Check-out",
          footer: "If you need help or would like to try different dates, just reply to this email.",
        };

  const rows: Array<[string, string]> = [
    [labels.checkIn, formatBookingDate(input.check_in, input.locale)],
    [labels.checkOut, formatBookingDate(input.check_out, input.locale)],
  ];
  const tableHtml = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#6b7280;font-size:13px">${escapeHtml(
          k,
        )}</td><td style="padding:6px 0;font-size:14px;color:#111827">${escapeHtml(
          v,
        )}</td></tr>`,
    )
    .join("");

  return `
<!doctype html>
<html><body style="font-family:ui-sans-serif,system-ui,sans-serif;background:#f9fafb;padding:24px;color:#111827">
  <table style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;padding:24px">
    <tr><td>
      <h2 style="font-family:Georgia,serif;font-size:22px;margin:0 0 12px">${escapeHtml(
        labels.heading,
      )}</h2>
      <p style="font-size:14px;line-height:1.6;margin:0 0 16px">${escapeHtml(
        labels.intro,
      )}</p>
      <p style="font-size:14px;line-height:1.6;margin:0 0 16px"><strong>${escapeHtml(
        input.guest_name,
      )}</strong> · ${escapeHtml(input.property_name)}</p>
      <table style="border-collapse:collapse;width:100%">${tableHtml}</table>
      <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0" />
      <p style="font-size:13px;line-height:1.6;margin:0;color:#6b7280">${escapeHtml(
        labels.footer,
      )}</p>
    </td></tr>
  </table>
</body></html>`;
}

export function bookingConfirmationAdminEmail(input: {
  guest_name: string;
  guest_email: string;
  property_name: string;
  check_in: string;
  check_out: string;
  nights: number;
  total_eur: number;
  booking_id: string;
}): string {
  const rows: Array<[string, string]> = [
    ["Guest", `${input.guest_name} <${input.guest_email}>`],
    ["Property", input.property_name],
    ["Check-in", formatBookingDate(input.check_in, "en")],
    ["Check-out", formatBookingDate(input.check_out, "en")],
    ["Nights", String(input.nights)],
    ["Total", formatEur(input.total_eur, "en")],
    ["Booking ID", input.booking_id],
  ];
  const tableHtml = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#6b7280;font-size:13px">${escapeHtml(
          k,
        )}</td><td style="padding:6px 0;font-size:14px;color:#111827">${escapeHtml(
          v,
        )}</td></tr>`,
    )
    .join("");

  return `
<!doctype html>
<html><body style="font-family:ui-sans-serif,system-ui,sans-serif;background:#f9fafb;padding:24px;color:#111827">
  <table style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;padding:24px">
    <tr><td>
      <h2 style="font-family:Georgia,serif;font-size:20px;margin:0 0 16px">New paid booking</h2>
      <table style="border-collapse:collapse;width:100%">${tableHtml}</table>
    </td></tr>
  </table>
</body></html>`;
}
