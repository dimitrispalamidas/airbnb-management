/**
 * One-off debug script: given a Viva orderCode, fetch the latest transactions
 * for that order from sandbox so we can confirm whether the payment really
 * went through and what TransactionId was assigned.
 *
 * Run with: node --env-file=.env scripts/debug-viva-order.mjs <orderCode>
 */

const orderCode = process.argv[2] ?? "1650100522972607";

const accountsUrl = process.env.VIVA_ACCOUNTS_URL;
const apiUrl = process.env.VIVA_API_URL;
const clientId = process.env.VIVA_CLIENT_ID;
const clientSecret = process.env.VIVA_CLIENT_SECRET;

if (!accountsUrl || !apiUrl || !clientId || !clientSecret) {
  console.error("Missing VIVA env vars");
  process.exit(1);
}

const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
const tokenRes = await fetch(`${accountsUrl}/connect/token`, {
  method: "POST",
  headers: {
    Authorization: `Basic ${basic}`,
    "Content-Type": "application/x-www-form-urlencoded",
    Accept: "application/json",
  },
  body: "grant_type=client_credentials",
});
if (!tokenRes.ok) {
  console.error("Token failed:", tokenRes.status, await tokenRes.text());
  process.exit(1);
}
const { access_token } = await tokenRes.json();

console.log("\n=== /checkout/v2/orders/" + orderCode + " ===");
const orderRes = await fetch(`${apiUrl}/checkout/v2/orders/${orderCode}`, {
  headers: { Authorization: `Bearer ${access_token}`, Accept: "application/json" },
});
console.log("status:", orderRes.status);
const orderText = await orderRes.text();
console.log(orderText);

console.log("\n=== /checkout/v2/transactions?ordercode=" + orderCode + " ===");
const txRes = await fetch(
  `${apiUrl}/checkout/v2/transactions?ordercode=${orderCode}`,
  {
    headers: {
      Authorization: `Bearer ${access_token}`,
      Accept: "application/json",
    },
  },
);
console.log("status:", txRes.status);
console.log(await txRes.text());

console.log("\n=== /api/transactions?ordercode=" + orderCode + " (legacy) ===");
const legacyRes = await fetch(
  `${apiUrl}/api/transactions?ordercode=${orderCode}`,
  {
    headers: {
      Authorization: `Bearer ${access_token}`,
      Accept: "application/json",
    },
  },
);
console.log("status:", legacyRes.status);
console.log(await legacyRes.text());
