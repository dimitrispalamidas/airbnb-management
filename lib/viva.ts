import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { serverEnv } from "@/lib/env";

type CachedToken = { value: string; expires_at: number };
let cachedToken: CachedToken | null = null;

export class VivaConfigError extends Error {
  code = "viva_config_missing" as const;
}

function requireCredentials() {
  if (
    !serverEnv.VIVA_CLIENT_ID ||
    !serverEnv.VIVA_CLIENT_SECRET ||
    !serverEnv.VIVA_SOURCE_CODE
  ) {
    throw new VivaConfigError(
      "VIVA_CLIENT_ID, VIVA_CLIENT_SECRET and VIVA_SOURCE_CODE are required",
    );
  }
}

export function isVivaConfigured(): boolean {
  return Boolean(
    serverEnv.VIVA_CLIENT_ID &&
      serverEnv.VIVA_CLIENT_SECRET &&
      serverEnv.VIVA_SOURCE_CODE,
  );
}

async function getAccessToken(): Promise<string> {
  requireCredentials();
  const now = Date.now();
  if (cachedToken && cachedToken.expires_at - 30_000 > now) {
    return cachedToken.value;
  }
  const basic = Buffer.from(
    `${serverEnv.VIVA_CLIENT_ID}:${serverEnv.VIVA_CLIENT_SECRET}`,
  ).toString("base64");

  const res = await fetch(`${serverEnv.VIVA_ACCOUNTS_URL}/connect/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`viva_token_failed:${res.status}:${text.slice(0, 200)}`);
  }
  const json = (await res.json()) as {
    access_token: string;
    expires_in: number;
    token_type: string;
  };
  cachedToken = {
    value: json.access_token,
    expires_at: now + json.expires_in * 1000,
  };
  return json.access_token;
}

export type CreateOrderInput = {
  amount_eur: number;
  customer: {
    email: string;
    full_name: string;
    phone?: string | null;
    country_code?: string;
    locale: "el" | "en";
  };
  customer_trns: string;
  merchant_trns: string;
  tags?: string[];
  payment_timeout_seconds?: number;
};

export type CreateOrderResult = {
  order_code: string;
  checkout_url: string;
};

export async function createPaymentOrder(
  input: CreateOrderInput,
): Promise<CreateOrderResult> {
  requireCredentials();
  const token = await getAccessToken();
  const amountCents = Math.round(input.amount_eur * 100);

  const body = {
    amount: amountCents,
    customerTrns: input.customer_trns.slice(0, 256),
    customer: {
      email: input.customer.email,
      fullName: input.customer.full_name.slice(0, 64),
      phone: input.customer.phone ?? undefined,
      countryCode: input.customer.country_code ?? "GR",
      requestLang: input.customer.locale === "el" ? "el-GR" : "en-US",
    },
    paymentTimeOut: input.payment_timeout_seconds ?? 1800,
    preauth: false,
    allowRecurring: false,
    maxInstallments: 0,
    paymentNotification: true,
    disableExactAmount: false,
    disableCash: true,
    disableWallet: false,
    sourceCode: serverEnv.VIVA_SOURCE_CODE,
    merchantTrns: input.merchant_trns.slice(0, 256),
    tags: input.tags ?? [],
  };

  const res = await fetch(
    `${serverEnv.VIVA_API_URL}/checkout/v2/orders`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    },
  );

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`viva_order_failed:${res.status}:${text.slice(0, 200)}`);
  }

  // Viva orderCode is an int64 (16 digits). Parse from raw JSON text so we keep
  // exact digits and avoid JS number precision loss (MAX_SAFE_INTEGER issue).
  const raw = await res.text();
  const orderCodeMatch = raw.match(/"orderCode"\s*:\s*(\d+)/i);
  if (!orderCodeMatch?.[1]) {
    throw new Error(`viva_order_parse_failed:${raw.slice(0, 200)}`);
  }
  const orderCode = orderCodeMatch[1];
  return {
    order_code: orderCode,
    checkout_url: `${serverEnv.VIVA_BASE_URL}/web/checkout?ref=${orderCode}`,
  };
}

export type VivaTransactionInfo = {
  transaction_id: string;
  amount_eur: number;
  order_code: string;
  status_id: string;
  state_id: number;
};

export async function getTransaction(
  transactionId: string,
): Promise<VivaTransactionInfo | null> {
  requireCredentials();
  const token = await getAccessToken();
  const res = await fetch(
    `${serverEnv.VIVA_API_URL}/checkout/v2/transactions/${encodeURIComponent(
      transactionId,
    )}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
    },
  );
  if (res.status === 404) return null;
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`viva_tx_failed:${res.status}:${text.slice(0, 200)}`);
  }
  // Viva /checkout/v2/transactions returns camelCase keys (e.g. `orderCode`,
  // `statusId`, `amount`) and notably does NOT echo back `transactionId` in
  // the body. Webhook payloads use PascalCase, so accept either. Parse
  // orderCode from raw text since it is an int64 (16 digits) and would lose
  // precision through JSON.parse for values above MAX_SAFE_INTEGER.
  const raw = await res.text();
  let json: Record<string, unknown>;
  try {
    json = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return null;
  }
  const get = <T = unknown>(...keys: string[]): T | undefined => {
    for (const k of keys) {
      const v = json[k];
      if (v !== undefined && v !== null) return v as T;
    }
    return undefined;
  };

  const orderCodeFromRaw = raw.match(/"orderCode"\s*:\s*(\d+)/i)?.[1];
  const orderCode =
    orderCodeFromRaw ??
    (get("OrderCode", "orderCode") != null
      ? String(get("OrderCode", "orderCode"))
      : "");
  const amount = get<number>("Amount", "amount");
  const statusId = get<string>("StatusId", "statusId") ?? "";
  const stateId = get<number>("StateId", "stateId") ?? 0;

  return {
    transaction_id: transactionId,
    amount_eur: typeof amount === "number" ? amount : 0,
    order_code: orderCode,
    status_id: statusId,
    state_id: stateId,
  };
}

export function verifyWebhookSignature(
  rawBody: string,
  hashHeader: string | null | undefined,
): boolean {
  if (!serverEnv.VIVA_WEBHOOK_VERIFICATION_KEY) return false;
  if (!hashHeader) return false;
  const hmac = createHmac(
    "sha256",
    serverEnv.VIVA_WEBHOOK_VERIFICATION_KEY,
  );
  hmac.update(rawBody, "utf8");
  const expected = hmac.digest("base64");
  try {
    const a = Buffer.from(expected);
    const b = Buffer.from(hashHeader);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function getWebhookVerificationKey(): string | null {
  return serverEnv.VIVA_WEBHOOK_VERIFICATION_KEY ?? null;
}

export const VIVA_EVENT_PAYMENT_CREATED = 1796;
export const VIVA_EVENT_TRANSACTION_REVERSAL = 1797;
export const VIVA_EVENT_TRANSACTION_FAILED = 1798;
