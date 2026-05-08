/**
 * Sanity-check the new getTransaction parsing against a real sandbox
 * transaction by replicating the lib/viva.ts logic inline.
 */

const txId = process.argv[2] ?? "ed682e23-2445-4d9a-a5af-7efdf7dab7b0";

const accountsUrl = process.env.VIVA_ACCOUNTS_URL;
const apiUrl = process.env.VIVA_API_URL;
const clientId = process.env.VIVA_CLIENT_ID;
const clientSecret = process.env.VIVA_CLIENT_SECRET;

const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
const tokenJson = await (
  await fetch(`${accountsUrl}/connect/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  })
).json();
const token = tokenJson.access_token;

const res = await fetch(
  `${apiUrl}/checkout/v2/transactions/${encodeURIComponent(txId)}`,
  { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } },
);
console.log("status:", res.status);
const raw = await res.text();
const json = JSON.parse(raw);

const get = (...keys) => {
  for (const k of keys) {
    const v = json[k];
    if (v !== undefined && v !== null) return v;
  }
  return undefined;
};

const orderCodeFromRaw = raw.match(/"orderCode"\s*:\s*(\d+)/i)?.[1];
const orderCode =
  orderCodeFromRaw ??
  (get("OrderCode", "orderCode") != null
    ? String(get("OrderCode", "orderCode"))
    : "");

console.log("Parsed:", {
  transaction_id: txId,
  amount_eur: get("Amount", "amount"),
  order_code: orderCode,
  status_id: get("StatusId", "statusId") ?? "",
  state_id: get("StateId", "stateId") ?? 0,
  bytes: raw.length,
});
